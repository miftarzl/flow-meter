import assert from "node:assert/strict";
import test from "node:test";
import { evaluateUsagePattern } from "./usage-pattern";
import type { MeterSample } from "./meter-intervals";

function samplesFor(useLitres: number[], nightLitres = 20): MeterSample[] {
  let total = 1000;
  const base = Date.UTC(2026, 0, 1);
  const rows: MeterSample[] = [];
  for (let i = 0; i <= useLitres.length; i++) {
    if (i) total += useLitres[i - 1] / 1000;
    const day = new Date(base + i * 86400000).toISOString().slice(0, 10);
    if (i) rows.push({ reading_date: day, slot: "02:00", measured_at: `${day}T02:00:00+07:00`, cumulative_m3: (total - nightLitres / 1000).toFixed(3), source: "demo" });
    rows.push({ reading_date: day, slot: "06:00", measured_at: `${day}T06:00:00+07:00`, cumulative_m3: total.toFixed(3), source: "demo" });
  }
  return rows;
}

test("butuh 42 hari sebelum memberi sinyal", () => {
  const result = evaluateUsagePattern(samplesFor(Array(41).fill(400)));
  assert.equal(result.status, "learning");
  assert.equal(result.rule, null);
});

test("aturan A: 13 dari 14 hari naik sedikitnya 100 liter", () => {
  const result = evaluateUsagePattern(samplesFor([...Array(56).fill(400), ...Array(14).fill(500)]));
  assert.equal(result.status, "candidate");
  assert.equal(result.rule, "A");
  assert.equal(result.usualLitres, 400);
  assert.equal(result.highDays, 14);
});

test("aturan B: tiga hari berturut-turut melewati kedua batas", () => {
  const result = evaluateUsagePattern(samplesFor([...Array(67).fill(400), ...Array(3).fill(900)]));
  assert.equal(result.rule, "B");
  assert.equal(result.nightLatestLitres, 20);
});

test("hingga tiga pembacaan pagi hilang dapat diperkirakan, lebih dari itu dijeda", () => {
  const gap2 = samplesFor(Array(70).fill(400)).filter(s => !(s.slot === "06:00" && ["2026-03-08", "2026-03-09"].includes(s.reading_date)));
  const estimated = evaluateUsagePattern(gap2);
  assert.equal(estimated.status, "normal");
  assert.equal(estimated.estimatedRecentDays, 3);
  const gap5 = samplesFor(Array(70).fill(400)).filter(s => !(s.slot === "06:00" && s.reading_date >= "2026-03-07" && s.reading_date <= "2026-03-11"));
  assert.equal(evaluateUsagePattern(gap5).status, "paused");
});

test("tanpa pembacaan 02.00 pemakaian malam tidak dianggap nol", () => {
  const rows = samplesFor(Array(70).fill(400));
  rows.splice(rows.findIndex(s => s.slot === "02:00" && s.reading_date === "2026-03-12"), 1);
  assert.equal(evaluateUsagePattern(rows).nightLatestLitres, null);
});
