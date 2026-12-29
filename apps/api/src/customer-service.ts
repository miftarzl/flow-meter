import { BadRequestException, Body, Controller, ForbiddenException, Get, Inject, NotFoundException, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import type { Request } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { Db } from "./db";
import { StaffGuard } from "./admin";

type ReqStaff=Request&{staff:{id:string;role:"admin"|"superadmin"|"cs";area_scope:string|null}};
const category=z.enum(["reading","device","billing","payment","other"]);
const status=z.enum(["new","in_progress","waiting_customer","waiting_field","resolved","closed"]);
function parse<T extends z.ZodTypeAny>(schema:T,value:unknown):z.infer<T>{const p=schema.safeParse(value);if(!p.success)throw new BadRequestException(p.error.issues.map(i=>i.message).join("; "));return p.data}
function scoped(req:ReqStaff,wanted?:string){if(req.staff.role==="superadmin")return wanted||null;if(!req.staff.area_scope||wanted&&wanted!==req.staff.area_scope)throw new ForbiddenException("Di luar wilayah penugasan");return req.staff.area_scope}
const view=`SELECT t.*,c.name AS customer,c.customer_no AS "customerNo",s.display_name AS "assigneeName" FROM service_tickets t JOIN customers c ON c.id=t.customer_id LEFT JOIN staff_accounts s ON s.id=t.assigned_to`;

@Controller("api/v1/cs")
@UseGuards(StaffGuard)
export class CustomerServiceController {
  constructor(@Inject(Db) private readonly db:Db){}
  @Get("performance") async performance(@Req() req:ReqStaff){
    const x=parse(z.object({days:z.coerce.number().int().refine(n=>[7,30,90].includes(n)).default(30),area:z.string().max(100).optional()}),req.query);
    const area=scoped(req,x.area);
    const rows=await this.db.query<any>(`SELECT s.id,s.display_name AS name,s.area_scope AS area,s.active,
      (SELECT count(*)::int FROM service_tickets t WHERE t.assigned_to=s.id AND t.status NOT IN ('resolved','closed')) AS "assignedActive",
      (SELECT count(*)::int FROM service_tickets t WHERE t.first_responded_by=s.id AND t.first_responded_at>=now()-($2::int*interval '1 day')) AS "responded",
      (SELECT count(*)::int FROM service_tickets t WHERE t.first_responded_by=s.id AND t.first_responded_at<=t.response_due_at AND t.first_responded_at>=now()-($2::int*interval '1 day')) AS "responseOnTime",
      (SELECT round(avg(extract(epoch FROM (t.first_responded_at-t.created_at))/3600)::numeric,1)::text FROM service_tickets t WHERE t.first_responded_by=s.id AND t.first_responded_at>=now()-($2::int*interval '1 day')) AS "avgResponseHours",
      (SELECT count(*)::int FROM service_tickets t WHERE t.resolved_by=s.id AND t.resolved_at>=now()-($2::int*interval '1 day')) AS "resolved",
      (SELECT count(*)::int FROM service_tickets t WHERE t.resolved_by=s.id AND t.resolved_at<=t.due_at AND t.resolved_at>=now()-($2::int*interval '1 day')) AS "resolvedOnTime",
      (SELECT round(avg(extract(epoch FROM (t.resolved_at-t.created_at))/3600)::numeric,1)::text FROM service_tickets t WHERE t.resolved_by=s.id AND t.resolved_at>=now()-($2::int*interval '1 day')) AS "avgResolutionHours"
      FROM staff_accounts s WHERE s.role='cs' AND ($1::text IS NULL OR s.area_scope=$1) AND ($3::text IS NULL OR s.id=$3) ORDER BY s.area_scope,s.display_name`,[area,x.days,req.staff.role==='cs'?req.staff.id:null]);
    return {days:x.days,items:rows};
  }
  @Get("staff") async staff(@Req() req:ReqStaff){return {items:await this.db.query(`SELECT id,display_name AS name,role,area_scope AS area FROM staff_accounts WHERE active=true AND role IN ('cs','admin') AND ($1::text IS NULL OR area_scope=$1) ORDER BY display_name`,[scoped(req)])}}
  @Get("customers") async customers(@Req() req:ReqStaff){return {items:await this.db.query(`SELECT id,name,customer_no AS "customerNo",area FROM customers WHERE account_status<>'inactive' AND ($1::text IS NULL OR area=$1) ORDER BY name LIMIT 1000`,[scoped(req)])}}
  @Get("tickets") async list(@Req() req:ReqStaff){
    const x=parse(z.object({search:z.string().max(100).optional(),area:z.string().max(100).optional(),status:status.optional(),category:category.optional(),assignedTo:z.string().max(100).optional(),overdue:z.enum(["true","false"]).optional(),page:z.coerce.number().int().min(0).max(1000).default(0)}),req.query);
    const area=scoped(req,x.area);
    const items=await this.db.query<any>(`${view} WHERE ($1::text IS NULL OR t.area=$1) AND ($2::text IS NULL OR t.status=$2) AND ($3::text IS NULL OR t.category=$3) AND ($4::text IS NULL OR t.assigned_to=$4) AND ($5::text IS NULL OR lower(t.id||' '||t.subject||' '||c.name||' '||c.customer_no||' '||coalesce(t.meter_id,'')) LIKE '%'||lower($5)||'%') AND ($6::boolean IS NULL OR (t.due_at<now() AND t.status NOT IN ('resolved','closed'))=$6) ORDER BY CASE WHEN t.due_at<now() AND t.status NOT IN ('resolved','closed') THEN 0 ELSE 1 END,t.created_at DESC LIMIT 51 OFFSET $7`,[area,x.status||null,x.category||null,x.assignedTo||null,x.search||null,x.overdue===undefined?null:x.overdue==="true",x.page*50]);
    const [stats]=await this.db.query<any>(`SELECT count(*) FILTER(WHERE status='new')::int AS new,count(*) FILTER(WHERE due_at<now() AND status NOT IN ('resolved','closed'))::int AS overdue,count(*) FILTER(WHERE status NOT IN ('resolved','closed'))::int AS active,count(*) FILTER(WHERE status='resolved' AND resolved_at<=due_at)::int AS "resolvedOnTime" FROM service_tickets WHERE ($1::text IS NULL OR area=$1)`,[area]);
    return {items:items.slice(0,50),hasMore:items.length>50,page:x.page,stats};
  }
  private async ticket(req:ReqStaff,id:string){const [row]=await this.db.query<any>(`${view} WHERE t.id=$1`,[id]);if(!row)throw new NotFoundException("Tiket tidak ditemukan");scoped(req,row.area);return row}
  @Get("tickets/:id") async detail(@Req() req:ReqStaff,@Param("id") id:string){const item=await this.ticket(req,id);const events=await this.db.query(`SELECT e.id,e.event_type AS type,e.visibility,e.body,e.status_from AS "statusFrom",e.status_to AS "statusTo",e.created_at AS "createdAt",s.display_name AS actor FROM service_ticket_events e LEFT JOIN staff_accounts s ON s.id=e.actor_id WHERE e.ticket_id=$1 ORDER BY e.id`,[id]);return {item,events}}
  @Post("tickets") async create(@Req() req:ReqStaff,@Body() body:unknown){
    const x=parse(z.object({customerId:z.string().min(1),category,subject:z.string().trim().min(5).max(160),description:z.string().trim().min(10).max(4000),priority:z.enum(["normal","high"]).default("normal")}),body);
    const [customer]=await this.db.query<{area:string;meter_id:string|null}>("SELECT c.area,(SELECT m.id FROM meters m WHERE m.customer_id=c.id AND m.active=true LIMIT 1) AS meter_id FROM customers c WHERE c.id=$1 AND c.account_status<>'inactive'",[x.customerId]);if(!customer)throw new BadRequestException("Pelanggan tidak tersedia");scoped(req,customer.area);
    const id=`CS-${new Date().getFullYear()}-${randomUUID().slice(0,8).toUpperCase()}`;
    await this.db.transaction(async client=>{await client.query("INSERT INTO service_tickets(id,customer_id,meter_id,area,category,subject,description,priority,response_due_at,due_at,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,now()+interval '4 hours',now()+($9::int * interval '1 hour'),$10)",[id,x.customerId,customer.meter_id,customer.area,x.category,x.subject,x.description,x.priority,x.priority==="high"?24:48,req.staff.id]);await client.query("INSERT INTO service_ticket_events(ticket_id,actor_id,event_type,body) VALUES($1,$2,'created',$3)",[id,req.staff.id,"Tiket dibuat oleh petugas layanan"]);await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,'create','service_ticket',$2)",[req.staff.id,id])});return {id};
  }
  @Patch("tickets/:id") async update(@Req() req:ReqStaff,@Param("id") id:string,@Body() body:unknown){
    const x=parse(z.discriminatedUnion("action",[z.object({action:z.literal("assign"),assigneeId:z.string().min(1)}),z.object({action:z.literal("status"),status,note:z.string().trim().min(5).max(1000)}),z.object({action:z.literal("note"),note:z.string().trim().min(5).max(2000),visibility:z.enum(["internal","customer"])})]),body);
    return this.db.transaction(async client=>{
      const {rows:[old]}=await client.query<{area:string;status:string;assigned_to:string|null}>("SELECT area,status,assigned_to FROM service_tickets WHERE id=$1 FOR UPDATE",[id]);if(!old)throw new NotFoundException("Tiket tidak ditemukan");scoped(req,old.area);
      if(x.action!=="assign"&&!old.assigned_to)throw new BadRequestException("Tugaskan tiket kepada CS sebelum ditangani");
      if(x.action==="assign"){
        const {rows:[assignee]}=await client.query<{area_scope:string;display_name:string}>("SELECT area_scope,display_name FROM staff_accounts WHERE id=$1 AND active=true AND role IN ('cs','admin')",[x.assigneeId]);if(!assignee||assignee.area_scope!==old.area)throw new BadRequestException("Petugas tidak aktif atau di luar wilayah tiket");
        await client.query("UPDATE service_tickets SET assigned_to=$2,assigned_at=now(),updated_at=now() WHERE id=$1",[id,x.assigneeId]);await client.query("INSERT INTO service_ticket_events(ticket_id,actor_id,event_type,body) VALUES($1,$2,'assigned',$3)",[id,req.staff.id,`Ditugaskan kepada ${assignee.display_name}`]);
      }else if(x.action==="status"){
        const next:Record<string,string[]>={new:["in_progress"],in_progress:["waiting_customer","waiting_field","resolved"],waiting_customer:["in_progress","resolved"],waiting_field:["in_progress","resolved"],resolved:["in_progress","closed"],closed:[]};
        if(!next[old.status]?.includes(x.status))throw new BadRequestException("Perubahan status tidak sesuai alur tiket");
        await client.query("UPDATE service_tickets SET status=$2,updated_at=now(),resolved_at=CASE WHEN $2='resolved' THEN now() WHEN $2='in_progress' THEN NULL ELSE resolved_at END,resolved_by=CASE WHEN $2='resolved' THEN $3 WHEN $2='in_progress' THEN NULL ELSE resolved_by END WHERE id=$1",[id,x.status,req.staff.id]);await client.query("INSERT INTO service_ticket_events(ticket_id,actor_id,event_type,body,status_from,status_to) VALUES($1,$2,'status',$3,$4,$5)",[id,req.staff.id,x.note,old.status,x.status]);
      }else{
        if(old.status==="closed")throw new BadRequestException("Tiket tertutup tidak dapat diubah");
        await client.query("INSERT INTO service_ticket_events(ticket_id,actor_id,event_type,visibility,body) VALUES($1,$2,'note',$3,$4)",[id,req.staff.id,x.visibility,x.note]);
        if(x.visibility==="customer")await client.query("UPDATE service_tickets SET first_responded_at=coalesce(first_responded_at,now()),first_responded_by=coalesce(first_responded_by,$2),updated_at=now() WHERE id=$1",[id,req.staff.id]);
      }
      await client.query("INSERT INTO audit_log(actor_id,action,entity_type,entity_id) VALUES($1,$2,'service_ticket',$3)",[req.staff.id,x.action,id]);return {ok:true};
    });
  }
}
