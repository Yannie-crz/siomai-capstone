-- =====================================================
-- Migration 001: Performance Indexes + Spatial Columns
-- Run this in Supabase SQL Editor
-- =====================================================

-- 1. Critical Performance Indexes
-- ================================

-- Locations: Fast lookup by user and status
CREATE INDEX IF NOT EXISTS idx_locations_user_status ON locations(user_id, status);

-- Location History: Efficient path queries
CREATE INDEX IF NOT EXISTS idx_location_history_user_date ON location_history(user_id, created_at DESC);

-- Sales: Fast filtering by user and date
CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales(user_id);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales(date DESC);
CREATE INDEX IF NOT EXISTS idx_sales_product ON sales(product);

-- Expenses: Date-based queries
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date DESC);

-- 2. Spatial Quadrant Column
-- ===========================
-- Quadrant key format: "Q{row}{col}" based on 0.1° grid (~11km)
-- Example: Q23 = row 2, col 3

ALTER TABLE locations ADD COLUMN IF NOT EXISTS quadrant_key TEXT;
ALTER TABLE location_history ADD COLUMN IF NOT EXISTS quadrant_key TEXT;

-- Index for quadrant-based filtering
CREATE INDEX IF NOT EXISTS idx_locations_quadrant ON locations(quadrant_key);
CREATE INDEX IF NOT EXISTS idx_location_history_quadrant ON location_history(quadrant_key);

-- 3. Cart Dispatch System Tables
-- ===============================

-- Cart units (physical carts)
CREATE TABLE IF NOT EXISTS carts (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed carts if none exist
INSERT INTO carts (name)
SELECT 'Cart 1' WHERE NOT EXISTS (SELECT 1 FROM carts);
INSERT INTO carts (name)
SELECT 'Cart 2' WHERE (SELECT COUNT(*) FROM carts) = 1;
INSERT INTO carts (name)
SELECT 'Cart 3' WHERE (SELECT COUNT(*) FROM carts) = 2;

-- Dispatch tracking (when cart leaves bodega)
CREATE TABLE IF NOT EXISTS cart_dispatches (
  id SERIAL PRIMARY KEY,
  vendor_id INTEGER REFERENCES users(id) NOT NULL,
  dispatch_date DATE NOT NULL DEFAULT CURRENT_DATE,
  dispatch_time TIMESTAMPTZ DEFAULT NOW(),
  return_time TIMESTAMPTZ,
  status TEXT DEFAULT 'dispatched', -- dispatched, returned, reconciled
  notes TEXT,
  dispatched_by INTEGER REFERENCES users(id), -- admin who dispatched
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE cart_dispatches
  ADD COLUMN IF NOT EXISTS cart_id INTEGER REFERENCES carts(id);

ALTER TABLE cart_dispatches
  ADD COLUMN IF NOT EXISTS cart_id INTEGER REFERENCES carts(id);

-- Individual items in each dispatch
CREATE TABLE IF NOT EXISTS dispatch_items (
  id SERIAL PRIMARY KEY,
  dispatch_id INTEGER REFERENCES cart_dispatches(id) ON DELETE CASCADE,
  inventory_id INTEGER REFERENCES inventory(id),
  item_name TEXT NOT NULL,
  item_category TEXT, -- siomai, fuel, lpg, sauce, supplies
  quantity_out INTEGER NOT NULL DEFAULT 0, -- amount loaded on cart
  quantity_returned INTEGER, -- amount brought back (null until return)
  quantity_sold INTEGER, -- calculated: out - returned
  unit TEXT,
  unit_price DOUBLE PRECISION,
  expected_revenue DOUBLE PRECISION, -- quantity_out * unit_price
  actual_revenue DOUBLE PRECISION, -- from sales records
  discrepancy DOUBLE PRECISION, -- expected - actual
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for dispatch queries
CREATE INDEX IF NOT EXISTS idx_dispatches_vendor ON cart_dispatches(vendor_id, dispatch_date DESC);
CREATE INDEX IF NOT EXISTS idx_dispatches_status ON cart_dispatches(status);
CREATE INDEX IF NOT EXISTS idx_dispatch_items_dispatch ON dispatch_items(dispatch_id);

-- 4. Enable RLS on new tables
-- ============================
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatch_items ENABLE ROW LEVEL SECURITY;

-- Policies (allow all for now, can be restricted later)
CREATE POLICY "Allow all for carts" ON carts FOR ALL USING (true);
CREATE POLICY "Allow all for cart_dispatches" ON cart_dispatches FOR ALL USING (true);
CREATE POLICY "Allow all for dispatch_items" ON dispatch_items FOR ALL USING (true);

-- 5. Comments for documentation
-- ===============================
COMMENT ON TABLE cart_dispatches IS 'Tracks when vendor carts leave and return from bodega';
COMMENT ON TABLE dispatch_items IS 'Individual inventory items loaded on each cart dispatch';
COMMENT ON COLUMN locations.quadrant_key IS 'Spatial quadrant for efficient map filtering (format: Q{row}{col})';
