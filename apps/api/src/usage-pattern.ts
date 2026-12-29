import type { MeterSample } from "./meter-intervals";

type DailyPoint = { day: string; litres: number | null; estimated: boolean };
type NightPoint = { day: string; litres: number | null };

function dayNumber(day: string): number { return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000); }
function dayText(number: number): string { return new Date(number * 86400000).toISOString().slice(0, 10); }
function median(values: number[]): number {
  const sorted = [...values].sort((a,b) => a-b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** Evaluasi riset tanpa pembuatan alarm, perubahan status, atau pengiriman pesan. */
export function evaluateUsagePattern(samples: MeterSample[], maxDailyLitres = 50000) {
  const latest = samples.map(s => s.reading_date).sort().at(-1);
  if (!latest) return { status: "learning" as const, asOf: null, availableDays: 0, requiredDays: 42, estimatedRecentDays: 0, usualLitres: null, highDays: 0, rule: null, nightAvailableDays: 0, nightUsualLitres: null, nightLatestLitres: null };
  const latestNumber = dayNumber(latest);
  const firstNumber = latestNumber - 89;
  const morning = new Map<number, { total: number; measuredAt: number }>();
  const night = new Map<number, { total: number; measuredAt: number }>();
  for (const sample of samples) {
    const target = sample.slot === "06:00" ? morning : night;
    target.set(dayNumber(sample.reading_date), { total: Number(sample.cumulative_m3), measuredAt: new Date(sample.measured_at).getTime() });
  }
  const daily = new Map<number, DailyPoint>();
  const mornings = [...morning].sort(([a],[b]) => a-b);
  for (let i = 1; i < mornings.length; i++) {
    const [previousDay, previous] = mornings[i - 1];
    const [currentDay, current] = mornings[i];
    const gap = currentDay - previousDay;
    const totalLitres = Math.round((current.total - previous.total) * 1000);
    const valid = gap >= 1 && gap <= 4 && totalLitres >= 0 && totalLitres <= maxDailyLitres * gap && previous.measuredAt < current.measuredAt;
    for (let day = Math.max(previousDay + 1, firstNumber); day <= currentDay && day <= latestNumber; day++)
      daily.set(day, { day: dayText(day), litres: valid ? totalLitres / gap : null, estimated: valid && gap > 1 });
  }
  const days: DailyPoint[] = [];
  const nights: NightPoint[] = [];
  for (let day = firstNumber; day <= latestNumber; day++) {
    days.push(daily.get(day) || { day: dayText(day), litres: null, estimated: false });
    const at02 = night.get(day), at06 = morning.get(day);
    const nightLitres = at02 && at06 && at02.measuredAt < at06.measuredAt && at06.total >= at02.total
      ? Math.round((at06.total - at02.total) * 1000) : null;
    nights.push({ day: dayText(day), litres: nightLitres });
  }
  const recent = days.slice(-14);
  const older = days.slice(-70,-14).map(d=>d.litres).filter((n):n is number=>n!==null);
  const availableDays = days.filter(d=>d.litres!==null).length;
  const nightAvailableDays = nights.filter(n=>n.litres!==null).length;
  const nightOlder = nights.slice(-70,-14).map(n=>n.litres).filter((n):n is number=>n!==null);
  const nightLatestLitres = nights.at(-1)?.litres ?? null;
  const base = { asOf: latest, availableDays, requiredDays: 42, estimatedRecentDays: recent.filter(d=>d.estimated).length, nightAvailableDays, nightUsualLitres: nightOlder.length>=28 ? median(nightOlder) : null, nightLatestLitres };
  if (older.length < 28) return { ...base, status: "learning" as const, usualLitres: null, highDays: 0, rule: null };
  if (recent.some(d=>d.litres===null)) return { ...base, status: "paused" as const, usualLitres: median(older), highDays: 0, rule: null };
  const usualLitres = median(older);
  const highDays = recent.filter(d=>(d.litres as number)>=usualLitres+100).length;
  const lastThree = recent.slice(-3);
  const spike = lastThree.every(d=>(d.litres as number)>=Math.max(2*usualLitres,usualLitres+500));
  const rule = spike ? "B" as const : highDays>=13 ? "A" as const : null;
  return { ...base, status: rule ? "candidate" as const : "normal" as const, usualLitres, highDays, rule };
}
