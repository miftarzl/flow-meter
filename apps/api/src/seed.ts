import "dotenv/config";
import { Pool } from "pg";
import { hash } from "bcryptjs";

const url = process.env.DATABASE_URL || "";
if (!url.includes("127.0.0.1:5433/aqua_flow_dev")) throw new Error("Seed hanya untuk aqua_flow_dev lokal");
const db = new Pool({ connectionString: url });

async function run() {
  for (const [id, email, role, password, area] of ([
    ["staff-super-demo", "superadmin@demo.local", "superadmin", "SuperDemo!2026", null],
    ["staff-admin-demo", "admin@demo.local", "admin", "AdminDemo!2026", "Jakarta Pusat"],
  ] as const)) await db.query("INSERT INTO staff_accounts(id,email,display_name,password_hash,role,area_scope) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO UPDATE SET area_scope=EXCLUDED.area_scope", [id,email,role === "admin" ? "Admin Demo" : "Superadmin Demo",await hash(password,12),role,area]);

  const gateways = [
    ["00956906000B0831","Gateway Pusat 01","Jakarta Pusat","online","2026-12-22T06:12:00+07:00","ethernet",null,null],
    ["00956906000B0881","Gateway Timur 01","Jakarta Timur","online","2026-12-22T06:06:00+07:00","ethernet",null,null],
    ["00956906000B13E4","Gateway Utara 01","Jakarta Utara","offline","2026-12-20T06:00:00+07:00","lte","3381","Operator demo"],
    ["00956906000B17A1","Gateway Pusat 02","Jakarta Pusat","offline",null,"lte","4821","Operator demo"],
    ["00956906000B17A2","Gateway Selatan 01","Jakarta Selatan","online","2026-12-22T06:10:00+07:00","lte","1199","Operator demo"],
    ["00956906000B17A3","Gateway Barat 01","Jakarta Barat","online","2026-12-22T06:05:00+07:00","ethernet",null,null],
  ];
  for (const row of gateways) await db.query("INSERT INTO gateways(eui,name,area,protocol,status,last_seen,backhaul_type,sim_iccid_last4,operator_name) VALUES($1,$2,$3,'LoRaWAN',$4,$5,$6,$7,$8) ON CONFLICT(eui) DO NOTHING",row);

  const customers = [
    ["C-04218","04218","Maya Putri","maya@contoh.id","Jakarta Pusat","active",true,"2026-12-21T19:40:00+07:00"],
    ["C-04219","04219","Bima Husein","bima@contoh.id","Jakarta Selatan","active",true,"2026-12-20T08:23:00+07:00"],
    ["C-04220","04220","Citra Wulandari","citra@contoh.id","Jakarta Timur","invited",false,null],
    ["C-04221","04221","Dian Prakoso","dian@contoh.id","Jakarta Barat","active",true,"2026-12-22T07:15:00+07:00"],
    ["C-04222","04222","Eka Sari","eka@contoh.id","Jakarta Utara","active",true,"2026-12-19T21:02:00+07:00"],
  ];
  for (const row of customers) await db.query("INSERT INTO customers(id,customer_no,name,email,area,account_status,email_verified,last_login) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(id) DO NOTHING",row);

  const meters = [
    ["FM-20481","C-04218",gateways[0][0],"Jakarta Pusat",86,29.4,-89,8.2,"2026-12-22T06:00:00+07:00","normal"],
    ["FM-20477","C-04219",gateways[4][0],"Jakarta Selatan",42,30.1,-112,2.1,"2026-12-22T06:08:00+07:00","warning"],
    ["FM-20312","C-04220",gateways[1][0],"Jakarta Timur",18,null,null,null,"2026-12-20T06:00:00+07:00","attention"],
    ["FM-20509","C-04221",gateways[5][0],"Jakarta Barat",73,28.7,-97,6.4,"2026-12-22T06:03:00+07:00","normal"],
    ["FM-20514","C-04222",gateways[2][0],"Jakarta Utara",64,29.8,-105,3.7,"2026-12-21T06:11:00+07:00","warning"],
  ];
  for (const row of meters) await db.query("INSERT INTO meters(id,customer_id,gateway_eui,area,battery,temperature_c,rssi_dbm,snr_db,last_seen,state) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(id) DO NOTHING",row);

  const readings: Record<string,Array<number|null>> = {
    "FM-20481":[0.72,0.81,0.69,0.90,0.85,0.78,0.82],
    "FM-20477":[1.10,1.19,1.32,1.28,1.41,1.18,1.26],
    "FM-20312":[0.48,0.57,0.61,0.52,0.54,null,null],
    "FM-20509":[0.94,1.02,0.89,1.12,1.06,0.98,1.04],
    "FM-20514":[0.86,0.95,1.01,0.88,0.97,0.91,null],
  };
  for (const [id,values] of Object.entries(readings)) for(let i=0;i<7;i++) await db.query("INSERT INTO daily_readings(meter_id,reading_date,volume_m3) VALUES($1,$2,$3) ON CONFLICT DO NOTHING",[id,`2026-12-${16+i}`,values[i]]);
  console.log("Data dummy PostgreSQL terpasang: 2 staf, 5 pelanggan, 5 meter, 6 gateway.");
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>db.end());
