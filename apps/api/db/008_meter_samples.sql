-- Pembacaan kumulatif terjadwal. Jam aktual disimpan terpisah dari slot yang diharapkan.
CREATE TABLE IF NOT EXISTS meter_samples (
  meter_id TEXT NOT NULL REFERENCES meters(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('02:00','06:00')),
  measured_at TIMESTAMPTZ NOT NULL,
  cumulative_m3 NUMERIC(14,3) NOT NULL CHECK (cumulative_m3 >= 0),
  source TEXT NOT NULL DEFAULT 'demo' CHECK (source IN ('demo','device')),
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (meter_id, reading_date, slot)
);

CREATE INDEX IF NOT EXISTS idx_meter_samples_recent ON meter_samples(meter_id, reading_date DESC);
