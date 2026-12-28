ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS risk_level TEXT NOT NULL DEFAULT 'normal' CHECK (risk_level IN ('normal','review'));
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS review_status TEXT NOT NULL DEFAULT 'open' CHECK (review_status IN ('open','resolved'));
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS reviewed_by TEXT REFERENCES staff_accounts(id);
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE audit_log ADD COLUMN IF NOT EXISTS review_note TEXT;
CREATE INDEX IF NOT EXISTS idx_audit_risk_created ON audit_log(risk_level,created_at DESC);
