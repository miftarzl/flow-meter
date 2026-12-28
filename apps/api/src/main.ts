import "dotenv/config";
import "reflect-metadata";
import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { Db } from "./db";
import { AdminController, AuthController, StaffGuard } from "./admin";

@Controller("api/v1")
class HealthController {
  @Get("health") health() { return { status: "ok" }; }
}

@Module({ controllers: [HealthController, AuthController, AdminController], providers: [Db, StaffGuard] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.getHttpAdapter().getInstance().disable("x-powered-by");
  if (process.env.TRUST_PROXY_HOPS) app.getHttpAdapter().getInstance().set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
  app.use(helmet());
  app.use("/api/v1/auth/login",rateLimit({windowMs:15*60*1000,limit:20,standardHeaders:"draft-8",legacyHeaders:false,message:{message:"Terlalu banyak percobaan. Coba lagi dalam 15 menit."}}));
  const allowedOrigin = process.env.WEB_ORIGIN || "http://localhost:3000";
  app.use((req: {method:string;headers:Record<string,string|undefined>},res: {setHeader:(key:string,value:string)=>void;statusCode:number;end:(body:string)=>void},next:()=>void) => {
    res.setHeader("Cache-Control","no-store");
    if (["POST","PATCH","PUT","DELETE"].includes(req.method)) {
      const origin = req.headers.origin;
      if (req.headers["x-requested-with"] !== "XMLHttpRequest" || (origin && origin !== allowedOrigin) || (req.headers["sec-fetch-site"] && !["same-origin","none"].includes(req.headers["sec-fetch-site"]))) {
        res.setHeader("Content-Type","application/json");
        res.statusCode=403;
        res.end('{"message":"Permintaan ditolak"}');
        return;
      }
    }
    next();
  });
  await app.listen(Number(process.env.PORT || 4000), process.env.API_HOST || "127.0.0.1");
}
void bootstrap();
