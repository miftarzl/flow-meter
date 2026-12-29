"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Interval = {
  day: string;
  nightAt: string | null;
  morningAt: string | null;
  nightCumulativeM3: number | null;
  morningCumulativeM3: number | null;
  nightM3: number | null;
  dailyM3: number | null;
  nightStatus: "available" | "missing_02" | "missing_06" | "invalid";
  dailyStatus: "available" | "missing_06" | "invalid";
  source: "demo" | "device" | null;
};
type Analysis = { status: "learning" | "paused" | "normal" | "candidate"; asOf: string | null; availableDays: number; requiredDays: number; estimatedRecentDays: number; usualLitres: number | null; highDays: number; rule: "A" | "B" | null; nightAvailableDays: number; nightUsualLitres: number | null; nightLatestLitres: number | null };

const dateLabel = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const timeLabel = (at: string | null) => at ? new Date(at).toLocaleString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }) + " WIB" : "Belum diterima";
const amount = (value: number | null, unit: "m3" | "L") => value === null ? "—" : unit === "L" ? `${Math.round(value * 1000).toLocaleString("id-ID")} L` : `${value.toLocaleString("id-ID", { minimumFractionDigits: 3, maximumFractionDigits: 3 })} m³`;

export default function MeterIntervals({ meterId }: { meterId: string }) {
  const [items, setItems] = useState<Interval[]>([]);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch(`/api/v1/admin/meters/${encodeURIComponent(meterId)}/intervals`, { credentials: "same-origin", cache: "no-store", signal: controller.signal })
      .then(async response => { if (!response.ok) throw new Error("Data dua jadwal belum dapat dimuat"); return response.json(); })
      .then(data => { setItems(data.items || []); setAnalysis(data.analysis || null); setLoading(false); })
      .catch(e => { if (controller.signal.aborted) return; setError((e as Error).message); setLoading(false); });
    return () => controller.abort();
  }, [meterId]);

  const chart = items.map(item => ({ day: dateLabel(item.day), litres: item.nightM3 === null ? null : Math.round(item.nightM3 * 1000) }));
  const latest = items.at(-1);
  const complete = items.filter(item => item.nightStatus === "available").length;
  return <section className="card meter-intervals">
    <div className="section-heading"><div><h2>Pemakaian dini hari · 02.00–06.00</h2><p>Selisih dua angka total meter pada tanggal yang sama. Data dummy untuk menyiapkan tampilan dua jadwal.</p></div><span>DATA DUMMY</span></div>
    {loading ? <p className="interval-note">Memuat pembacaan…</p> : error ? <p className="interval-note" role="alert">{error}</p> : items.length === 0 ? <p className="interval-note">Belum ada pasangan pembacaan 02.00 dan 06.00 untuk meter ini.</p> : <>
      <div className="interval-summary"><div><span>Dini hari terakhir</span><strong>{amount(latest?.nightM3 ?? null, "L")}</strong><small>{latest ? dateLabel(latest.day) : "—"}</small></div><div><span>Pasangan tersedia</span><strong>{complete} / {items.length}</strong><small>Dalam 7 tanggal terakhir</small></div><div><span>Interpretasi</span><strong>Perlu pola historis</strong><small>Angka ini belum membuktikan kebocoran</small></div></div>
      <div className="interval-chart" role="img" aria-label="Grafik liter pemakaian pukul 02.00 sampai 06.00 per tanggal"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart} margin={{ top: 12, right: 15, left: -12, bottom: 0 }}><CartesianGrid vertical={false} stroke="#edf1f1"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} unit=" L"/><Tooltip formatter={(value) => value === null || value === undefined ? "Belum tersedia" : `${Number(value).toLocaleString("id-ID")} L`}/><Bar dataKey="litres" name="Pemakaian 02.00–06.00" fill="#087f8c" radius={[4,4,0,0]} maxBarSize={46}/></BarChart></ResponsiveContainer></div>
      <div className="table-wrap"><table><thead><tr><th>Tanggal</th><th>Pembacaan 02.00</th><th>Pembacaan 06.00</th><th>02.00–06.00</th><th>Total harian</th><th>Status</th></tr></thead><tbody>{[...items].reverse().map(item => <tr key={item.day}><td><b>{dateLabel(item.day)}</b></td><td>{amount(item.nightCumulativeM3,"m3")}<small>{timeLabel(item.nightAt)}</small></td><td>{amount(item.morningCumulativeM3,"m3")}<small>{timeLabel(item.morningAt)}</small></td><td>{amount(item.nightM3,"L")}</td><td>{amount(item.dailyM3,"m3")}</td><td>{item.nightStatus === "available" ? "Lengkap" : item.nightStatus === "invalid" ? "Perlu periksa angka meter" : item.nightStatus === "missing_02" ? "02.00 belum ada" : "06.00 belum ada"}</td></tr>)}</tbody></table></div>
      <p className="interval-note">Total harian berasal dari selisih pembacaan 06.00 pada dua tanggal berturutan. Tanda “—” berarti pasangan data belum lengkap; bukan pemakaian nol. Belum ada deteksi kebocoran otomatis.</p>
      {analysis && <div className="pattern-review"><div className="pattern-head"><div><h3>Evaluasi pola · khusus Admin</h3><p>Aturan pada data harian diuji tanpa membuat alarm atau mengirim pesan pelanggan.</p></div><span className="pattern-tag">UJI DIAM-DIAM</span></div><div className="pattern-grid"><div><span>Status pola harian</span><strong>{analysis.status === "learning" ? "Mempelajari pola" : analysis.status === "paused" ? "Evaluasi dijeda" : analysis.status === "candidate" ? `Perlu tinjau · aturan ${analysis.rule}` : "Tidak ada kenaikan menetap"}</strong><small>{analysis.status === "learning" ? `${analysis.availableDays} / ${analysis.requiredDays} hari tersedia` : analysis.status === "paused" ? "Pembacaan pagi belum lengkap" : `${analysis.highDays} dari 14 hari melebihi acuan +100 L`}</small></div><div><span>Pemakaian biasa per hari</span><strong>{analysis.usualLitres === null ? "Belum tersedia" : `${Math.round(analysis.usualLitres).toLocaleString("id-ID")} L`}</strong><small>Median riwayat sebelum 14 hari terakhir</small></div><div><span>Acuan dini hari 02.00–06.00</span><strong>{analysis.nightUsualLitres === null ? "Mempelajari pola" : `${Math.round(analysis.nightUsualLitres).toLocaleString("id-ID")} L`}</strong><small>{analysis.nightAvailableDays} malam dengan pasangan data</small></div></div><p className="interval-note">{analysis.estimatedRecentDays ? `${analysis.estimatedRecentDays} hari dalam 14 hari terakhir merupakan perkiraan dari pembacaan yang terlewat. ` : ""}Pemakaian dini hari dapat berasal dari aktivitas rumah, tangki, atau toilet; angka ini belum membuktikan kebocoran. Ambang khusus dini hari menunggu uji data lapangan.</p></div>}
    </>}
  </section>;
}
