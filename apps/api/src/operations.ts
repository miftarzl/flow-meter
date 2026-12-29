import { BadRequestException, Body, Controller, ForbiddenException, Get, Inject, NotFoundException, Param, Patch, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Db } from "./db";
import { StaffGuard } from "./admin";

type StaffRequest=Request & {staff:{id:string;role:"admin"|"superadmin";area_scope:string|null}};
const alarmFilters=z.object({search:z.string().max(100).optional(),area:z.string().max(100).optional(),status:z.enum(["open","acknowledged","resolved"]).optional(),kind:z.enum(["low_battery","weak_signal","missing_reading","device_attention"]).optional(),page:z.coerce.number().int().min(0).max(1000).default(0)});
const reportFilters=z.object({period:z.enum(["daily","monthly"]).default("daily"),from:z.iso.date(),to:z.iso.date(),area:z.string().max(100).optional(),meterId:z.string().max(80).optional(),status:z.enum(["received","missing"]).optional(),page:z.coerce.number().int().min(0).max(1000).default(0)});
const noteSchema=z.object({note:z.string().trim().min(5).max(1000)});
function parse<T extends z.ZodTypeAny>(schema:T,value:unknown):z.infer<T>{const result=schema.safeParse(value);if(!result.success)throw new BadRequestException(result.error.issues.map(i=>i.message).join("; "));return result.data}
function scope(req:StaffRequest,area?:string){if(req.staff.role==="admin"&&area&&area!==req.staff.area_scope)throw new ForbiddenException("Di luar wilayah Admin");return req.staff.role==="superadmin"?area||null:req.staff.area_scope}
function csvCell(value:unknown){const s=String(value??"");const safe=/^[=+\-@\t\r]/.test(s)?"'"+s:s;return '"'+safe.replaceAll('"','""')+'"'}

@Controller("api/v1/admin")
@UseGuards(StaffGuard)
export class OperationsController {
  constructor(@Inject(Db) private readonly db:Db){}

  @Get("alarms") async alarms(@Req() req:StaffRequest){
    const x=parse(alarmFilters,req.query);const area=scope(req,x.area);
    const items=await this.db.query(`SELECT a.id,a.meter_id AS "meterId",a.area,a.kind,a.severity,a.status,a.title,a.observed_at AS "observedAt",a.created_at AS "createdAt",
      a.acknowledged_at AS "acknowledgedAt",a.resolved_at AS "resolvedAt",c.name AS customer
      FROM alarm_events a JOIN meters m ON m.id=a.meter_id LEFT JOIN customers c ON c.id=m.customer_id
      WHERE ($1::text IS NULL OR a.area=$1) AND ($2::text IS NULL OR a.status=$2) AND ($3::text IS NULL OR a.kind=$3)
      AND ($4::text IS NULL OR lower(a.meter_id||' '||a.title||' '||coalesce(c.name,'')) LIKE '%'||lower($4)||'%')
      ORDER BY CASE a.status WHEN 'open' THEN 0 WHEN 'acknowledged' THEN 1 ELSE 2 END,a.created_at DESC LIMIT 51 OFFSET $5`,[area,x.status||null,x.kind||null,x.search||null,x.page*50]);
    return {items:items.slice(0,50),hasMore:items.length>50,page:x.page};
  }
  @Get("alarms/:id") async alarm(@Req() req:StaffRequest,@Param("id") id:string){
    const [item]=await this.db.query<any>("SELECT * FROM alarm_events WHERE id=$1",[id]);if(!item)throw new NotFoundException("Alarm tidak ditemukan");scope(req,item.area);
    const actions=await this.db.query(`SELECT a.action,a.note,a.created_at AS "createdAt",s.display_name AS actor FROM alarm_actions a JOIN staff_accounts s ON s.id=a.actor_id WHERE a.alarm_id=$1 ORDER BY a.created_at`,[id]);
    return {item,actions};
  }
  @Patch("alarms/:id") async updateAlarm(@Req() req:StaffRequest,@Param("id") id:string,@Body() body:unknown){
    const x=parse(z.object({action:z.enum(["acknowledge","resolve","comment"]),...noteSchema.shape}),body);
    return this.db.transaction(async client=>{
      const {rows:[old]}=await client.query<{area:string;status:string}>("SELECT area,status FROM alarm_events WHERE id=$1 FOR UPDATE",[id]);if(!old)throw new NotFoundException("Alarm tidak ditemukan");scope(req,old.area);
      if(x.action==="acknowledge"&&old.status!=="open")throw new BadRequestException("Hanya alarm terbuka yang dapat diakui");
      if(x.action==="resolve"&&old.status!=="acknowledged")throw new BadRequestException("Akui alarm sebelum menyelesaikan");
      if(x.action==="comment"&&old.status==="resolved")throw new BadRequestException("Alarm selesai tidak dapat diubah");
      if(x.action==="acknowledge")await client.query("UPDATE alarm_events SET status='acknowledged',acknowledged_by=$2,acknowledged_at=now() WHERE id=$1",[id,req.staff.id]);
      if(x.action==="resolve")await client.query("UPDATE alarm_events SET status='resolved',resolved_by=$2,resolved_at=now() WHERE id=$1",[id,req.staff.id]);
      await client.query("INSERT INTO alarm_actions(alarm_id,actor_id,action,note) VALUES($1,$2,$3,$4)",[id,req.staff.id,x.action,x.note]);
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id,details) VALUES($1,$2,'alarm',$3,$4)",[req.staff.id,x.action,id,JSON.stringify({note:x.note})]);
      return {id,status:x.action==="acknowledge"?"acknowledged":x.action==="resolve"?"resolved":old.status};
    });
  }
  private async reportRows(req:StaffRequest,x:z.infer<typeof reportFilters>,exportAll=false){
    const start=new Date(x.from+"T00:00:00Z"),end=new Date(x.to+"T00:00:00Z");
    if(end<start)throw new BadRequestException("Tanggal akhir harus setelah tanggal awal");
    const maxDays=x.period==="daily"?31:366;
    if((end.getTime()-start.getTime())/86400000>=maxDays)throw new BadRequestException(x.period==="daily"?"Rentang harian maksimal 31 hari":"Rentang bulanan maksimal 12 bulan");
    const area=scope(req,x.area);
    const rows=await this.db.query<any>(`WITH periods AS (
      SELECT generate_series(date_trunc($1,$2::date::timestamp),date_trunc($1,$3::date::timestamp),CASE WHEN $1='day' THEN interval '1 day' ELSE interval '1 month' END)::date AS day
    ), readings AS (
      SELECT r.meter_id,date_trunc($1,r.reading_date::timestamp)::date AS day,sum(r.volume_m3) AS volume,count(r.volume_m3)::int AS received
      FROM daily_readings r WHERE r.reading_date BETWEEN $2::date AND $3::date GROUP BY r.meter_id,date_trunc($1,r.reading_date::timestamp)::date
    )
    SELECT p.day::text AS date,m.id AS "meterId",m.area,coalesce(c.name,'Belum terhubung') AS customer,
      r.volume::text AS "volumeM3",CASE WHEN coalesce(r.received,0)>0 THEN 'received' ELSE 'missing' END AS status,
      count(*) OVER()::int AS "totalRows"
    FROM periods p CROSS JOIN meters m LEFT JOIN customers c ON c.id=m.customer_id LEFT JOIN readings r ON r.meter_id=m.id AND r.day=p.day
    WHERE m.active=true AND ($4::text IS NULL OR m.area=$4) AND ($5::text IS NULL OR m.id=$5)
      AND ($6::text IS NULL OR (CASE WHEN coalesce(r.received,0)>0 THEN 'received' ELSE 'missing' END)=$6)
    ORDER BY p.day DESC,m.id LIMIT $7 OFFSET $8`,[x.period==="daily"?"day":"month",x.from,x.to,area,x.meterId||null,x.status||null,exportAll?10001:51,exportAll?0:x.page*50]);
    return rows;
  }
  @Get("reports") async reports(@Req() req:StaffRequest){
    const x=parse(reportFilters,req.query);const rows=await this.reportRows(req,x);
    return {items:rows.slice(0,50).map(({totalRows,...row})=>row),total:rows[0]?.totalRows||0,hasMore:rows.length>50,page:x.page,period:x.period};
  }
  @Get("reports/export") async exportReport(@Req() req:StaffRequest,@Res() res:Response){
    const x=parse(reportFilters,req.query);const rows=await this.reportRows(req,x,true);
    if(rows.length>10000)throw new BadRequestException("Ekspor melebihi 10.000 baris; persempit filter");
    const lines=["Tanggal,ID meter,Wilayah,Pelanggan,Volume (m3),Status",...rows.map(r=>[r.date,r.meterId,r.area,r.customer,r.volumeM3,r.status].map(csvCell).join(","))];
    res.setHeader("Content-Type","text/csv; charset=utf-8");
    res.setHeader("Content-Disposition",`attachment; filename="laporan-${x.period}-${x.from}-${x.to}.csv"`);
    res.send("\ufeff"+lines.join("\r\n"));
  }
}
