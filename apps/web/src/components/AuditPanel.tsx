"use client";
import { useCallback, useEffect, useState } from "react";

type Staff = { id:string; name:string; email:string };
type Event = { id:string; actor_name:string|null; actor_email:string|null; actor_area:string|null; action:string; entity_type:string; entity_id:string; risk_level:"normal"|"review"; review_status:"open"|"resolved"; review_note:string|null; created_at:string };
type Filters = { search:string; staffId:string; area:string; risk:string; status:string; dateFrom:string; dateTo:string };
const empty:Filters={search:"",staffId:"",area:"",risk:"",status:"",dateFrom:"",dateTo:""};
const initial:Filters={...empty,risk:"review",status:"open"};

export default function AuditPanel({staff}:{staff:Staff[]}) {
  const [draft,setDraft]=useState<Filters>(initial);
  const [filters,setFilters]=useState<Filters>(initial);
  const [page,setPage]=useState(0);
  const [items,setItems]=useState<Event[]>([]);
  const [openReviews,setOpenReviews]=useState(0);
  const [hasMore,setHasMore]=useState(false);
  const [notes,setNotes]=useState<Record<string,string>>({});
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const load=useCallback(async()=>{
    try {const r=await fetch("/api/v1/admin/audit/search",{method:"POST",credentials:"same-origin",cache:"no-store",headers:{"Content-Type":"application/json","X-Requested-With":"XMLHttpRequest"},body:JSON.stringify({...Object.fromEntries(Object.entries(filters).filter(([,v])=>v)),page})});const v=await r.json();if(!r.ok)throw new Error(v.message||"Audit tidak tersedia");setItems(v.items);setOpenReviews(v.openReviews);setHasMore(v.hasMore);setError("");}
    catch(e){setError((e as Error).message)}
  },[filters,page]);
  useEffect(()=>{void load()},[load]);
  const change=(key:keyof Filters,value:string)=>setDraft(v=>({...v,[key]:value}));
  const review=async(id:string)=>{
    setBusy(true);setError("");
    try {const r=await fetch(`/api/v1/admin/audit/${encodeURIComponent(id)}/review`,{method:"PATCH",credentials:"same-origin",headers:{"Content-Type":"application/json","X-Requested-With":"XMLHttpRequest"},body:JSON.stringify({note:notes[id]||""})});const v=await r.json();if(!r.ok)throw new Error(v.message||"Gagal menyimpan tinjauan");setNotes(old=>({...old,[id]:""}));await load()}
    catch(e){setError((e as Error).message)}finally{setBusy(false)}
  };
  return <section className="audit-panel">
    <div className="manage-head"><div><h2>Audit aktivitas staf</h2><p>Akses yang ditolak ditandai untuk ditinjau Superadmin.</p></div><span className="audit-count">{openReviews} perlu ditinjau</span></div>
    <form className="audit-filters" onSubmit={e=>{e.preventDefault();setPage(0);setFilters({...draft})}}>
      <label>Cari aktivitas<input value={draft.search} onChange={e=>change("search",e.target.value)} placeholder="Nama, email, tindakan, atau objek"/></label>
      <label>Admin<select value={draft.staffId} onChange={e=>change("staffId",e.target.value)}><option value="">Semua staf</option>{staff.map(s=><option key={s.id} value={s.id}>{s.name} · {s.email}</option>)}</select></label>
      <label>Wilayah<select value={draft.area} onChange={e=>change("area",e.target.value)}><option value="">Semua wilayah</option>{["Jakarta Pusat","Jakarta Selatan","Jakarta Timur","Jakarta Barat","Jakarta Utara"].map(a=><option key={a}>{a}</option>)}</select></label>
      <label>Penanda<select value={draft.risk} onChange={e=>change("risk",e.target.value)}><option value="">Semua</option><option value="normal">Normal</option><option value="review">Perlu tinjau</option></select></label>
      <label>Status tinjauan<select value={draft.status} onChange={e=>change("status",e.target.value)}><option value="">Semua</option><option value="open">Terbuka</option><option value="resolved">Selesai</option></select></label>
      <label>Dari tanggal<input type="date" value={draft.dateFrom} onChange={e=>change("dateFrom",e.target.value)}/></label>
      <label>Sampai tanggal<input type="date" value={draft.dateTo} onChange={e=>change("dateTo",e.target.value)}/></label>
      <button className="primary-button">Terapkan filter</button><button type="button" className="secondary-button" onClick={()=>{setDraft(empty);setFilters(empty);setPage(0)}}>Reset</button>
    </form>
    {error&&<p className="manage-alert error" role="alert">{error}</p>}
    <div className="table-wrap manage-table"><table><thead><tr><th>Waktu</th><th>Staf / wilayah</th><th>Aktivitas</th><th>Objek</th><th>Penanda</th><th>Status / tindakan</th></tr></thead><tbody>{items.map(item=><tr key={item.id}><td>{new Date(item.created_at).toLocaleString("id-ID",{timeZone:"Asia/Jakarta"})}</td><td><b>{item.actor_name||"Sistem"}</b><small>{item.actor_email||"—"} · {item.actor_area||"Semua wilayah"}</small></td><td>{item.action.replaceAll("_"," ")}</td><td>{item.entity_type}<small>{item.entity_id}</small></td><td><span className={`status ${item.risk_level==="review"?"attention":"normal"}`}>{item.risk_level==="review"?"Perlu tinjau":"Normal"}</span></td><td>{item.risk_level==="review"&&item.review_status==="open"?<div className="audit-review"><input aria-label={`Catatan untuk ${item.id}`} placeholder="Catatan tinjauan" value={notes[item.id]||""} onChange={e=>setNotes(v=>({...v,[item.id]:e.target.value}))}/><button disabled={busy||!notes[item.id]||notes[item.id].length<5} className="mini-button" onClick={()=>void review(item.id)}>Tandai selesai</button></div>:item.review_status==="resolved"?<>Selesai<small>{item.review_note}</small></>:"—"}</td></tr>)}</tbody></table>{items.length===0&&<p className="audit-empty">Tidak ada aktivitas untuk filter ini.</p>}</div>
    <div className="audit-pages"><button disabled={page===0} className="secondary-button" onClick={()=>setPage(p=>p-1)}>Sebelumnya</button><span>Halaman {page+1}</span><button disabled={!hasMore} className="secondary-button" onClick={()=>setPage(p=>p+1)}>Berikutnya</button></div>
  </section>;
}
