ALTER TABLE staff_accounts DROP CONSTRAINT IF EXISTS staff_accounts_role_check;
ALTER TABLE staff_accounts ADD CONSTRAINT staff_accounts_role_check CHECK (role IN ('admin','superadmin','cs'));

CREATE TABLE IF NOT EXISTS service_tickets (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id),
  meter_id TEXT REFERENCES meters(id) ON DELETE SET NULL,
  area TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('reading','device','billing','payment','other')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal','high')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','waiting_customer','waiting_field','resolved','closed')),
  assigned_to TEXT REFERENCES staff_accounts(id),
  assigned_at TIMESTAMPTZ,
  first_responded_at TIMESTAMPTZ,
  response_due_at TIMESTAMPTZ NOT NULL,
  due_at TIMESTAMPTZ NOT NULL,
  created_by TEXT REFERENCES staff_accounts(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS service_tickets_area_status ON service_tickets(area,status,created_at DESC);
CREATE INDEX IF NOT EXISTS service_tickets_customer ON service_tickets(customer_id,created_at DESC);

CREATE TABLE IF NOT EXISTS service_ticket_events (
  id BIGSERIAL PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES service_tickets(id) ON DELETE CASCADE,
  actor_id TEXT REFERENCES staff_accounts(id),
  event_type TEXT NOT NULL CHECK (event_type IN ('created','status','note','assigned')),
  visibility TEXT NOT NULL DEFAULT 'internal' CHECK (visibility IN ('internal','customer')),
  body TEXT NOT NULL,
  status_from TEXT,
  status_to TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS service_ticket_events_ticket ON service_ticket_events(ticket_id,created_at);
