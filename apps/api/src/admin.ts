import { BadRequestException, Body, CanActivate, ConflictException, Controller, Delete, ExecutionContext, ForbiddenException, Get, Inject, Injectable, NotFoundException, Param, Patch, Post, Req, Res, SetMetadata, UnauthorizedException, UseGuards } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { compare, hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { z } from "zod";
import { Db } from "./db";
import { clearSessionCookie, hashToken, newSessionToken, readSession, setSessionCookie } from "./security";
import { EmailOtp } from "./email";
import { deriveMeterIntervals, type MeterSample } from "./meter-intervals";
import { evaluateUsagePattern } from "./usage-pattern";

type Staff = { id: string; email: string; display_name: string; role: "admin" | "superadmin" | "cs"; area_scope: string | null; active: boolean; password_hash: string; failed_attempts: number; locked_until: Date | null; force_password_change: boolean };
type AuthedRequest = Request & { staff: Staff; sessionHash: string };
const role = (...names: string[]) => SetMetadata("roles", names);

function parsed<T extends z.ZodTypeAny>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestException(result.error.issues.map(i => `${i.path.join(".")}: ${i.message}`).join("; "));
  return result.data;
}
function dbError(error: unknown): never {
  const code = (error as { code?: string }).code;
  if (code === "23505") throw new ConflictException("Nomor atau email sudah digunakan");
  if (code === "23503") throw new BadRequestException("Relasi pelanggan atau gateway tidak ditemukan");
  throw error;
}
const noWhitespace=(value:string)=>!/[\p{White_Space}\u200B-\u200D\uFEFF]/u.test(value);
const emailInput=z.email().refine(noWhitespace,{message:"Email tidak boleh berisi spasi"}).transform(v=>v.toLowerCase());
const passwordInput=z.string().min(12).max(128).refine(noWhitespace,{message:"Password tidak boleh berisi spasi"});
const customerInput = z.object({ customerNo: z.string().min(2).max(40), name: z.string().min(2).max(120), email: emailInput, area: z.string().min(2).max(100), accountStatus: z.enum(["active","invited","inactive"]).optional(), meterId: z.string().min(3).max(80).nullable().optional() });
const meterInput = z.object({ id: z.string().min(3).max(80), customerId: z.string().nullable().optional(), gatewayEui: z.string().nullable().optional(), connectionType:z.enum(["lorawan","cellular_lte"]).optional(), area: z.string().min(2).max(100), battery: z.number().int().min(0).max(100).nullable().optional(), state: z.enum(["normal","warning","attention"]).optional() });
const areaList = ["Jakarta Pusat","Jakarta Selatan","Jakarta Timur","Jakarta Barat","Jakarta Utara"] as const;
const gatewayInput=z.object({eui:z.string().regex(/^[0-9a-fA-F]{16}$/).transform(v=>v.toUpperCase()),name:z.string().min(3).max(120),area:z.enum(areaList),backhaulType:z.enum(["ethernet","lte"]),simIccidLast4:z.string().regex(/^[0-9]{4}$/).nullable().optional(),operatorName:z.string().max(100).nullable().optional()});

@Injectable()
export class StaffGuard implements CanActivate {
  constructor(@Inject(Db) private readonly db: Db, @Inject(Reflector) private readonly reflector: Reflector) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthedRequest>();
    const token = readSession(request);
    if (!token) throw new UnauthorizedException("Sesi diperlukan");
    const tokenHash = hashToken(token);
    const [session] = await this.db.query<{staff_id:string}>("SELECT staff_id FROM staff_sessions WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at>now() AND last_activity_at>now()-interval '30 minutes'", [tokenHash]);
    if (!session) throw new UnauthorizedException("Sesi tidak berlaku atau sudah tidak aktif selama 30 menit");
    const [staff] = await this.db.query<Staff>("SELECT * FROM staff_accounts WHERE id=$1 AND active=true", [session.staff_id]);
    if (!staff) throw new UnauthorizedException("Akun tidak aktif");
    if (staff.role!=="superadmin" && !staff.area_scope) {
      await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,risk_level) VALUES($1,'area_missing','access',$2,'review')",[staff.id,request.path]);
      throw new ForbiddenException("Wilayah Admin belum ditetapkan");
    }
    const route = request.path;
    if(staff.role==="cs"&&route.startsWith("/api/v1/admin/"))throw new ForbiddenException("Akun CS hanya dapat mengakses layanan pelanggan");
    if(staff.force_password_change && !["/api/v1/auth/me","/api/v1/auth/change-password","/api/v1/auth/logout","/api/v1/auth/activity"].includes(route))throw new ForbiddenException("Password awal harus diganti");
    const allowed = this.reflector.getAllAndOverride<string[]>("roles", [context.getHandler(), context.getClass()]);
    if (allowed && !allowed.includes(staff.role)) {
      await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,risk_level) VALUES($1,'permission_denied','access',$2,'review')",[staff.id,request.path]);
      throw new ForbiddenException("Hak akses tidak cukup");
    }
    request.staff = staff;
    request.sessionHash = tokenHash;
    if(staff.role==="admin" && request.method==="GET" && route.startsWith("/api/v1/admin/") && route!=="/api/v1/admin/dashboard") {
      await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'view','access',$2)",[staff.id,route]);
    }
    return true;
  }
}

@Controller("api/v1/auth")
export class AuthController {
  constructor(@Inject(Db) private readonly db: Db,@Inject(EmailOtp) private readonly otp:EmailOtp) {}
  @Post("login") async login(@Body() body: unknown, @Req() req: Request, @Res({passthrough:true}) res: Response) {
    const { email, password } = parsed(z.object({ email: emailInput, password: z.string().min(1).refine(noWhitespace,{message:"Password tidak boleh berisi spasi"}) }), body);
    const [staff] = await this.db.query<Staff>("SELECT * FROM staff_accounts WHERE lower(email)=lower($1)", [email]);
    if (!staff || !staff.active) { await compare(password, "$2b$12$uTq9c0TJQZMJ7nZROjAumeQn1uPqs7o5pdAJm3VEHwFiSEHv7kRQq"); throw new UnauthorizedException("Email atau password salah"); }
    if (staff.locked_until && new Date(staff.locked_until).getTime() > Date.now()) throw new UnauthorizedException("Email atau password salah atau akun terkunci sementara");
    if (!await compare(password, staff.password_hash)) {
      await this.db.query("UPDATE staff_accounts SET failed_attempts=CASE WHEN locked_until<=now() THEN 1 ELSE failed_attempts+1 END, locked_until=CASE WHEN (CASE WHEN locked_until<=now() THEN 1 ELSE failed_attempts+1 END)>=3 THEN now()+interval '15 minutes' ELSE NULL END WHERE id=$1", [staff.id]);
      await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,risk_level) VALUES($1,'login_failed','staff',$1,$2)",[staff.id,staff.failed_attempts+1>=3?"review":"normal"]);
      throw new UnauthorizedException("Email atau password salah");
    }
    await this.db.query("UPDATE staff_accounts SET failed_attempts=0,locked_until=NULL WHERE id=$1", [staff.id]);
    if(process.env.STAFF_OTP_REQUIRED==="true"||process.env.NODE_ENV==="production"){
      await this.otp.issue("staff",staff.id,staff.email,"login");
      return {step:"otp",expiresInSeconds:600};
    }
    const previous=readSession(req);
    if(previous)await this.db.query("UPDATE staff_sessions SET revoked_at=now() WHERE token_hash=$1 AND revoked_at IS NULL",[hashToken(previous)]);
    const token = newSessionToken();
    await this.db.query("INSERT INTO staff_sessions(token_hash,staff_id) VALUES($1,$2)", [hashToken(token),staff.id]);
    await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'login','staff',$1)",[staff.id]);
    setSessionCookie(res,token);
    return { user: { id: staff.id, email: staff.email, name: staff.display_name, role: staff.role, areaScope: staff.area_scope, mustChangePassword: staff.force_password_change } };
  }
  @Post("verify-otp") async verifyOtp(@Body() body:unknown,@Res({passthrough:true}) res:Response){
    const {email,code}=parsed(z.object({email:emailInput,code:z.string().regex(/^\d{6}$/)}),body);
    const [staff]=await this.db.query<Staff>("SELECT * FROM staff_accounts WHERE lower(email)=lower($1) AND active=true",[email]);
    if(!staff)throw new UnauthorizedException("OTP tidak berlaku");
    await this.otp.consume("staff",staff.id,"login",code);
    const token=newSessionToken();
    await this.db.query("INSERT INTO staff_sessions(token_hash,staff_id) VALUES($1,$2)",[hashToken(token),staff.id]);
    await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'login_otp','staff',$1)",[staff.id]);
    setSessionCookie(res,token);
    return {user:{id:staff.id,email:staff.email,name:staff.display_name,role:staff.role,areaScope:staff.area_scope,mustChangePassword:staff.force_password_change}};
  }
  @Get("me") @UseGuards(StaffGuard) me(@Req() req: AuthedRequest) { const s=req.staff; return { id:s.id,email:s.email,name:s.display_name,role:s.role,areaScope:s.area_scope,mustChangePassword:s.force_password_change }; }
  @Post("change-password") @UseGuards(StaffGuard) async changePassword(@Req() req:AuthedRequest,@Body() body:unknown) {
    const {oldPassword,newPassword,confirmPassword}=parsed(z.object({oldPassword:z.string().min(1).refine(noWhitespace,{message:"Password tidak boleh berisi spasi"}),newPassword:passwordInput,confirmPassword:passwordInput}),body);
    if(newPassword!==confirmPassword)throw new BadRequestException("Konfirmasi password berbeda");
    if(!await compare(oldPassword,req.staff.password_hash))throw new BadRequestException("Password saat ini salah");
    if(oldPassword===newPassword)throw new BadRequestException("Password baru harus berbeda");
    await this.db.transaction(async client=>{
      await client.query("UPDATE staff_accounts SET password_hash=$2,force_password_change=false,failed_attempts=0,locked_until=NULL WHERE id=$1",[req.staff.id,await hash(newPassword,12)]);
      await client.query("UPDATE staff_sessions SET revoked_at=now() WHERE staff_id=$1 AND token_hash<>$2 AND revoked_at IS NULL",[req.staff.id,req.sessionHash]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'change_password','staff',$1)",[req.staff.id]);
    });
    return {ok:true};
  }
  @Post("activity") @UseGuards(StaffGuard) async activity(@Req() req: AuthedRequest) {
    await this.db.query("UPDATE staff_sessions SET last_activity_at=now() WHERE token_hash=$1 AND revoked_at IS NULL",[req.sessionHash]);
    return { ok:true };
  }
  @Post("logout") async logout(@Req() req: Request,@Res({passthrough:true}) res: Response) {
    const token=readSession(req);
    if(token)await this.db.query("UPDATE staff_sessions SET revoked_at=now() WHERE token_hash=$1",[hashToken(token)]);
    clearSessionCookie(res);
    return { ok:true };
  }
}

@Controller("api/v1/admin")
@UseGuards(StaffGuard)
export class AdminController {
  constructor(@Inject(Db) private readonly db: Db) {}
  private async checkArea(staff: Staff, area: string) { if (staff.role !== "superadmin" && staff.area_scope !== area) {
    await this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details,risk_level) VALUES($1,'area_denied','access',$2,$3,'review')",[staff.id,area,JSON.stringify({assignedArea:staff.area_scope})]);
    throw new ForbiddenException("Di luar wilayah Admin");
  } }
  private async checkMeterRelations(staff: Staff, area:string, customerId:string|null, gatewayEui:string|null,connectionType:string) {
    if(customerId){const [c]=await this.db.query<{area:string;account_status:string}>("SELECT area,account_status FROM customers WHERE id=$1",[customerId]);if(!c||c.account_status==="inactive")throw new BadRequestException("Pelanggan tidak tersedia");if(c.area!==area)throw new BadRequestException("Wilayah pelanggan dan meter harus sama");}
    if(connectionType==="cellular_lte"&&gatewayEui)throw new BadRequestException("Meter LTE langsung tidak memakai gateway");
    if(gatewayEui){const [g]=await this.db.query<{area:string;active:boolean}>("SELECT area,active FROM gateways WHERE eui=$1",[gatewayEui]);if(!g||!g.active)throw new BadRequestException("Gateway tidak tersedia");if(g.area!==area)throw new BadRequestException("Wilayah gateway dan meter harus sama");if(staff.role==="admin"&&g.area!==staff.area_scope)throw new ForbiddenException("Gateway di luar wilayah Admin");}
  }
  private audit(staff: Staff, action: string, type: string, id: string, details: object = {}) { return this.db.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details) VALUES($1,$2,$3,$4,$5)", [staff.id,action,type,id,JSON.stringify(details)]); }
  private async meters(staff: Staff) {
    const rows = await this.db.query<any>(`SELECT m.*,c.name AS customer,c.customer_no AS "customerNo",g.name AS gateway,
      (SELECT volume_m3 FROM daily_readings WHERE meter_id=m.id AND volume_m3 IS NOT NULL ORDER BY reading_date DESC LIMIT 1) AS "usageM3"
      FROM meters m LEFT JOIN customers c ON c.id=m.customer_id LEFT JOIN gateways g ON g.eui=m.gateway_eui
      WHERE m.active=true AND ($1::text IS NULL OR m.area=$1) ORDER BY m.id`, [staff.role === "superadmin" ? null : staff.area_scope]);
    const readings = await this.db.query<any>("SELECT r.meter_id, r.reading_date::text AS day, r.volume_m3 FROM daily_readings r JOIN meters m ON m.id=r.meter_id WHERE m.active=true AND ($1::text IS NULL OR m.area=$1) ORDER BY r.reading_date", [staff.role === "superadmin" ? null : staff.area_scope]);
    return rows.map(m => ({ id:m.id, customer:m.customer || "Belum terhubung", customerNo:m.customerNo || "—", customerId:m.customer_id, area:m.area, gateway:m.gateway || "—", gatewayEui:m.gateway_eui, connectionType:m.connection_type, usageM3:Number(m.usageM3 || 0), battery:m.battery, temperatureC:m.temperature_c === null ? null : Number(m.temperature_c), rssiDbm:m.rssi_dbm, snrDb:m.snr_db === null ? null : Number(m.snr_db), lastSeen:m.last_seen, state:m.state, usageHistory:readings.filter(r=>r.meter_id===m.id).map(r=>({ day:new Date(`${r.day}T00:00:00Z`).toLocaleDateString("id-ID",{day:"numeric",month:"short",timeZone:"UTC"}),volumeM3:r.volume_m3===null?null:Number(r.volume_m3) })) }));
  }
  @Get("dashboard") async dashboard(@Req() req: AuthedRequest) {
    const meters = await this.meters(req.staff);
    const activeAlarms=await this.db.query<{kind:string;n:number}>("SELECT kind,count(*)::int AS n FROM alarm_events WHERE status IN ('open','acknowledged') AND ($1::text IS NULL OR area=$1) GROUP BY kind",[req.staff.role==="superadmin"?null:req.staff.area_scope]);
    const alarmCount=(kind:string)=>activeAlarms.find(a=>a.kind===kind)?.n||0;
    const days = await this.db.query<{day:string;volume:string;received:string}>(`SELECT r.reading_date::text AS day, COALESCE(sum(r.volume_m3),0)::text AS volume,
      count(r.volume_m3)::text AS received FROM daily_readings r JOIN meters m ON m.id=r.meter_id
      WHERE m.active=true AND ($1::text IS NULL OR m.area=$1) GROUP BY r.reading_date ORDER BY r.reading_date DESC LIMIT 7`,[req.staff.role==="superadmin"?null:req.staff.area_scope]);
    const newest = days[0]?.day;
    const latestVolume = newest ? Number(days[0].volume) : 0;
    const present = newest ? Number(days[0].received) : 0;
    const temperatures=meters.map(m=>m.temperatureC).filter((n):n is number=>n!==null);
    const signals=meters.map(m=>m.rssiDbm).filter((n):n is number=>n!==null).sort((a,b)=>a-b);
    const median=signals.length?signals[Math.floor(signals.length/2)]:0;
    const lowBattery=meters.filter(m=>m.battery!==null&&m.battery<30).length;
    const areas=[...new Set(meters.map(m=>m.area))];
    return {mode:"demo",asOf:meters.map(m=>m.lastSeen).filter(Boolean).sort().at(-1)||new Date().toISOString(),
      kpis:{activeMeters:meters.length,collectionRate:meters.length?Math.round(present/meters.length*1000)/10:0,openAlarms:activeAlarms.reduce((n,a)=>n+a.n,0),lowBattery,dailyVolumeM3:latestVolume,averageTemperatureC:temperatures.length?temperatures.reduce((a,b)=>a+b,0)/temperatures.length:0,medianRssiDbm:median},
      usage:days.reverse().map(d=>({day:new Date(`${d.day}T00:00:00Z`).toLocaleDateString("id-ID",{day:"numeric",month:"short",timeZone:"UTC"}),volume:Number(d.volume),received:meters.length?Math.round(Number(d.received)/meters.length*1000)/10:0,temperature:temperatures.length?temperatures.reduce((a,b)=>a+b,0)/temperatures.length:0,rssi:median})),
      meters,batteryBands:[{name:"> 60%",value:meters.filter(m=>m.battery!==null&&m.battery>60).length},{name:"30–60%",value:meters.filter(m=>m.battery!==null&&m.battery>=30&&m.battery<=60).length},{name:"< 30%",value:lowBattery}],
      alarmBands:[{name:"Baterai rendah",value:alarmCount("low_battery")},{name:"Data terlambat",value:alarmCount("missing_reading")},{name:"Sinyal lemah",value:alarmCount("weak_signal")},{name:"Perangkat perlu tindakan",value:alarmCount("device_attention")}],
      areaReadings:areas.map(area=>({area:area.replace("Jakarta ",""),rate:meters.filter(m=>m.area===area).length?Math.round(meters.filter(m=>m.area===area&&m.lastSeen).length/meters.filter(m=>m.area===area).length*1000)/10:0}))};
  }
  @Get("integrations/meter") integration() { return {mode:"demo",connected:false,apiContractAvailable:false,supportedModes:["API vendor perangkat","LoRaWAN Network Server"],supportedTransports:["LoRaWAN via gateway","LTE langsung"],supportedBackhauls:["Ethernet","LTE / SIM"],lastSync:null}; }
  @Post("audit/search") @role("superadmin") async auditSearch(@Body() body:unknown) {
    const x=parsed(z.object({search:z.string().max(100).optional(),staffId:z.string().max(80).optional(),area:z.enum(areaList).optional(),risk:z.enum(["normal","review"]).optional(),status:z.enum(["open","resolved"]).optional(),dateFrom:z.iso.date().optional(),dateTo:z.iso.date().optional(),page:z.number().int().min(0).max(1000).default(0)}),body);
    const items=await this.db.query(`SELECT a.id,a.action,a.entity_type,a.entity_id,a.details,a.risk_level,a.review_status,a.review_note,a.created_at,s.display_name AS actor_name,s.email AS actor_email,s.area_scope AS actor_area
      FROM audit_log a LEFT JOIN staff_accounts s ON s.id=a.actor_id
      WHERE ($1::text IS NULL OR a.actor_id=$1) AND ($2::text IS NULL OR s.area_scope=$2) AND ($3::text IS NULL OR a.risk_level=$3) AND ($4::text IS NULL OR a.review_status=$4)
        AND ($5::date IS NULL OR a.created_at >= $5::date) AND ($6::date IS NULL OR a.created_at < $6::date+interval '1 day')
        AND ($7::text IS NULL OR lower(coalesce(s.display_name,'')||' '||coalesce(s.email,'')||' '||a.action||' '||a.entity_type||' '||a.entity_id) LIKE '%'||lower($7)||'%')
      ORDER BY a.created_at DESC,a.id DESC LIMIT 100 OFFSET $8`,[x.staffId||null,x.area||null,x.risk||null,x.status||null,x.dateFrom||null,x.dateTo||null,x.search||null,x.page*100]);
    const [counts]=await this.db.query<{open_reviews:string}>("SELECT count(*)::text AS open_reviews FROM audit_log WHERE risk_level='review' AND review_status='open'");
    return {items,openReviews:Number(counts.open_reviews),page:x.page,hasMore:items.length===100};
  }
  @Patch("audit/:id/review") @role("superadmin") async reviewAudit(@Req() req:AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const {note}=parsed(z.object({note:z.string().min(5).max(1000)}),body);
    const [row]=await this.db.query<{id:string}>("UPDATE audit_log SET review_status='resolved',reviewed_by=$2,reviewed_at=now(),review_note=$3 WHERE id=$1 AND risk_level='review' AND review_status='open' RETURNING id",[id,req.staff.id,note]);
    if(!row)throw new NotFoundException("Temuan tidak ada atau sudah ditinjau");
    await this.audit(req.staff,"review","audit",id);
    return {id,status:"resolved"};
  }
  @Get("meters") async listMeters(@Req() req: AuthedRequest) { return { items: await this.meters(req.staff) }; }
  @Get("meters/:id/intervals") async meterIntervals(@Req() req: AuthedRequest,@Param("id") id:string) {
    const [meter]=await this.db.query<{area:string}>("SELECT area FROM meters WHERE id=$1 AND active=true",[id]);
    if(!meter)throw new NotFoundException("Meter tidak ditemukan");
    await this.checkArea(req.staff,meter.area);
    const samples=await this.db.query<MeterSample>("SELECT reading_date::text AS reading_date,slot,measured_at,cumulative_m3,source FROM meter_samples WHERE meter_id=$1 ORDER BY reading_date DESC,slot DESC LIMIT 220",[id]);
    return {meterId:id,mode:"demo",schedule:["02:00","06:00"],items:deriveMeterIntervals(samples),analysis:evaluateUsagePattern(samples)};
  }
  @Get("customers") async listCustomers(@Req() req: AuthedRequest) {
    const rows=await this.db.query<any>("SELECT c.*,m.id AS meter_id FROM customers c LEFT JOIN meters m ON m.customer_id=c.id AND m.active=true WHERE ($1::text IS NULL OR c.area=$1) ORDER BY c.created_at,c.id",[req.staff.role === "superadmin" ? null : req.staff.area_scope]);
    const meters=await this.meters(req.staff);
    return { items:rows.map(c=>({ id:c.id,name:c.name,customerNo:c.customer_no,email:c.email,area:c.area,accountStatus:c.account_status,emailVerified:c.email_verified,passwordConfigured:Boolean(c.password_hash),mustChangePassword:c.must_change_password,lastLogin:c.last_login,meterId:c.meter_id || "",meter:meters.find(m=>m.id===c.meter_id)||null })) };
  }
  @Get("gateways") async listGateways(@Req() req: AuthedRequest) {
    const rows=await this.db.query<any>("SELECT g.*,count(m.id)::int AS meters FROM gateways g LEFT JOIN meters m ON m.gateway_eui=g.eui AND m.active=true WHERE ($1::text IS NULL OR g.area=$1) GROUP BY g.eui ORDER BY g.name",[req.staff.role === "superadmin" ? null : req.staff.area_scope]);
    return {items:rows.map(g=>({eui:g.eui,name:g.name,area:g.area,protocol:g.protocol,status:g.status,lastSeen:g.last_seen,meters:g.meters,medianRssiDbm:null,active:g.active,backhaulType:g.backhaul_type,simIccidLast4:g.sim_iccid_last4,operatorName:g.operator_name}))};
  }
  @Post("gateways") async createGateway(@Req() req:AuthedRequest,@Body() body:unknown) {
    const x=parsed(gatewayInput,body);await this.checkArea(req.staff,x.area);
    if(x.backhaulType!=="lte"&&(x.simIccidLast4||x.operatorName))throw new BadRequestException("Metadata SIM hanya untuk LTE");
    try{await this.db.query("INSERT INTO gateways(eui,name,area,protocol,status,backhaul_type,sim_iccid_last4,operator_name) VALUES($1,$2,$3,'LoRaWAN','offline',$4,$5,$6)",[x.eui,x.name,x.area,x.backhaulType,x.backhaulType==="lte"?x.simIccidLast4||null:null,x.backhaulType==="lte"?x.operatorName||null:null]);}catch(e){dbError(e)}
    await this.audit(req.staff,"create","gateway",x.eui);return {eui:x.eui};
  }
  @Patch("gateways/:eui") async editGateway(@Req() req:AuthedRequest,@Param("eui") eui:string,@Body() body:unknown) {
    const x=parsed(gatewayInput.omit({eui:true}).extend({active:z.boolean().optional()}).partial(),body);
    const [old]=await this.db.query<any>("SELECT * FROM gateways WHERE eui=$1",[eui]);if(!old)throw new NotFoundException();await this.checkArea(req.staff,old.area);if(x.area)await this.checkArea(req.staff,x.area);
    const [linked]=await this.db.query<{id:string}>("SELECT id FROM meters WHERE gateway_eui=$1 AND active=true LIMIT 1",[eui]);
    if(linked&&(x.area&&x.area!==old.area||x.active===false))throw new BadRequestException("Gateway masih dipakai meter aktif");
    const backhaul=x.backhaulType||old.backhaul_type;
    await this.db.query("UPDATE gateways SET name=$2,area=$3,backhaul_type=$4,sim_iccid_last4=$5,operator_name=$6,active=$7 WHERE eui=$1",[eui,x.name??old.name,x.area??old.area,backhaul,backhaul==="lte"?(x.simIccidLast4===undefined?old.sim_iccid_last4:x.simIccidLast4):null,backhaul==="lte"?(x.operatorName===undefined?old.operator_name:x.operatorName):null,x.active??old.active]);
    await this.audit(req.staff,"update","gateway",eui);return {eui};
  }
  @Delete("gateways/:eui") async deactivateGateway(@Req() req:AuthedRequest,@Param("eui") eui:string) {
    const [g]=await this.db.query<{area:string}>("SELECT area FROM gateways WHERE eui=$1 AND active=true",[eui]);if(!g)throw new NotFoundException();await this.checkArea(req.staff,g.area);
    const [linked]=await this.db.query<{id:string}>("SELECT id FROM meters WHERE gateway_eui=$1 AND active=true LIMIT 1",[eui]);if(linked)throw new BadRequestException("Lepaskan semua meter aktif sebelum menonaktifkan gateway");
    await this.db.query("UPDATE gateways SET active=false WHERE eui=$1",[eui]);await this.audit(req.staff,"deactivate","gateway",eui);return {eui,active:false};
  }
  @Post("customers") async createCustomer(@Req() req: AuthedRequest,@Body() body: unknown) {
    const x=parsed(customerInput,body);await this.checkArea(req.staff,x.area);if(x.accountStatus==="active")throw new BadRequestException("Akun harus diverifikasi sebelum aktif");const id=`C-${randomUUID()}`;
    try { return await this.db.transaction(async client=>{
      if(x.meterId){const {rows:[meter]}=await client.query<{area:string;customer_id:string|null}>("SELECT area,customer_id FROM meters WHERE id=$1 AND active=true FOR UPDATE",[x.meterId]);if(!meter)throw new BadRequestException("Meter belum terdaftar atau tidak aktif");if(meter.area!==x.area)throw new BadRequestException("Meter harus berada di wilayah pelanggan");if(meter.customer_id)throw new ConflictException("Meter sudah terpasang ke pelanggan lain");}
      await client.query("INSERT INTO customers(id,customer_no,name,email,area,account_status) VALUES($1,$2,$3,$4,$5,$6)",[id,x.customerNo,x.name,x.email,x.area,x.accountStatus||"invited"]);
      if(x.meterId)await client.query("UPDATE meters SET customer_id=$2,updated_at=now() WHERE id=$1",[x.meterId,id]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details) VALUES($1,'create','customer',$2,$3)",[req.staff.id,id,JSON.stringify({meterId:x.meterId||null})]);
      return {id,meterId:x.meterId||null};
    }); } catch(e){dbError(e)}
  }
  @Patch("customers/:id") async editCustomer(@Req() req: AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const x=parsed(customerInput.partial(),body);
    try { return await this.db.transaction(async client=>{
      const {rows:[old]}=await client.query<{area:string;customer_no:string;name:string;email:string;account_status:string;email_verified:boolean}>("SELECT area,customer_no,name,email,account_status,email_verified FROM customers WHERE id=$1 FOR UPDATE",[id]);if(!old)throw new NotFoundException();await this.checkArea(req.staff,old.area);if(x.area)await this.checkArea(req.staff,x.area);
      if(x.accountStatus==="active"&&(!old.email_verified||Boolean(x.email&&x.email!==old.email)))throw new BadRequestException("Email pelanggan belum diverifikasi");
      const area=x.area??old.area;
      const {rows:[linked]}=await client.query<{id:string}>("SELECT id FROM meters WHERE customer_id=$1 AND active=true LIMIT 1",[id]);
      if(area!==old.area&&linked&&x.meterId===undefined)throw new BadRequestException("Pilih meter di wilayah baru atau lepaskan meter lama");
      if(x.meterId){const {rows:[meter]}=await client.query<{area:string;customer_id:string|null}>("SELECT area,customer_id FROM meters WHERE id=$1 AND active=true FOR UPDATE",[x.meterId]);if(!meter)throw new BadRequestException("Meter belum terdaftar atau tidak aktif");if(meter.area!==area)throw new BadRequestException("Meter harus berada di wilayah pelanggan");if(meter.customer_id&&meter.customer_id!==id)throw new ConflictException("Meter sudah terpasang ke pelanggan lain");}
      await client.query("UPDATE customers SET customer_no=$2,name=$3,email=$4,area=$5,account_status=$6,updated_at=now() WHERE id=$1",[id,x.customerNo??old.customer_no,x.name??old.name,x.email??old.email,area,x.accountStatus??old.account_status]);
      if(x.email&&x.email!==old.email)await client.query("UPDATE customers SET email_verified=false,account_status='invited',password_hash=NULL,must_change_password=true,credential_version=credential_version+1 WHERE id=$1",[id]);
      if(x.email&&x.email!==old.email||x.accountStatus==="inactive"){
        await client.query("UPDATE customer_sessions SET revoked_at=now() WHERE customer_id=$1 AND revoked_at IS NULL",[id]);
        await client.query("UPDATE email_challenges SET consumed_at=now() WHERE subject_type='customer' AND subject_id=$1 AND consumed_at IS NULL",[id]);
      }
      if(x.meterId!==undefined){if(linked&&linked.id!==x.meterId)await client.query("UPDATE meters SET customer_id=NULL,updated_at=now() WHERE id=$1",[linked.id]);if(x.meterId)await client.query("UPDATE meters SET customer_id=$2,updated_at=now() WHERE id=$1",[x.meterId,id]);}
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details) VALUES($1,'update','customer',$2,$3)",[req.staff.id,id,JSON.stringify({meterId:x.meterId===undefined?linked?.id||null:x.meterId})]);
      return {id,meterId:x.meterId===undefined?linked?.id||null:x.meterId};
    }); } catch(e){dbError(e)}
  }
  @Post("customers/:id/delete-request") @role("admin","superadmin") async requestDelete(@Req() req:AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const {reason}=parsed(z.object({reason:z.string().min(10).max(1000)}),body);const [c]=await this.db.query<any>("SELECT * FROM customers WHERE id=$1",[id]);if(!c)throw new NotFoundException();await this.checkArea(req.staff,c.area);const requestId=randomUUID();
    await this.db.query("INSERT INTO delete_requests(id,customer_id,requester_id,reason) VALUES($1,$2,$3,$4)",[requestId,id,req.staff.id,reason]);await this.audit(req.staff,"request_delete","customer",id,{requestId});return {id:requestId,status:"pending"};
  }
  @Get("delete-requests") @role("superadmin") async requests() { return {items:await this.db.query("SELECT dr.*,c.name AS customer_name FROM delete_requests dr JOIN customers c ON c.id=dr.customer_id ORDER BY dr.created_at DESC")}; }
  @Post("delete-requests/:id/decision") @role("superadmin") async decide(@Req() req:AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const {decision,note}=parsed(z.object({decision:z.enum(["approved","rejected"]),note:z.string().min(3).max(1000)}),body);
    return this.db.transaction(async client=>{
      const {rows:[r]}=await client.query<{customer_id:string}>("UPDATE delete_requests SET status=$2,decision_note=$3,decided_by=$4,decided_at=now() WHERE id=$1 AND status='pending' RETURNING customer_id",[id,decision,note,req.staff.id]);
      if(!r)throw new NotFoundException("Permintaan tidak ada atau sudah diputuskan");
      if(decision==="approved"){await client.query("UPDATE customers SET account_status='inactive',credential_version=credential_version+1,updated_at=now() WHERE id=$1",[r.customer_id]);await client.query("UPDATE customer_sessions SET revoked_at=now() WHERE customer_id=$1 AND revoked_at IS NULL",[r.customer_id]);await client.query("UPDATE email_challenges SET consumed_at=now() WHERE subject_type='customer' AND subject_id=$1 AND consumed_at IS NULL",[r.customer_id]);}
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details) VALUES($1,$2,'delete_request',$3,$4)",[req.staff.id,decision,id,JSON.stringify({customerId:r.customer_id})]);
      return {id,status:decision};
    });
  }
  @Post("meters") async createMeter(@Req() req:AuthedRequest,@Body() body:unknown) {
    const x=parsed(meterInput,body);await this.checkArea(req.staff,x.area);await this.checkMeterRelations(req.staff,x.area,x.customerId||null,x.gatewayEui||null,x.connectionType||"lorawan");
    try { await this.db.transaction(async client=>{
      await client.query("INSERT INTO meters(id,customer_id,gateway_eui,area,battery,state,connection_type) VALUES($1,$2,$3,$4,$5,$6,$7)",[x.id,x.customerId||null,x.gatewayEui||null,x.area,x.battery??null,x.state||"normal",x.connectionType||"lorawan"]);
      if(x.battery!==null&&x.battery!==undefined&&x.battery<30)await client.query("INSERT INTO alarm_events(id,meter_id,area,kind,severity,title) VALUES($1,$2,$3,'low_battery','critical',$4)",[randomUUID(),x.id,x.area,`Baterai meter ${x.battery}%`]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'create','meter',$2)",[req.staff.id,x.id]);
    }); } catch(e){dbError(e)}
    return {id:x.id};
  }
  @Patch("meters/:id") async editMeter(@Req() req:AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const x=parsed(meterInput.omit({id:true}).partial(),body);const [old]=await this.db.query<any>("SELECT * FROM meters WHERE id=$1 AND active=true",[id]);if(!old)throw new NotFoundException();await this.checkArea(req.staff,old.area);if(x.area)await this.checkArea(req.staff,x.area);
    if(x.customerId!==undefined||x.gatewayEui!==undefined||x.area!==undefined||x.connectionType!==undefined)await this.checkMeterRelations(req.staff,x.area??old.area,x.customerId===undefined?old.customer_id:x.customerId,x.gatewayEui===undefined?old.gateway_eui:x.gatewayEui,x.connectionType??old.connection_type);
    try { await this.db.transaction(async client=>{
      await client.query("UPDATE meters SET customer_id=$2,gateway_eui=$3,area=$4,battery=$5,state=$6,connection_type=$7,updated_at=now() WHERE id=$1",[id,x.customerId===undefined?old.customer_id:x.customerId,x.gatewayEui===undefined?old.gateway_eui:x.gatewayEui,x.area??old.area,x.battery===undefined?old.battery:x.battery,x.state??old.state,x.connectionType??old.connection_type]);
      if(x.battery!==undefined&&x.battery!==null&&x.battery<30&&(old.battery===null||old.battery>=30))await client.query("INSERT INTO alarm_events(id,meter_id,area,kind,severity,title) VALUES($1,$2,$3,'low_battery','critical',$4) ON CONFLICT DO NOTHING",[randomUUID(),id,x.area??old.area,`Baterai meter ${x.battery}%`]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'update','meter',$2)",[req.staff.id,id]);
    }); } catch(e){dbError(e)}
    return {id};
  }
  @Delete("meters/:id") async deactivateMeter(@Req() req:AuthedRequest,@Param("id") id:string) { const [m]=await this.db.query<any>("SELECT area FROM meters WHERE id=$1 AND active=true",[id]);if(!m)throw new NotFoundException();await this.checkArea(req.staff,m.area);await this.db.query("UPDATE meters SET active=false,updated_at=now() WHERE id=$1",[id]);await this.audit(req.staff,"deactivate","meter",id);return {id,active:false}; }
  @Get("staff") @role("superadmin") async staff() { return {items:await this.db.query("SELECT id,email,display_name AS name,role,area_scope AS \"areaScope\",active FROM staff_accounts ORDER BY created_at")}; }
  @Post("staff") @role("superadmin") async createStaff(@Req() req:AuthedRequest,@Body() body:unknown) {
    const x=parsed(z.object({email:emailInput,name:z.string().min(2).max(120),password:passwordInput,role:z.enum(["admin","superadmin","cs"]),areaScope:z.enum(areaList).nullable().optional()}),body);const id=randomUUID();
    if(x.role!=="superadmin"&&!x.areaScope)throw new BadRequestException("Wilayah penugasan wajib dipilih");
    try { await this.db.query("INSERT INTO staff_accounts(id,email,display_name,password_hash,role,area_scope,force_password_change) VALUES($1,$2,$3,$4,$5,$6,true)",[id,x.email,x.name,await hash(x.password,12),x.role,x.role==="superadmin"?null:x.areaScope]); } catch(e){dbError(e)}
    await this.audit(req.staff,"create","staff",id);return {id};
  }
  @Patch("staff/:id") @role("superadmin") async editStaff(@Req() req:AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const x=parsed(z.object({name:z.string().min(2).max(120).optional(),areaScope:z.enum(areaList).nullable().optional(),active:z.boolean().optional()}),body);const [old]=await this.db.query<any>("SELECT * FROM staff_accounts WHERE id=$1",[id]);if(!old)throw new NotFoundException();if(id===req.staff.id && x.active===false)throw new BadRequestException("Tidak dapat menonaktifkan akun sendiri");
    const scope=old.role==="superadmin"?null:(x.areaScope===undefined?old.area_scope:x.areaScope);
    if(old.role!=="superadmin"&&!scope)throw new BadRequestException("Wilayah penugasan wajib dipilih");
    await this.db.transaction(async client=>{
      await client.query("UPDATE staff_accounts SET display_name=$2,area_scope=$3,active=$4 WHERE id=$1",[id,x.name??old.display_name,scope,x.active??old.active]);
      if(x.active===false)await client.query("UPDATE staff_sessions SET revoked_at=now() WHERE staff_id=$1 AND revoked_at IS NULL",[id]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details) VALUES($1,$2,'staff',$3,$4)",[req.staff.id,x.active===false?"deactivate":x.active===true&&old.active===false?"reactivate":"update",id,JSON.stringify({areaScope:scope,active:x.active??old.active})]);
    });return {id};
  }
  @Post("staff/:id/reset-password") @role("superadmin") async resetStaffPassword(@Req() req:AuthedRequest,@Param("id") id:string,@Body() body:unknown) {
    const {password}=parsed(z.object({password:passwordInput}),body);
    const [target]=await this.db.query<Staff>("SELECT * FROM staff_accounts WHERE id=$1 AND active=true",[id]);
    if(!target||target.role==="superadmin")throw new NotFoundException("Staf tidak ditemukan");
    await this.db.transaction(async client=>{
      await client.query("UPDATE staff_accounts SET password_hash=$2,force_password_change=true,failed_attempts=0,locked_until=NULL WHERE id=$1",[id,await hash(password,12)]);
      await client.query("UPDATE staff_sessions SET revoked_at=now() WHERE staff_id=$1 AND revoked_at IS NULL",[id]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'reset_password','staff',$2)",[req.staff.id,id]);
    });
    return {ok:true};
  }
}
