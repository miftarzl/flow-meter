CREATE TABLE IF NOT EXISTS alarm_events (
  id TEXT PRIMARY KEY,
  meter_id TEXT NOT NULL REFERENCES meters(id),
  area TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('low_battery','weak_signal','missing_reading','device_attention')),
  severity TEXT NOT NULL CHECK (severity IN ('warning','critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','acknowledged','resolved')),
  title TEXT NOT NULL,
  observed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  acknowledged_by TEXT REFERENCES staff_accounts(id),
  acknowledged_at TIMESTAMPTZ,
  resolved_by TEXT REFERENCES staff_accounts(id),
  resolved_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS alarm_one_active_kind_per_meter ON alarm_events(meter_id,kind) WHERE status IN ('open','acknowledged');
CREATE INDEX IF NOT EXISTS alarm_area_status_date ON alarm_events(area,status,created_at DESC);

CREATE TABLE IF NOT EXISTS alarm_actions (
  id BIGSERIAL PRIMARY KEY,
  alarm_id TEXT NOT NULL REFERENCES alarm_events(id) ON DELETE CASCADE,
  actor_id TEXT NOT NULL REFERENCES staff_accounts(id),
  action TEXT NOT NULL CHECK (action IN ('acknowledge','resolve','comment')),
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS alarm_actions_alarm_date ON alarm_actions(alarm_id,created_at);

ALTER TABLE customers ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS credential_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS failed_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
CREATE TABLE IF NOT EXISTS email_challenges (
  id TEXT PRIMARY KEY,
  subject_type TEXT NOT NULL CHECK (subject_type IN ('customer','staff')),
  subject_id TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify_email','login','reset_password')),
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS email_challenge_latest ON email_challenges(subject_type,subject_id,purpose,created_at DESC);
CREATE TABLE IF NOT EXISTS customer_sessions (
  token_hash TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  credential_version INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_activity_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '8 hours'),
  revoked_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS customer_sessions_user ON customer_sessions(customer_id,revoked_at);
CREATE TABLE IF NOT EXISTS dev_email_outbox (
  id BIGSERIAL PRIMARY KEY,
  recipient TEXT NOT NULL,
  purpose TEXT NOT NULL,
  code TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
