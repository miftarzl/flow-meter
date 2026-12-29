import { BadRequestException, HttpException, HttpStatus, Inject, Injectable, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import { Db } from "./db";

type Subject="customer"|"staff";
type Purpose="verify_email"|"login"|"reset_password";
function config(){
  const mode=process.env.MAIL_MODE||"smtp";
  if(mode==="dev"&&process.env.NODE_ENV==="production")throw new Error("Kotak surat demo tidak boleh dipakai di produksi");
  const pepper=process.env.OTP_PEPPER||"";
  if(pepper.length<32)throw new ServiceUnavailableException("OTP_PEPPER belum diatur");
  if(mode==="smtp"&&(!process.env.MAIL_HOST||!process.env.MAIL_USER||!process.env.MAIL_PASS||!process.env.MAIL_FROM))throw new ServiceUnavailableException("SMTP belum diatur");
  return {mode,pepper};
}
export function assertEmailConfiguration(){config()}
function smtpTransport(){
  const port=Number(process.env.MAIL_PORT||465);
  if(!Number.isInteger(port)||port<1||port>65535)throw new ServiceUnavailableException("MAIL_PORT tidak valid");
  return nodemailer.createTransport({host:process.env.MAIL_HOST,port,secure:port===465,requireTLS:port!==465,tls:{minVersion:"TLSv1.2"},auth:{user:process.env.MAIL_USER,pass:process.env.MAIL_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:10000});
}
function digest(pepper:string,subject:Subject,id:string,purpose:Purpose,code:string){return createHmac("sha256",pepper).update(`${subject}:${id}:${purpose}:${code}`).digest("hex")}
const subjectLine:Record<Purpose,string>={verify_email:"Verifikasi email AQUA / FLOW",login:"Kode masuk AQUA / FLOW",reset_password:"Reset password AQUA / FLOW"};
function escapeHtml(value:string){return value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]||char)}
export function emailHtml(title:string,description:string,code?:string){
  const safeTitle=escapeHtml(title),safeDescription=escapeHtml(description);
  const codeBlock=code?`<tr><td style="padding:0 36px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef7f6;border:1px solid #cde6e3;border-radius:6px"><tr><td align="center" style="padding:20px 12px 8px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#416d70">KODE SEKALI PAKAI</td></tr><tr><td align="center" style="padding:0 12px 8px;font-size:34px;line-height:1.25;font-weight:700;letter-spacing:8px;color:#123342">${escapeHtml(code)}</td></tr><tr><td align="center" style="padding:0 12px 20px;font-size:12px;color:#4e7378">Berlaku 10 menit · 1 kali penggunaan</td></tr></table></td></tr>`:"";
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head><body style="margin:0;padding:0;background:#f2f6f6;font-family:Arial,Helvetica,sans-serif;color:#173c48"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f2f6f6"><tr><td align="center" style="padding:32px 16px"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:540px;background:#fff;border:1px solid #dce8e8;border-radius:8px;overflow:hidden"><tr><td style="height:5px;background:#16818a;font-size:0;line-height:0">&nbsp;</td></tr><tr><td style="background:#123342;padding:25px 36px;color:#fff;font-size:16px;font-weight:700;letter-spacing:.3px">AQUA / FLOW</td></tr><tr><td style="padding:34px 36px 26px"><p style="margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#087c83">AKUN &amp; KEAMANAN</p><h1 style="margin:0 0 14px;font-size:24px;line-height:1.25;color:#123342">${safeTitle}</h1><p style="margin:0;font-size:14px;line-height:1.65;color:#4f6973">${safeDescription}</p></td></tr>${codeBlock}<tr><td style="padding:0 36px 32px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e3ecec"><tr><td style="padding-top:18px;font-size:12px;line-height:1.6;color:#5f7981">Jangan bagikan kode atau password Anda. Jika Anda tidak meminta email ini, abaikan dan hubungi petugas layanan air.</td></tr></table></td></tr></table><table role="presentation" style="max-width:540px" width="100%"><tr><td align="center" style="padding:18px 10px 0;font-size:11px;line-height:1.5;color:#718991">Pesan otomatis dari AQUA / FLOW. Mohon jangan membalas email ini.</td></tr></table></td></tr></table></body></html>`;
}

@Injectable()
export class EmailOtp {
  constructor(@Inject(Db) private readonly db:Db){}
  async notify(to:string,kind:"invite"|"password_reset"){
    const cfg=config();
    if(cfg.mode==="dev"){await this.db.query("INSERT INTO dev_email_outbox(recipient,purpose,code) VALUES($1,$2,'')",[to,kind]);return}
    const transporter=smtpTransport();
    const text=kind==="invite"?"Akun AQUA / FLOW Anda telah disiapkan. Masuk menggunakan email dan password sementara yang diberikan Admin. Saat masuk, Anda akan menerima OTP email dan wajib mengganti password.":"Password sementara akun AQUA / FLOW Anda telah diatur ulang oleh Admin. Minta password sementara dari Admin melalui kanal yang aman. Semua sesi lama telah dicabut; saat masuk Anda wajib mengganti password.";
    try{await transporter.sendMail({from:{name:"AQUA / FLOW",address:process.env.MAIL_FROM||""},to,subject:kind==="invite"?"Undangan AQUA / FLOW":"Perubahan akses AQUA / FLOW",text,html:emailHtml(kind==="invite"?"Akun Anda siap digunakan":"Password sementara telah diatur ulang",text)})}
    catch{throw new ServiceUnavailableException("Email pemberitahuan gagal dikirim")}
    finally{transporter.close()}
  }
  private async deliver(to:string,purpose:Purpose,code:string){
    const cfg=config();
    if(cfg.mode==="dev"){await this.db.query("INSERT INTO dev_email_outbox(recipient,purpose,code) VALUES($1,$2,$3)",[to,purpose,code]);return}
    const transporter=smtpTransport();
    try{await transporter.sendMail({from:{name:"AQUA / FLOW",address:process.env.MAIL_FROM||""},to,subject:subjectLine[purpose],text:`Kode OTP Anda: ${code}\n\nBerlaku 10 menit. Jangan bagikan kode ini kepada siapa pun. Jika Anda tidak meminta kode, abaikan email ini.\n\nAQUA / FLOW`,html:emailHtml(purpose==="verify_email"?"Verifikasi email Anda":purpose==="login"?"Selesaikan proses masuk":"Konfirmasi reset password","Masukkan kode berikut pada layar AQUA / FLOW untuk melanjutkan.",code)})}
    catch{throw new ServiceUnavailableException("Email OTP gagal dikirim. Coba lagi nanti")}
    finally{transporter.close()}
  }
  async issue(subject:Subject,id:string,to:string,purpose:Purpose){
    const cfg=config();
    const [stats]=await this.db.query<{recent:string;last_at:Date|null}>(`SELECT count(*) FILTER(WHERE created_at>now()-interval '1 hour')::text AS recent,max(created_at) AS last_at FROM email_challenges WHERE subject_type=$1 AND subject_id=$2 AND purpose=$3`,[subject,id,purpose]);
    if(Number(stats.recent)>=5)throw new HttpException("Batas pengiriman OTP tercapai. Coba lagi satu jam lagi",HttpStatus.TOO_MANY_REQUESTS);
    if(stats.last_at&&Date.now()-new Date(stats.last_at).getTime()<60_000)throw new HttpException("Tunggu 60 detik sebelum meminta OTP lagi",HttpStatus.TOO_MANY_REQUESTS);
    const code=String(randomInt(0,1_000_000)).padStart(6,"0"),challengeId=randomUUID();
    await this.db.query("INSERT INTO email_challenges(id,subject_type,subject_id,purpose,code_hash,expires_at) VALUES($1,$2,$3,$4,$5,now()+interval '10 minutes')",[challengeId,subject,id,purpose,digest(cfg.pepper,subject,id,purpose,code)]);
    try{await this.deliver(to,purpose,code)}
    catch(e){await this.db.query("UPDATE email_challenges SET consumed_at=now() WHERE id=$1",[challengeId]);throw e}
    return {sent:true,expiresInSeconds:600};
  }
  async consume(subject:Subject,id:string,purpose:Purpose,code:string){
    if(!/^\d{6}$/.test(code))throw new BadRequestException("OTP harus 6 digit");
    const cfg=config();
    return this.db.transaction(async client=>{
      const {rows:[challenge]}=await client.query<{id:string;code_hash:string;attempts:number;expires_at:Date;consumed_at:Date|null}>(`SELECT id,code_hash,attempts,expires_at,consumed_at FROM email_challenges WHERE subject_type=$1 AND subject_id=$2 AND purpose=$3 ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,[subject,id,purpose]);
      if(!challenge||challenge.consumed_at||new Date(challenge.expires_at).getTime()<Date.now()||challenge.attempts>=5)throw new UnauthorizedException("OTP tidak berlaku atau sudah kedaluwarsa");
      const expected=Buffer.from(challenge.code_hash,"hex"),actual=Buffer.from(digest(cfg.pepper,subject,id,purpose,code),"hex");
      if(!timingSafeEqual(expected,actual)){await client.query("UPDATE email_challenges SET attempts=attempts+1 WHERE id=$1",[challenge.id]);return false}
      await client.query("UPDATE email_challenges SET consumed_at=now() WHERE id=$1",[challenge.id]);return true;
    }).then(valid=>{if(!valid)throw new UnauthorizedException("OTP salah");return true});
  }
}
