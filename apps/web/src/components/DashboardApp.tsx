"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Activity, AlertTriangle, ArrowRight, Battery, Cable, CheckCircle2, ChevronDown, Clock3, Droplets, Gauge, LayoutDashboard, LogOut, Menu, Radio, Search, Signal, Thermometer, WifiOff, X } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Meter = { id: string; customer: string; customerNo: string; area: string; gateway: string; usageM3: number; battery: number; temperatureC: number | null; rssiDbm: number | null; snrDb: number | null; lastSeen: string; state: string };
type Day = { day: string; volume: number; received: number; temperature: number; rssi: number };
type Dashboard = { mode: string; asOf: string; kpis: { activeMeters: number; collectionRate: number; openAlarms: number; lowBattery: number; dailyVolumeM3: number; averageTemperatureC: number; medianRssiDbm: number }; usage: Day[]; meters: Meter[]; batteryBands: { name: string; value: number }[]; alarmBands: { name: string; value: number }[]; areaReadings: { area: string; rate: number }[] };
type Integration = { mode: string; connected: boolean; apiContractAvailable: boolean; vendor: string; supportedModes: string[]; lastSync: string | null };
type Gateway = { eui: string; name: string; area: string; protocol: string; meters: number; lastSeen: string | null; status: string; medianRssiDbm: number | null };

const nav = [
  { href: "/", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/meters", label: "Meter & gateway", icon: Gauge },
  { href: "/gateways", label: "Gateway", icon: Radio },
  { href: "/alarms", label: "Alarm", icon: AlertTriangle },
  { href: "/integrations/comcore", label: "Koneksi Comcore", icon: Cable },
];
const colors = ["#047f8c", "#6fb3ba", "#e3a965"];
const fmt = new Intl.NumberFormat("id-ID");
const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
function lastSeen(value: string) { return `${dateFmt.format(new Date(value))} WIB`; }
function statusLabel(m: Meter) { return m.state === "attention" ? "Perlu tindakan" : m.state === "warning" ? "Pantau" : "Normal"; }
function num(v: number, digits = 1) { return v.toLocaleString("id-ID", { minimumFractionDigits: digits, maximumFractionDigits: digits }); }

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) { return <section className={`card ${className}`}>{children}</section>; }
function ChartTitle({ title, meta }: { title: string; meta: string }) { return <div className="chart-title"><h3>{title}</h3><span>{meta}</span></div>; }
function Metric({ icon: Icon, label, value, sub, tone = "teal" }: { icon: React.ElementType; label: string; value: string; sub: string; tone?: string }) {
  return <Card className="metric"><div className={`metric-icon ${tone}`}><Icon size={19} strokeWidth={1.8}/></div><div><p>{label}</p><strong>{value}</strong><small>{sub}</small></div></Card>;
}

export default function DashboardApp() {
  const path = usePathname();
  const router = useRouter();
  const [sessionReady, setSessionReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [data, setData] = useState<Dashboard | null>(null);
  const [gateways, setGateways] = useState<Gateway[]>([]);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("Semua wilayah");
  const [integration, setIntegration] = useState<Integration | null>(null);
  const [checked, setChecked] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [draft, setDraft] = useState({ mode: "Comcore Cloud API", gatewayEui: "", meterEui: "", area: "Jakarta Pusat", collectionTime: "06:00" });
  const load = async () => {
    try {
      setError("");
      const res = await fetch("/api/v1/dashboard", { cache: "no-store" });
      if (!res.ok) throw new Error("API belum dapat diakses");
      setData(await res.json());
    } catch { setError("Dashboard belum dapat mengambil data dari API. Pastikan server API berjalan."); }
  };
  useEffect(() => { setSignedIn(sessionStorage.getItem("aqua-flow-demo-session") === "active"); setSessionReady(true); }, []);
  useEffect(() => { if (signedIn) void load(); }, [signedIn]);
  useEffect(() => { if (signedIn && path === "/gateways") void fetch("/api/v1/gateways").then(r => r.json()).then(v => setGateways(v.items || [])).catch(() => setGateways([])); }, [signedIn, path]);
  useEffect(() => { if (path === "/integrations/comcore") void fetch("/api/v1/integrations/comcore").then(r => r.json()).then(setIntegration).catch(() => setIntegration(null)); }, [path]);
  useEffect(() => { try { const saved = localStorage.getItem("aqua-flow-comcore-draft"); if (saved) setDraft(JSON.parse(saved)); } catch { /* ignore invalid local draft */ } }, []);
  const areas = useMemo(() => ["Semua wilayah", ...new Set((data?.meters || []).map(m => m.area))], [data]);
  const filtered = useMemo(() => (data?.meters || []).filter(m => (area === "Semua wilayah" || m.area === area) && `${m.id} ${m.customer} ${m.customerNo}`.toLowerCase().includes(search.toLowerCase())), [data, area, search]);
  const selected = path.startsWith("/meters/") ? data?.meters.find(m => m.id === decodeURIComponent(path.split("/")[2])) : undefined;
  const title = path === "/" ? "Ringkasan operasional" : path === "/meters" ? "Meter & gateway" : path === "/gateways" ? "Gateway" : path.startsWith("/meters/") ? `Meter ${selected?.id || ""}` : path === "/alarms" ? "Alarm perangkat" : "Koneksi Comcore";
  const subtitle = path === "/" ? "Kondisi jaringan dan pembacaan meter harian" : path === "/meters" ? "Pantau telemetri dan pembacaan terakhir per perangkat" : path === "/gateways" ? "Lihat jalur komunikasi dan meter yang terhubung" : path === "/alarms" ? "Prioritas penanganan dari pembacaan terakhir" : path.startsWith("/meters/") ? "Detail pembacaan dan kualitas sinyal" : "Konfigurasi sumber data meter dan gateway";
  const enterDemo = () => { sessionStorage.setItem("aqua-flow-demo-session", "active"); setSignedIn(true); router.replace("/"); };
  const logout = () => { sessionStorage.removeItem("aqua-flow-demo-session"); setSignedIn(false); setData(null); setMenuOpen(false); router.replace("/login"); };
  if (!sessionReady) return <div className="boot-screen">Memuat AQUA / FLOW…</div>;
  if (!signedIn || path === "/login") return <DemoLogin onEnter={enterDemo} signedIn={signedIn} onBack={() => router.replace("/")}/>;
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
      <div className="brand"><span className="brand-mark"><Droplets size={19}/></span><div><b>AQUA / FLOW</b><small>Operations console</small></div><button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Tutup menu"><X size={20}/></button></div>
      <div className="nav-label">MENU UTAMA</div>
      <nav>{nav.map(item => <Link onClick={() => setMenuOpen(false)} key={item.href} href={item.href} className={`nav-item ${(item.href === "/" ? path === "/" : path.startsWith(item.href)) ? "active" : ""}`}><item.icon size={18} strokeWidth={1.8}/>{item.label}</Link>)}</nav>
      <div className="sidebar-bottom"><button className="sidebar-logout" onClick={logout}><LogOut size={17}/> Keluar</button><div className="sidebar-info"><span className="live-dot"/>Lingkungan demo</div><small>Pembacaan diperbarui 1× sehari<br/>Asia/Jakarta (WIB)</small></div>
    </aside>
    {menuOpen && <button className="scrim" aria-label="Tutup menu" onClick={() => setMenuOpen(false)}/>}
    <main className="main">
      <header className="topbar"><button className="menu-button" onClick={() => setMenuOpen(true)} aria-label="Buka menu"><Menu size={22}/></button><div className="breadcrumb">Operasional <span>/</span> {title}</div><div className="topbar-right"><span className="demo-badge">DATA DEMO</span><span className="user-avatar">SA</span><button className="logout-button" onClick={logout}><LogOut size={15}/> Keluar</button></div></header>
      <div className="content"><div className="page-heading"><div><div className="eyebrow">DASHBOARD ADMIN</div><h1>{title}</h1><p>{subtitle}</p></div><div className="update-stamp"><Clock3 size={16}/>{data ? `Data terakhir ${lastSeen(data.asOf)}` : "Menunggu data"}</div></div>
        {error ? <Card className="error-card"><WifiOff size={28}/><h2>Data belum tersedia</h2><p>{error}</p><button className="primary-button" onClick={load}>Coba lagi</button></Card> : !data ? <Card className="loading">Memuat dashboard…</Card> : path === "/" ? <Overview data={data}/> : path === "/meters" ? <Meters data={filtered} areas={areas} search={search} setSearch={setSearch} area={area} setArea={setArea}/> : path === "/gateways" ? <Gateways items={gateways}/> : path.startsWith("/meters/") ? <MeterDetail meter={selected}/> : path === "/alarms" ? <Alarms data={data}/> : path === "/integrations/comcore" ? <IntegrationPage integration={integration} draft={draft} setDraft={setDraft} checked={checked} setChecked={setChecked} draftSaved={draftSaved} setDraftSaved={setDraftSaved}/> : <Card>Halaman tidak ditemukan.</Card>}
      </div>
    </main>
  </div>;
}

function DemoLogin({ onEnter, signedIn, onBack }: { onEnter: () => void; signedIn: boolean; onBack: () => void }) {
  return <main className="login-screen"><section className="login-panel"><div className="login-brand"><span className="brand-mark"><Droplets size={20}/></span><b>AQUA / FLOW</b></div><div className="login-copy"><span className="eyebrow">OPERATIONS CONSOLE</span><h1>Pantau jaringan air dengan jelas.</h1><p>Ringkasan meter, gateway, alarm, suhu, dan kualitas sinyal dalam satu tempat.</p></div><div className="login-bottom">Dashboard Admin · Versi pengembangan</div></section><section className="login-main"><div className="login-card"><span className="demo-badge">AKSES DEMO</span><h2>{signedIn ? "Sesi demo aktif" : "Masuk ke dashboard"}</h2><p>Masuk untuk meninjau rancangan dashboard. Belum ada autentikasi akun atau perlindungan API pada versi ini.</p><button className="primary-button login-action" onClick={signedIn ? onBack : onEnter}>{signedIn ? "Kembali ke dashboard" : "Masuk ke demo"}<ArrowRight size={16}/></button><div className="login-note"><Clock3 size={15}/> Data contoh diperbarui harian, bukan real-time.</div></div></section></main>;
}

function Gateways({ items }: { items: Gateway[] }) {
  return <><div className="gateway-intro"><Radio size={20}/><div><b>Inventaris gateway</b><p>Status berikut berasal dari data demo. Status jaringan sesungguhnya baru tersedia setelah integrasi Comcore aktif.</p></div><Link className="secondary-button" href="/integrations/comcore">Atur koneksi</Link></div><div className="gateway-grid">{items.map(g => <Card key={g.eui} className="gateway-card"><div className="gateway-card-top"><span className="gateway-symbol"><Radio size={18}/></span><span className={`status ${g.status === "online" ? "normal" : "attention"}`}>{g.status === "online" ? "Aktif" : "Tidak aktif"}</span></div><h2>{g.name}</h2><p>{g.area} · {g.protocol}</p><dl><div><dt>Gateway EUI</dt><dd>{g.eui}</dd></div><div><dt>Meter terhubung</dt><dd>{g.meters}</dd></div><div><dt>Median RSSI</dt><dd>{g.medianRssiDbm === null ? "Tidak tersedia" : `${g.medianRssiDbm} dBm`}</dd></div><div><dt>Komunikasi terakhir</dt><dd>{g.lastSeen ? lastSeen(g.lastSeen) : "Belum tersedia"}</dd></div></dl></Card>)}</div><p className="data-note">RSSI pada halaman ini adalah ringkasan uplink meter yang diterima gateway, bukan kualitas koneksi internet gateway.</p></>;
}

function Overview({ data }: { data: Dashboard }) {
  const k = data.kpis;
  return <>
    <div className="metrics-grid">
      <Metric icon={Gauge} label="Meter aktif" value={fmt.format(k.activeMeters)} sub="Dalam jaringan"/>
      <Metric icon={Activity} label="Pembacaan diterima" value={`${num(k.collectionRate)}%`} sub="Siklus harian terakhir"/>
      <Metric icon={Droplets} label="Volume harian" value={`${fmt.format(k.dailyVolumeM3)} m³`} sub="Total seluruh area"/>
      <Metric icon={AlertTriangle} label="Alarm terbuka" value={fmt.format(k.openAlarms)} sub={`${k.lowBattery} baterai rendah`} tone="amber"/>
    </div>
    <div className="chart-grid two-one">
      <Card><ChartTitle title="Pemakaian air harian" meta="m³ • 7 hari terakhir"/><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data.usage} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}><defs><linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#098491" stopOpacity={0.22}/><stop offset="100%" stopColor="#098491" stopOpacity={0.01}/></linearGradient></defs><CartesianGrid vertical={false} stroke="#edf1f1"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip formatter={(v) => `${fmt.format(Number(v))} m³`}/><Area type="monotone" dataKey="volume" stroke="#047f8c" strokeWidth={2.5} fill="url(#water)"/></AreaChart></ResponsiveContainer></div></Card>
      <Card><ChartTitle title="Tingkat pembacaan" meta="per wilayah • hari ini"/><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.areaReadings} layout="vertical" margin={{ top: 4, right: 14, left: -20, bottom: 0 }}><CartesianGrid horizontal={false} stroke="#edf1f1"/><XAxis type="number" domain={[0, 100]} hide/><YAxis dataKey="area" type="category" axisLine={false} tickLine={false} width={73}/><Tooltip formatter={(v) => `${num(Number(v))}%`}/><Bar dataKey="rate" fill="#078594" radius={[0, 4, 4, 0]} barSize={15}/></BarChart></ResponsiveContainer></div></Card>
    </div>
    <div className="chart-grid three">
      <Card><ChartTitle title="Suhu air" meta="°C • dari meter yang melaporkan"/><div className="chart compact"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.usage} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1f1"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis domain={[27, 31]} axisLine={false} tickLine={false}/><Tooltip formatter={(v) => `${num(Number(v))} °C`}/><Line type="monotone" dataKey="temperature" stroke="#c47a37" strokeWidth={2.5} dot={{ r: 2.5 }}/></LineChart></ResponsiveContainer></div><div className="chart-foot"><Thermometer size={16}/> Rata-rata {num(k.averageTemperatureC)} °C</div></Card>
      <Card><ChartTitle title="Kekuatan sinyal RSSI" meta="dBm • dari gateway / LNS"/><div className="chart compact"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.usage} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1f1"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis domain={[-115, -85]} axisLine={false} tickLine={false}/><Tooltip formatter={(v) => `${v} dBm`}/><Line type="monotone" dataKey="rssi" stroke="#5a799d" strokeWidth={2.5} dot={{ r: 2.5 }}/></LineChart></ResponsiveContainer></div><div className="chart-foot"><Signal size={16}/> Median {k.medianRssiDbm} dBm</div></Card>
      <Card><ChartTitle title="Kondisi baterai" meta="jumlah meter"/><div className="chart compact donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.batteryBands} dataKey="value" innerRadius={57} outerRadius={82} paddingAngle={3}>{data.batteryBands.map((_, i) => <Cell key={i} fill={colors[i]}/>)}</Pie><Tooltip formatter={(v) => `${fmt.format(Number(v))} meter`}/></PieChart></ResponsiveContainer></div><div className="legend">{data.batteryBands.map((item, i) => <span key={item.name}><i style={{ background: colors[i] }}/>{item.name}: {fmt.format(item.value)}</span>)}</div></Card>
    </div>
    <div className="chart-grid two-one">
      <Card><ChartTitle title="Prioritas penanganan" meta="berdasarkan pembacaan terakhir"/><div className="table-wrap"><table><thead><tr><th>Meter / pelanggan</th><th>Kondisi</th><th>Baterai</th><th>Sinyal</th><th>Terakhir diterima</th><th></th></tr></thead><tbody>{data.meters.filter(m => m.state !== "normal").map(m => <tr key={m.id}><td><Link className="table-primary" href={`/meters/${m.id}`}>{m.id}</Link><small>{m.customer}</small></td><td><span className={`status ${m.state}`}>{statusLabel(m)}</span></td><td>{m.battery}%</td><td>{m.rssiDbm === null ? "Tidak tersedia" : `${m.rssiDbm} dBm`}</td><td>{lastSeen(m.lastSeen)}</td><td><Link className="text-link" href={`/meters/${m.id}`}>Lihat <ArrowRight size={14}/></Link></td></tr>)}</tbody></table></div></Card>
      <Card><ChartTitle title="Komposisi alarm" meta="alarm terbuka"/><div className="alarm-composition">{data.alarmBands.map((item, i) => <div key={item.name}><div><span>{item.name}</span><b>{item.value}</b></div><div className="track"><i style={{ width: `${item.value / data.kpis.openAlarms * 100}%`, background: colors[i] }}/></div></div>)}</div><Link className="text-link more-link" href="/alarms">Lihat semua alarm <ArrowRight size={16}/></Link></Card>
    </div>
    <p className="data-note">Data pada tampilan ini adalah simulasi. Suhu dan RSSI hanya tampil untuk perangkat yang mengirimkan variabel tersebut; keduanya tidak diperbarui per menit.</p>
  </>;
}

function Meters({ data, areas, search, setSearch, area, setArea }: { data: Meter[]; areas: string[]; search: string; setSearch: (v: string) => void; area: string; setArea: (v: string) => void }) {
  return <><Card className="filter-card"><label className="searchbox"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari ID meter, pelanggan, nomor pelanggan"/></label><label className="selectbox"><span>Wilayah</span><select value={area} onChange={e => setArea(e.target.value)}>{areas.map(a => <option key={a}>{a}</option>)}</select><ChevronDown size={16}/></label><span className="results">{data.length} meter ditemukan</span></Card><Card><div className="section-heading"><h2>Daftar meter</h2><span>Pembacaan harian</span></div><div className="table-wrap"><table><thead><tr><th>Meter</th><th>Pelanggan</th><th>Gateway</th><th>Pemakaian</th><th>Suhu</th><th>RSSI</th><th>Baterai</th><th>Terakhir diterima</th><th>Status</th></tr></thead><tbody>{data.map(m => <tr key={m.id}><td><Link className="table-primary" href={`/meters/${m.id}`}>{m.id}</Link></td><td>{m.customer}<small>{m.area}</small></td><td>{m.gateway}</td><td>{num(m.usageM3, 2)} m³</td><td>{m.temperatureC === null ? "—" : `${num(m.temperatureC)} °C`}</td><td>{m.rssiDbm === null ? "—" : `${m.rssiDbm} dBm`}</td><td>{m.battery}%</td><td>{lastSeen(m.lastSeen)}</td><td><span className={`status ${m.state}`}>{statusLabel(m)}</span></td></tr>)}</tbody></table></div>{data.length === 0 && <div className="empty">Tidak ada meter yang cocok dengan pencarian.</div>}</Card><p className="data-note">Tanda — berarti variabel tidak tersedia dalam data terakhir, bukan bernilai nol.</p></>;
}

function MeterDetail({ meter }: { meter?: Meter }) {
  if (!meter) return <Card className="empty">Meter tidak ditemukan. <Link className="text-link" href="/meters">Kembali ke daftar</Link></Card>;
  return <><Link className="back-link" href="/meters">← Kembali ke daftar meter</Link><div className="detail-grid"><Card><div className="detail-top"><span className={`status ${meter.state}`}>{statusLabel(meter)}</span><span>{meter.gateway}</span></div><h2>{meter.customer}</h2><p>No. pelanggan {meter.customerNo} · {meter.area}</p><div className="detail-stat"><Droplets/><div><span>Pemakaian terakhir</span><b>{num(meter.usageM3, 2)} m³</b></div></div><div className="detail-list"><div><span>Terakhir diterima</span><b>{lastSeen(meter.lastSeen)}</b></div><div><span>Metode pembacaan</span><b>Harian</b></div><div><span>Sumber data</span><b>Gateway / Comcore</b></div></div></Card><Card><h2>Kondisi perangkat</h2><p>Nilai berasal dari paket telemetri terakhir yang tersedia.</p><div className="telemetry-list"><div><Thermometer/><span>Suhu air</span><b>{meter.temperatureC === null ? "Tidak tersedia" : `${num(meter.temperatureC)} °C`}</b></div><div><Signal/><span>RSSI</span><b>{meter.rssiDbm === null ? "Tidak tersedia" : `${meter.rssiDbm} dBm`}</b></div><div><Radio/><span>SNR</span><b>{meter.snrDb === null ? "Tidak tersedia" : `${num(meter.snrDb)} dB`}</b></div><div><Battery/><span>Baterai</span><b>{meter.battery}%</b></div></div><div className="info-note">RSSI dan SNR berasal dari gateway / network server jika tersedia. Suhu berasal dari payload meter jika model perangkat mendukungnya.</div></Card></div></>;
}

function Alarms({ data }: { data: Dashboard }) {
  const affected = data.meters.filter(m => m.state !== "normal");
  return <><div className="alarm-summary"><Metric icon={AlertTriangle} label="Alarm terbuka" value={String(data.kpis.openAlarms)} sub="Perlu diperiksa" tone="amber"/><Metric icon={Battery} label="Baterai rendah" value={String(data.kpis.lowBattery)} sub="Di bawah ambang" tone="amber"/><Metric icon={Signal} label="Sinyal lemah" value="2" sub="Kualitas uplink menurun"/></div><Card><div className="section-heading"><h2>Perangkat prioritas</h2><span>Data demo • siklus harian</span></div><div className="table-wrap"><table><thead><tr><th>Meter</th><th>Pelanggan</th><th>Indikasi</th><th>Pembacaan terakhir</th><th>Detail</th></tr></thead><tbody>{affected.map(m => <tr key={m.id}><td><b>{m.id}</b></td><td>{m.customer}</td><td><span className={`status ${m.state}`}>{m.battery < 30 ? "Baterai rendah / data terlambat" : m.rssiDbm !== null && m.rssiDbm < -110 ? "Sinyal lemah" : "Pantau telemetri"}</span></td><td>{lastSeen(m.lastSeen)}</td><td><Link className="text-link" href={`/meters/${m.id}`}>Buka meter <ArrowRight size={14}/></Link></td></tr>)}</tbody></table></div></Card></>;
}

function IntegrationPage({ integration, draft, setDraft, checked, setChecked, draftSaved, setDraftSaved }: { integration: Integration | null; draft: { mode: string; gatewayEui: string; meterEui: string; area: string; collectionTime: string }; setDraft: (v: { mode: string; gatewayEui: string; meterEui: string; area: string; collectionTime: string }) => void; checked: boolean; setChecked: (v: boolean) => void; draftSaved: boolean; setDraftSaved: (v: boolean) => void }) {
  const change = (key: keyof typeof draft, value: string) => { setDraft({ ...draft, [key]: value }); setDraftSaved(false); };
  return <><div className="integration-banner"><div className="connection-icon"><Cable size={23}/></div><div><b>Comcore belum terhubung</b><p>Pengaturan di bawah adalah draft lokal. Integrasi produksi memerlukan kontrak API atau akses network server dari vendor.</p></div><span className="status attention">Belum aktif</span></div><div className="integration-grid"><Card><div className="section-heading"><h2>Konfigurasi sumber data</h2><span>Draft di browser ini</span></div><p className="form-intro">Pilih jalur data yang akan digunakan. Kredensial dan token tidak disimpan di browser.</p><div className="form-grid"><label>Jalur integrasi<select value={draft.mode} onChange={e => change("mode", e.target.value)}><option>Comcore Cloud API</option><option>LoRaWAN Network Server</option></select></label><label>Wilayah<select value={draft.area} onChange={e => change("area", e.target.value)}><option>Jakarta Pusat</option><option>Jakarta Selatan</option><option>Jakarta Timur</option><option>Jakarta Barat</option><option>Jakarta Utara</option></select></label><label>Gateway EUI<input value={draft.gatewayEui} onChange={e => change("gatewayEui", e.target.value)} placeholder="Contoh: 16 karakter heksadesimal"/></label><label>Meter / Device EUI<input value={draft.meterEui} onChange={e => change("meterEui", e.target.value)} placeholder="EUI perangkat dari vendor"/></label><label>Jadwal pembacaan harian (WIB)<input type="time" value={draft.collectionTime} onChange={e => change("collectionTime", e.target.value)}/></label></div><div className="form-actions"><button className="primary-button" onClick={() => { localStorage.setItem("aqua-flow-comcore-draft", JSON.stringify(draft)); setDraftSaved(true); }}>Simpan draft</button>{draftSaved && <span className="saved"><CheckCircle2 size={16}/> Draft tersimpan di browser ini</span>}</div></Card><Card><div className="section-heading"><h2>Status koneksi</h2><span>Lingkungan demo</span></div><div className="connection-steps"><div><span>1</span><div><b>Identitas gateway & meter</b><p>Ambil Gateway EUI dan Device EUI dari inventaris perangkat Comcore.</p></div></div><div><span>2</span><div><b>Akses data vendor</b><p>Dapatkan spesifikasi API, kredensial server, atau akses webhook LNS resmi.</p></div></div><div><span>3</span><div><b>Pemetaan payload</b><p>Petakan volume, waktu, baterai, suhu bila ada, RSSI dan SNR bila tersedia.</p></div></div><div><span>4</span><div><b>Validasi siklus harian</b><p>Uji pembacaan, duplikasi, data terlambat, dan zona waktu WIB.</p></div></div></div><button className="secondary-button" onClick={() => setChecked(true)}>Periksa kesiapan</button>{checked && <div className="readiness"><AlertTriangle size={18}/><div><b>Belum siap dihubungkan</b><p>{integration?.apiContractAvailable === false ? "Manual operasional tidak menyertakan endpoint dan autentikasi API. Minta dokumen integrasi resmi Comcore sebelum mengaktifkan koneksi." : "Status integrasi belum dapat diperiksa. Pastikan API berjalan."}</p></div></div>}</Card></div><Card className="mapping-card"><div className="section-heading"><h2>Peta data yang dibutuhkan</h2><span>Kontrak integrasi</span></div><div className="mapping-grid"><div><b>Flow harian</b><span>Meter → volume m³, timestamp, ID meter</span></div><div><b>Baterai & suhu</b><span>Payload meter → persentase / voltase, °C bila didukung</span></div><div><b>RSSI & SNR</b><span>Gateway / LNS → dBm dan dB pada uplink terakhir</span></div><div><b>Gateway</b><span>Gateway EUI, status, waktu komunikasi terakhir</span></div></div></Card><p className="data-note">Dokumentasi publik Comcore menyebut pengelolaan gateway dan opsi komunikasi LoRaWAN/NB-IoT. Manual yang tersedia tidak memuat endpoint, format payload, ataupun otorisasi API; konfigurasi produksi belum dapat diaktifkan tanpa dokumen vendor.</p></>;
}
