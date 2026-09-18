-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  role TEXT,
  initials TEXT,
  title TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Locations table (current vendor location)
CREATE TABLE IF NOT EXISTS locations (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  location TEXT,
  coordinates TEXT,
  sales DOUBLE PRECISION DEFAULT 0,
  status TEXT DEFAULT 'inactive',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Location history (movement path)
CREATE TABLE IF NOT EXISTS location_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  location TEXT,
  coordinates TEXT,
  sales DOUBLE PRECISION DEFAULT 0,
  status TEXT DEFAULT 'inactive',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory table
CREATE TABLE IF NOT EXISTS inventory (
  id SERIAL PRIMARY KEY,
  name TEXT,
  category TEXT,
  beginning_stock INTEGER,
  current_stock INTEGER,
  reorder_level INTEGER,
  unit TEXT,
  price DOUBLE PRECISION,
  manufacturing_date DATE,
  expiration_date DATE,
  released_date DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sales table
CREATE TABLE IF NOT EXISTS sales (
  id SERIAL PRIMARY KEY,
  date TEXT,
  product TEXT,
  quantity INTEGER,
  unit_price DOUBLE PRECISION,
  total DOUBLE PRECISION,
  payment_type TEXT,
  user_id INTEGER REFERENCES users(id),
  transaction_id TEXT,
  product_category TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expenses table
CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  date TEXT,
  category TEXT,
  description TEXT,
  amount DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id SERIAL PRIMARY KEY,
  name TEXT,
  contact TEXT,
  email TEXT,
  address TEXT,
  products JSONB,
  price_list JSONB,
  last_order_date TEXT,
  rating DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- LPG / Consumable replacement tracker (per cart)
CREATE TABLE IF NOT EXISTS cart_consumables (
  id SERIAL PRIMARY KEY,
  cart_id INTEGER,
  cart_name TEXT,
  item_name TEXT NOT NULL DEFAULT 'LPG Tank',
  last_replaced DATE NOT NULL,
  interval_days INTEGER DEFAULT 105,
  notes TEXT,
  replaced_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE POLICY "Allow all for cart_consumables" ON cart_consumables FOR ALL USING (true);
ALTER TABLE cart_consumables ENABLE ROW LEVEL SECURITY;

-- Business settings (single row)
CREATE TABLE IF NOT EXISTS business_settings (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  daily_target DOUBLE PRECISION DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User preferences
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  notification_prefs JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default users
INSERT INTO users (name, email, password, role, initials, title) VALUES
  ('Alexander De Asis', 'alexander@bcdsiomai.com', 'admin123', 'admin', 'AD', 'Owner / Admin'),
  ('Edrei Josh Cruz', 'edrei@bcdsiomai.com', 'vendor123', 'vendor', 'EJ', 'Cart Vendor')
ON CONFLICT (email) DO NOTHING;

-- Seed default inventory
INSERT INTO inventory (name, category, beginning_stock, current_stock, reorder_level, unit, price) VALUES
  ('Pork Siomai', 'siomai', 500, 450, 100, 'pcs', 8),
  ('Shrimp Siomai', 'siomai', 300, 280, 50, 'pcs', 10),
  ('Beef Siomai', 'siomai', 200, 180, 40, 'pcs', 10),
  ('Special Siomai', 'siomai', 150, 120, 30, 'pcs', 12),
  ('Chicken Siomai', 'siomai', 200, 150, 25, 'pcs', 8),
  ('Japanese Siomai', 'siomai', 150, 150, 20, 'pcs', 10),
  ('Sharkfin Siomai', 'siomai', 100, 30, 20, 'pcs', 10),
  ('Special Crab Siomai', 'siomai', 50, 25, 15, 'pcs', 12)
ON CONFLICT DO NOTHING;

-- Enable Row Level Security (optional but recommended)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE location_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Policies for public access (adjust based on your auth needs)
CREATE POLICY "Allow all for users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all for locations" ON locations FOR ALL USING (true);
CREATE POLICY "Allow all for location_history" ON location_history FOR ALL USING (true);
CREATE POLICY "Allow all for inventory" ON inventory FOR ALL USING (true);
CREATE POLICY "Allow all for sales" ON sales FOR ALL USING (true);
CREATE POLICY "Allow all for expenses" ON expenses FOR ALL USING (true);
CREATE POLICY "Allow all for suppliers" ON suppliers FOR ALL USING (true);
CREATE POLICY "Allow all for business_settings" ON business_settings FOR ALL USING (true);
CREATE POLICY "Allow all for user_preferences" ON user_preferences FOR ALL USING (true);

-- Enable realtime for tables (for live updates)
ALTER PUBLICATION supabase_realtime ADD TABLE locations;
ALTER PUBLICATION supabase_realtime ADD TABLE inventory;
ALTER PUBLICATION supabase_realtime ADD TABLE sales;
ALTER PUBLICATION supabase_realtime ADD TABLE expenses;
