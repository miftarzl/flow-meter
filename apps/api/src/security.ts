import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";

export const COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-aqua_session" : "aqua_session";
export const CUSTOMER_COOKIE_NAME = process.env.NODE_ENV === "production" ? "__Host-aqua_customer" : "aqua_customer";
export const IDLE_MINUTES = 30;
export const ABSOLUTE_HOURS = 8;
export function newSessionToken() { return randomBytes(32).toString("base64url"); }
export function hashToken(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function readSession(req: Request): string | null {
  const pair = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith(`${COOKIE_NAME}=`));
  const value = pair?.slice(COOKIE_NAME.length + 1) || "";
  return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : null;
}
export function setSessionCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: ABSOLUTE_HOURS * 60 * 60 * 1000 });
}
export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/" });
}
export function readCustomerSession(req:Request):string|null{
  const pair=(req.headers.cookie||"").split(";").map(x=>x.trim()).find(x=>x.startsWith(`${CUSTOMER_COOKIE_NAME}=`));
  const value=pair?.slice(CUSTOMER_COOKIE_NAME.length+1)||"";
  return /^[A-Za-z0-9_-]{43}$/.test(value)?value:null;
}
export function setCustomerCookie(res:Response,token:string){res.cookie(CUSTOMER_COOKIE_NAME,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:8*60*60*1000})}
export function clearCustomerCookie(res:Response){res.clearCookie(CUSTOMER_COOKIE_NAME,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/"})}
