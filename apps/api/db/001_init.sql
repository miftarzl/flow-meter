CREATE TABLE IF NOT EXISTS staff_accounts (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','superadmin')),
  area_scope TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  customer_no TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  area TEXT NOT NULL,
  account_status TEXT NOT NULL DEFAULT 'invited' CHECK (account_status IN ('active','invited','inactive')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gateways (
  eui TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  area TEXT NOT NULL,
  protocol TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'offline' CHECK (status IN ('online','offline')),
  last_seen TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS meters (
  id TEXT PRIMARY KEY,
  customer_id TEXT UNIQUE REFERENCES customers(id) ON DELETE SET NULL,
  gateway_eui TEXT REFERENCES gateways(eui) ON DELETE SET NULL,
  area TEXT NOT NULL,
  battery INTEGER CHECK (battery BETWEEN 0 AND 100),
  temperature_c NUMERIC(5,2),
  rssi_dbm INTEGER,
  snr_db NUMERIC(5,2),
  last_seen TIMESTAMPTZ,
  state TEXT NOT NULL DEFAULT 'normal' CHECK (state IN ('normal','warning','attention')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS daily_readings (
  meter_id TEXT NOT NULL REFERENCES meters(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  volume_m3 NUMERIC(12,3),
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (meter_id, reading_date)
);

CREATE TABLE IF NOT EXISTS delete_requests (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  requester_id TEXT NOT NULL REFERENCES staff_accounts(id),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  decision_note TEXT,
  decided_by TEXT REFERENCES staff_accounts(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  decided_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  actor_id TEXT REFERENCES staff_accounts(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meters_area ON meters(area);
CREATE INDEX IF NOT EXISTS idx_customers_area_status ON customers(area, account_status);
CREATE INDEX IF NOT EXISTS idx_readings_date ON daily_readings(reading_date);
CREATE INDEX IF NOT EXISTS idx_delete_requests_status ON delete_requests(status, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at DESC);
