export type MeterSample = {
  reading_date: string;
  slot: "02:00" | "06:00";
  measured_at: string | Date;
  cumulative_m3: string;
  source: "demo" | "device";
};

type SlotValue = { measuredAt: string; cumulativeM3: number; source: MeterSample["source"] } | null;

function previousDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function volume(start: SlotValue, end: SlotValue): number | null {
  if (!start || !end) return null;
  if (new Date(start.measuredAt).getTime() >= new Date(end.measuredAt).getTime()) return null;
  if (end.cumulativeM3 < start.cumulativeM3) return null;
  return Math.round((end.cumulativeM3 - start.cumulativeM3) * 1000) / 1000;
}

/** Hanya menghitung selisih antar pembacaan kumulatif yang benar-benar tersedia. */
export function deriveMeterIntervals(samples: MeterSample[], days = 7) {
  const byDay = new Map<string, { night: SlotValue; morning: SlotValue }>();
  for (const sample of samples) {
    const day = sample.reading_date;
    const row: { night: SlotValue; morning: SlotValue } = byDay.get(day) || { night: null, morning: null };
    const value = { measuredAt: new Date(sample.measured_at).toISOString(), cumulativeM3: Number(sample.cumulative_m3), source: sample.source };
    if (sample.slot === "02:00") row.night = value;
    else row.morning = value;
    byDay.set(day, row);
  }
  const latest = [...byDay.keys()].sort().at(-1);
  if (!latest) return [];
  const result = [];
  let day = latest;
  for (let i = 0; i < days; i++) {
    const row = byDay.get(day) || { night: null, morning: null };
    const previousMorning = byDay.get(previousDay(day))?.morning || null;
    const nightM3 = volume(row.night, row.morning);
    const dailyM3 = volume(previousMorning, row.morning);
    result.push({
      day,
      nightAt: row.night?.measuredAt || null,
      morningAt: row.morning?.measuredAt || null,
      nightCumulativeM3: row.night?.cumulativeM3 ?? null,
      morningCumulativeM3: row.morning?.cumulativeM3 ?? null,
      nightM3,
      dailyM3,
      nightStatus: !row.night ? "missing_02" : !row.morning ? "missing_06" : nightM3 === null ? "invalid" : "available",
      dailyStatus: !row.morning || !previousMorning ? "missing_06" : dailyM3 === null ? "invalid" : "available",
      source: row.night?.source || row.morning?.source || null,
    });
    day = previousDay(day);
  }
  return result.reverse();
}
