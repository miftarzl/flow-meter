import "reflect-metadata";
import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

const meterRows = [
  { id: "FM-20481", customer: "Maya Putri", customerNo: "04218", area: "Jakarta Pusat", gateway: "GW-JKT-01", usageM3: 0.82, battery: 86, temperatureC: 29.4, rssiDbm: -89, snrDb: 8.2, lastSeen: "2026-12-22T06:00:00+07:00", state: "normal" },
  { id: "FM-20477", customer: "Bima Husein", customerNo: "04219", area: "Jakarta Selatan", gateway: "GW-JKT-01", usageM3: 1.26, battery: 42, temperatureC: 30.1, rssiDbm: -112, snrDb: 2.1, lastSeen: "2026-12-22T06:08:00+07:00", state: "warning" },
  { id: "FM-20312", customer: "Citra Wulandari", customerNo: "04220", area: "Jakarta Timur", gateway: "GW-JKT-02", usageM3: 0.54, battery: 18, temperatureC: null, rssiDbm: null, snrDb: null, lastSeen: "2026-12-20T06:00:00+07:00", state: "attention" },
  { id: "FM-20509", customer: "Dian Prakoso", customerNo: "04221", area: "Jakarta Barat", gateway: "GW-JKT-02", usageM3: 1.04, battery: 73, temperatureC: 28.7, rssiDbm: -97, snrDb: 6.4, lastSeen: "2026-12-22T06:03:00+07:00", state: "normal" },
  { id: "FM-20514", customer: "Eka Sari", customerNo: "04222", area: "Jakarta Utara", gateway: "GW-JKT-03", usageM3: 0.91, battery: 64, temperatureC: 29.8, rssiDbm: -105, snrDb: 3.7, lastSeen: "2026-12-21T06:11:00+07:00", state: "warning" },
];

const dailyUsage: Record<string, Array<number | null>> = {
  "FM-20481": [0.72, 0.81, 0.69, 0.90, 0.85, 0.78, 0.82],
  "FM-20477": [1.10, 1.19, 1.32, 1.28, 1.41, 1.18, 1.26],
  "FM-20312": [0.48, 0.57, 0.61, 0.52, 0.54, null, null],
  "FM-20509": [0.94, 1.02, 0.89, 1.12, 1.06, 0.98, 1.04],
  "FM-20514": [0.86, 0.95, 1.01, 0.88, 0.97, 0.91, null],
};
const metersWithHistory = meterRows.map(m => ({ ...m, usageHistory: (dailyUsage[m.id] || []).map((volumeM3, i) => ({ day: `${16 + i} Des`, volumeM3 })) }));

const usage = [
  { day: "16 Des", volume: 782, received: 97.8, temperature: 29.1, rssi: -96 },
  { day: "17 Des", volume: 806, received: 98.2, temperature: 28.9, rssi: -94 },
  { day: "18 Des", volume: 791, received: 98.0, temperature: 29.3, rssi: -95 },
  { day: "19 Des", volume: 835, received: 98.6, temperature: 29.8, rssi: -97 },
  { day: "20 Des", volume: 814, received: 97.1, temperature: 29.5, rssi: -98 },
  { day: "21 Des", volume: 849, received: 98.4, temperature: 29.6, rssi: -96 },
  { day: "22 Des", volume: 826, received: 98.4, temperature: 29.4, rssi: -95 },
];

const customers = [
  { id: "C-04218", name: "Maya Putri", customerNo: "04218", email: "maya@contoh.id", area: "Jakarta Pusat", accountStatus: "active", emailVerified: true, lastLogin: "2026-12-21T19:40:00+07:00", meterId: "FM-20481" },
  { id: "C-04219", name: "Bima Husein", customerNo: "04219", email: "bima@contoh.id", area: "Jakarta Selatan", accountStatus: "active", emailVerified: true, lastLogin: "2026-12-20T08:23:00+07:00", meterId: "FM-20477" },
  { id: "C-04220", name: "Citra Wulandari", customerNo: "04220", email: "citra@contoh.id", area: "Jakarta Timur", accountStatus: "invited", emailVerified: false, lastLogin: null, meterId: "FM-20312" },
  { id: "C-04221", name: "Dian Prakoso", customerNo: "04221", email: "dian@contoh.id", area: "Jakarta Barat", accountStatus: "active", emailVerified: true, lastLogin: "2026-12-22T07:15:00+07:00", meterId: "FM-20509" },
  { id: "C-04222", name: "Eka Sari", customerNo: "04222", email: "eka@contoh.id", area: "Jakarta Utara", accountStatus: "active", emailVerified: true, lastLogin: "2026-12-19T21:02:00+07:00", meterId: "FM-20514" },
];

@Controller("api/v1")
class ApiController {
  @Get("health") health() { return { status: "ok", mode: "demo" }; }
  @Get("dashboard") dashboard() {
    return {
      mode: "demo", asOf: "2026-12-22T06:15:00+07:00",
      kpis: { activeMeters: 1248, collectionRate: 98.4, openAlarms: 12, lowBattery: 7, dailyVolumeM3: 826, averageTemperatureC: 29.4, medianRssiDbm: -95 },
      usage, meters: metersWithHistory,
      batteryBands: [{ name: "> 60%", value: 786 }, { name: "30–60%", value: 373 }, { name: "< 30%", value: 89 }],
      alarmBands: [{ name: "Baterai rendah", value: 7 }, { name: "Data terlambat", value: 3 }, { name: "Sinyal lemah", value: 2 }],
      areaReadings: [{ area: "Pusat", rate: 99.1 }, { area: "Selatan", rate: 98.7 }, { area: "Timur", rate: 96.8 }, { area: "Barat", rate: 98.9 }, { area: "Utara", rate: 98.1 }],
    };
  }
  @Get("meters") meters() { return { mode: "demo", items: metersWithHistory }; }
  @Get("customers") customers() { return { mode: "demo", items: customers.map(c => ({ ...c, meter: metersWithHistory.find(m => m.id === c.meterId) || null })) }; }
  @Get("gateways") gateways() {
    return { mode: "demo", items: [
      { eui: "00956906000B0831", name: "Gateway Jakarta 01", area: "Jakarta Pusat", protocol: "LoRaWAN", meters: 486, medianRssiDbm: -96, lastSeen: "2026-12-22T06:12:00+07:00", status: "online" },
      { eui: "00956906000B0881", name: "Gateway Jakarta 02", area: "Jakarta Timur", protocol: "LoRaWAN", meters: 405, medianRssiDbm: -101, lastSeen: "2026-12-22T06:06:00+07:00", status: "online" },
      { eui: "00956906000B13E4", name: "Gateway Jakarta 03", area: "Jakarta Utara", protocol: "LoRaWAN", meters: 357, medianRssiDbm: null, lastSeen: "2026-12-20T06:00:00+07:00", status: "offline" },
    ] };
  }
  @Get("integrations/comcore") integration() {
    return { mode: "demo", connected: false, apiContractAvailable: false, vendor: "Comcore", supportedModes: ["Comcore Cloud API", "LoRaWAN Network Server"], lastSync: null };
  }
}

@Module({ controllers: [ApiController] })
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(Number(process.env.PORT || 4000));
}
void bootstrap();
