ALTER TABLE gateways ADD COLUMN IF NOT EXISTS active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE gateways ADD COLUMN IF NOT EXISTS backhaul_type TEXT NOT NULL DEFAULT 'ethernet' CHECK (backhaul_type IN ('ethernet','lte'));
ALTER TABLE gateways ADD COLUMN IF NOT EXISTS sim_iccid_last4 TEXT CHECK (sim_iccid_last4 ~ '^[0-9]{4}$');
ALTER TABLE gateways ADD COLUMN IF NOT EXISTS operator_name TEXT;
ALTER TABLE meters ADD COLUMN IF NOT EXISTS connection_type TEXT NOT NULL DEFAULT 'lorawan' CHECK (connection_type IN ('lorawan','cellular_lte'));
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='meter_direct_lte_no_gateway') THEN
    ALTER TABLE meters ADD CONSTRAINT meter_direct_lte_no_gateway CHECK (connection_type <> 'cellular_lte' OR gateway_eui IS NULL);
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_gateway_area_active ON gateways(area,active);
