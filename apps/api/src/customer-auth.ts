import { BadRequestException, Body, CanActivate, Controller, ExecutionContext, ForbiddenException, Get, Inject, Injectable, NotFoundException, Param, Post, Req, Res, ServiceUnavailableException, UnauthorizedException, UseGuards } from "@nestjs/common";
import { compare, hash } from "bcryptjs";
import type { Request, Response } from "express";
import { z } from "zod";
import { Db } from "./db";
import { EmailOtp } from "./email";
import { StaffGuard } from "./admin";
import { clearCustomerCookie, hashToken, newSessionToken, readCustomerSession, setCustomerCookie } from "./security";

type StaffReq=Request&{staff:{id:string;role:"admin"|"superadmin";area_scope:string|null}};
type Customer={id:string;email:string;name:string;area:string;account_status:string;email_verified:boolean;must_change_password:boolean;password_hash:string|null;credential_version:number;failed_attempts:number;locked_until:Date|null};
type CustomerReq=Request&{customer:Customer;sessionHash:string};
const noSpaces=(v:string)=>!/[\p{White_Space}\u200B-\u200D\uFEFF]/u.test(v);
const email=z.email().refine(noSpaces).transform(v=>v.toLowerCase());
const password=z.string().min(12).max(128).refine(noSpaces,{message:"Password tidak boleh berisi spasi"});
function parse<T extends z.ZodTypeAny>(schema:T,value:unknown):z.infer<T>{const v=schema.safeParse(value);if(!v.success)throw new BadRequestException(v.error.issues.map(i=>i.message).join("; "));return v.data}

@Injectable()
export class CustomerGuard implements CanActivate {
  constructor(@Inject(Db) private readonly db:Db){}
  async canActivate(context:ExecutionContext){
    const req=context.switchToHttp().getRequest<CustomerReq>(),token=readCustomerSession(req);
    if(!token)throw new UnauthorizedException("Sesi pelanggan diperlukan");
    const tokenHash=hashToken(token);
    const [row]=await this.db.query<Customer>(`SELECT c.* FROM customer_sessions s JOIN customers c ON c.id=s.customer_id WHERE s.token_hash=$1 AND s.revoked_at IS NULL AND s.expires_at>now() AND s.last_activity_at>now()-interval '30 minutes' AND s.credential_version=c.credential_version AND c.account_status='active'`,[tokenHash]);
    if(!row)throw new UnauthorizedException("Sesi pelanggan tidak berlaku");
    await this.db.query("UPDATE customer_sessions SET last_activity_at=now() WHERE token_hash=$1",[tokenHash]);
    req.customer=row;req.sessionHash=tokenHash;return true;
  }
}

@Controller("api/v1/customer-auth")
export class CustomerAuthController {
  constructor(@Inject(Db) private readonly db:Db,@Inject(EmailOtp) private readonly otp:EmailOtp){}
  @Post("login") async login(@Body() body:unknown){
    const x=parse(z.object({email,password:z.string().min(1).refine(noSpaces)}),body);
    const [c]=await this.db.query<Customer>("SELECT * FROM customers WHERE lower(email)=lower($1)",[x.email]);
    if(!c||c.account_status==="inactive"||!c.password_hash){await compare(x.password,"$2b$12$uTq9c0TJQZMJ7nZROjAumeQn1uPqs7o5pdAJm3VEHwFiSEHv7kRQq");throw new UnauthorizedException("Email atau password salah")}
    if(c.locked_until&&new Date(c.locked_until).getTime()>Date.now())throw new UnauthorizedException("Akun terkunci sementara");
    if(!await compare(x.password,c.password_hash)){
      await this.db.query("UPDATE customers SET failed_attempts=CASE WHEN locked_until<=now() THEN 1 ELSE failed_attempts+1 END,locked_until=CASE WHEN (CASE WHEN locked_until<=now() THEN 1 ELSE failed_attempts+1 END)>=3 THEN now()+interval '15 minutes' ELSE NULL END WHERE id=$1",[c.id]);
      throw new UnauthorizedException("Email atau password salah");
    }
    await this.db.query("UPDATE customers SET failed_attempts=0,locked_until=NULL WHERE id=$1",[c.id]);
    const purpose=c.email_verified?"login":"verify_email";
    await this.otp.issue("customer",c.id,c.email,purpose);
    return {step:purpose,expiresInSeconds:600};
  }
  @Post("verify-otp") async verify(@Body() body:unknown,@Res({passthrough:true}) res:Response){
    const x=parse(z.object({email,code:z.string().regex(/^\d{6}$/),purpose:z.enum(["login","verify_email"])}),body);
    const [c]=await this.db.query<Customer>("SELECT * FROM customers WHERE lower(email)=lower($1)",[x.email]);
    if(!c||c.account_status==="inactive"||!c.password_hash)throw new UnauthorizedException("OTP tidak berlaku");
    if(x.purpose!==(c.email_verified?"login":"verify_email"))throw new UnauthorizedException("OTP tidak berlaku");
    await this.otp.consume("customer",c.id,x.purpose,x.code);
    const token=newSessionToken();
    await this.db.transaction(async client=>{
      if(!c.email_verified)await client.query("UPDATE customers SET email_verified=true,account_status='active',updated_at=now() WHERE id=$1",[c.id]);
      await client.query("INSERT INTO customer_sessions(token_hash,customer_id,credential_version) VALUES($1,$2,$3)",[hashToken(token),c.id,c.credential_version]);
      await client.query("UPDATE customers SET last_login=now() WHERE id=$1",[c.id]);
    });
    setCustomerCookie(res,token);
    return {mustChangePassword:c.must_change_password};
  }
  @Get("me") @UseGuards(CustomerGuard) me(@Req() req:CustomerReq){const c=req.customer;return {id:c.id,name:c.name,email:c.email,area:c.area,mustChangePassword:c.must_change_password}}
  @Post("password-otp") @UseGuards(CustomerGuard) async passwordOtp(@Req() req:CustomerReq){return this.otp.issue("customer",req.customer.id,req.customer.email,"reset_password")}
  @Post("change-password") @UseGuards(CustomerGuard) async change(@Req() req:CustomerReq,@Body() body:unknown){
    const x=parse(z.object({oldPassword:z.string().min(1).refine(noSpaces),newPassword:password,confirmPassword:password,code:z.string().regex(/^\d{6}$/).optional()}),body);
    if(x.newPassword!==x.confirmPassword)throw new BadRequestException("Konfirmasi password berbeda");
    if(!req.customer.password_hash||!await compare(x.oldPassword,req.customer.password_hash))throw new BadRequestException("Password saat ini salah");
    if(x.oldPassword===x.newPassword)throw new BadRequestException("Password baru harus berbeda");
    if(!req.customer.must_change_password){if(!x.code)throw new BadRequestException("OTP email diperlukan");await this.otp.consume("customer",req.customer.id,"reset_password",x.code)}
    await this.db.transaction(async client=>{
      const result=await client.query<{credential_version:number}>("UPDATE customers SET password_hash=$2,must_change_password=false,credential_version=credential_version+1,updated_at=now() WHERE id=$1 RETURNING credential_version",[req.customer.id,await hash(x.newPassword,12)]);
      await client.query("UPDATE customer_sessions SET revoked_at=now() WHERE customer_id=$1 AND token_hash<>$2 AND revoked_at IS NULL",[req.customer.id,req.sessionHash]);
      await client.query("UPDATE customer_sessions SET credential_version=$2 WHERE token_hash=$1",[req.sessionHash,result.rows[0].credential_version]);
      await client.query("INSERT INTO audit_log(action,entity_type,entity_id) VALUES('change_password','customer',$1)",[req.customer.id]);
    });return {ok:true};
  }
  @Post("logout") async logout(@Req() req:Request,@Res({passthrough:true}) res:Response){const token=readCustomerSession(req);if(token)await this.db.query("UPDATE customer_sessions SET revoked_at=now() WHERE token_hash=$1",[hashToken(token)]);clearCustomerCookie(res);return {ok:true}}
}

@Controller("api/v1/admin")
@UseGuards(StaffGuard)
export class CustomerAccessController {
  constructor(@Inject(Db) private readonly db:Db,@Inject(EmailOtp) private readonly otp:EmailOtp){}
  private async target(req:StaffReq,id:string){
    const [c]=await this.db.query<Customer>("SELECT * FROM customers WHERE id=$1",[id]);
    if(!c)throw new NotFoundException("Pelanggan tidak ditemukan");
    if(req.staff.role==="admin"&&c.area!==req.staff.area_scope)throw new ForbiddenException("Di luar wilayah Admin");
    return c;
  }
  @Post("customers/:id/invite") async invite(@Req() req:StaffReq,@Param("id") id:string,@Body() body:unknown){
    const x=parse(z.object({temporaryPassword:password}),body),c=await this.target(req,id);
    if(c.account_status==="inactive")throw new BadRequestException("Akun nonaktif");
    if(c.email_verified)throw new BadRequestException("Email sudah terverifikasi");
    await this.otp.notify(c.email,"invite");
    await this.db.transaction(async client=>{
      await client.query("UPDATE customers SET password_hash=$2,must_change_password=true,credential_version=credential_version+1,updated_at=now() WHERE id=$1",[id,await hash(x.temporaryPassword,12)]);
      await client.query("UPDATE customer_sessions SET revoked_at=now() WHERE customer_id=$1 AND revoked_at IS NULL",[id]);
      await client.query("UPDATE email_challenges SET consumed_at=now() WHERE subject_type='customer' AND subject_id=$1 AND consumed_at IS NULL",[id]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'invite','customer',$2)",[req.staff.id,id]);
    });return {sent:true};
  }
  @Post("customers/:id/reset-password") async reset(@Req() req:StaffReq,@Param("id") id:string,@Body() body:unknown){
    const x=parse(z.object({temporaryPassword:password}),body),c=await this.target(req,id);
    if(c.account_status==="inactive")throw new BadRequestException("Akun nonaktif");
    await this.otp.notify(c.email,"password_reset");
    await this.db.transaction(async client=>{
      await client.query("UPDATE customers SET password_hash=$2,must_change_password=true,credential_version=credential_version+1,failed_attempts=0,locked_until=NULL,updated_at=now() WHERE id=$1",[id,await hash(x.temporaryPassword,12)]);
      await client.query("UPDATE customer_sessions SET revoked_at=now() WHERE customer_id=$1 AND revoked_at IS NULL",[id]);
      await client.query("UPDATE email_challenges SET consumed_at=now() WHERE subject_type='customer' AND subject_id=$1 AND consumed_at IS NULL",[id]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'reset_password','customer',$2)",[req.staff.id,id]);
    });return {ok:true};
  }
  @Get("dev-mailbox") async mailbox(@Req() req:StaffReq){
    if(process.env.NODE_ENV==="production"||process.env.MAIL_MODE!=="dev"||req.staff.role!=="superadmin")throw new NotFoundException();
    return {items:await this.db.query("SELECT id,recipient,purpose,code,created_at FROM dev_email_outbox ORDER BY id DESC LIMIT 20")};
  }
}
