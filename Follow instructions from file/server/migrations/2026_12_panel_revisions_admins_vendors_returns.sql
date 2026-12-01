-- ============================================================================
-- BCD Siomai Panel Approval Revisions — Database Migration
-- 1. Separate `users` into two dedicated tables: `admins` and `vendors`
-- 2. Add dedicated `returns` table storing vendor_name & cart_id per returned item
-- Field sizes are intentionally compact per Data Dictionary specifications.
-- Safe to run multiple times (idempotent).
-- ============================================================================

-- 1. Create `admins` table
CREATE TABLE IF NOT EXISTS public.admins (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(60) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  initials VARCHAR(4),
  title VARCHAR(40) DEFAULT 'Business Owner',
  phone VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create `vendors` table
CREATE TABLE IF NOT EXISTS public.vendors (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(60) UNIQUE NOT NULL,
  password VARCHAR(100) NOT NULL,
  initials VARCHAR(4),
  title VARCHAR(40) DEFAULT 'Food Cart Vendor',
  phone VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Migrate existing accounts from `users` into `admins` and `vendors`
INSERT INTO public.admins (id, name, email, password, initials, title, phone)
SELECT id, LEFT(name, 50), LEFT(email, 60), LEFT(password, 100), LEFT(COALESCE(initials, ''), 4), LEFT(COALESCE(title, 'Business Owner'), 40), LEFT(COALESCE(phone, ''), 20)
FROM public.users
WHERE LOWER(role) = 'admin'
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.vendors (id, name, email, password, initials, title, phone)
SELECT id, LEFT(name, 50), LEFT(email, 60), LEFT(password, 100), LEFT(COALESCE(initials, ''), 4), LEFT(COALESCE(title, 'Food Cart Vendor'), 40), LEFT(COALESCE(phone, ''), 20)
FROM public.users
WHERE LOWER(role) = 'vendor'
ON CONFLICT (email) DO NOTHING;

-- Sync serial sequences so new inserts never collide with migrated IDs
SELECT setval(pg_get_serial_sequence('public.admins', 'id'), COALESCE((SELECT MAX(id) FROM public.admins), 1), true);
SELECT setval(pg_get_serial_sequence('public.vendors', 'id'), COALESCE((SELECT MAX(id) FROM public.vendors), 1), true);

-- 4. Create dedicated `returns` table (tracks vendor_name & cart_id per returned item)
CREATE TABLE IF NOT EXISTS public.returns (
  id SERIAL PRIMARY KEY,
  dispatch_id INTEGER,
  cart_id INTEGER,
  cart_name VARCHAR(30),
  vendor_id INTEGER,
  vendor_name VARCHAR(50),
  inventory_id INTEGER,
  item_name VARCHAR(50) NOT NULL,
  quantity_returned INTEGER NOT NULL DEFAULT 0,
  quantity_wastage INTEGER NOT NULL DEFAULT 0,
  destination VARCHAR(60) DEFAULT 'Commissary FIFO Storage',
  return_date DATE DEFAULT CURRENT_DATE,
  notes VARCHAR(150),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_returns_cart_id ON public.returns(cart_id);
CREATE INDEX IF NOT EXISTS idx_returns_vendor_id ON public.returns(vendor_id);
CREATE INDEX IF NOT EXISTS idx_returns_return_date ON public.returns(return_date);

-- 5. Backfill historical returned items from `dispatch_items` + `dispatches`
INSERT INTO public.returns (
  dispatch_id, cart_id, cart_name, vendor_id, vendor_name,
  inventory_id, item_name, quantity_returned, quantity_wastage,
  destination, return_date, notes
)
SELECT
  d.id,
  d.cart_id,
  LEFT(COALESCE(d.cart_name, 'Cart #' || COALESCE(d.cart_id::text, '')), 30),
  d.vendor_id,
  LEFT(COALESCE(d.vendor_name, v.name, 'Unassigned Vendor'), 50),
  di.inventory_id,
  LEFT(di.item_name, 50),
  COALESCE(di.quantity_returned, 0),
  COALESCE(di.quantity_wastage, 0),
  LEFT(COALESCE(d.leftover_destination, 'Commissary FIFO Storage'), 60),
  COALESCE(d.dispatch_date::date, CURRENT_DATE),
  LEFT(COALESCE(d.notes, 'Backfilled from shift return'), 150)
FROM public.dispatch_items di
JOIN public.cart_dispatches d ON d.id = di.dispatch_id
LEFT JOIN public.vendors v ON v.id = d.vendor_id
WHERE COALESCE(di.quantity_returned, 0) > 0
  AND NOT EXISTS (
    SELECT 1 FROM public.returns r
    WHERE r.dispatch_id = d.id AND r.item_name = LEFT(di.item_name, 50)
  );
