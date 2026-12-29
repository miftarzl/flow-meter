ALTER TABLE service_tickets ADD COLUMN IF NOT EXISTS first_responded_by TEXT REFERENCES staff_accounts(id);
ALTER TABLE service_tickets ADD COLUMN IF NOT EXISTS resolved_by TEXT REFERENCES staff_accounts(id);
CREATE INDEX IF NOT EXISTS service_tickets_response_actor ON service_tickets(first_responded_by,created_at);
CREATE INDEX IF NOT EXISTS service_tickets_resolution_actor ON service_tickets(resolved_by,created_at);
