# BCD SIOMAI - DATA DICTIONARY

**System:** Bacolod City Delivery (BCD) Siomai - Fleet Dispatch & Inventory Management
**Version:** 1.0
**Last Updated:** 2026-04-23
**Database:** Supabase (PostgreSQL)

---

## TABLE OF CONTENTS
1. [Users & Authentication](#users--authentication)
2. [Carts & Vehicles](#carts--vehicles)
3. [Inventory & Products](#inventory--products)
4. [Sales & Transactions](#sales--transactions)
5. [Dispatch & Reconciliation](#dispatch--reconciliation)
6. [Location Tracking](#location-tracking)
7. [Expenses](#expenses)
8. [Additional Tables](#additional-tables)
9. [Relationships & Constraints](#relationships--constraints)

---

## USERS & AUTHENTICATION

### Table: `users`
**Purpose:** Store user accounts, roles, authentication data
**Records:** Admin (1), Vendors (5-20)
**Primary Key:** user_id (UUID)
**Unique Keys:** email

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| user_id | UUID | NO | uuid_generate_v4() | Unique user identifier (Primary Key) |
| email | VARCHAR(255) | NO | - | Email address for login (UNIQUE) |
| password | VARCHAR(255) | NO | - | bcrypt hashed password (never store plain text) |
| password_salt | VARCHAR(255) | NO | - | Salt for password hashing |
| full_name | VARCHAR(255) | YES | NULL | User's full name |
| phone | VARCHAR(20) | YES | NULL | Phone number for notifications |
| role | ENUM | NO | 'vendor' | User role: 'admin' or 'vendor' |
| vendor_tier | VARCHAR(50) | YES | NULL | Vendor classification (gold, silver, bronze) |
| status | ENUM | NO | 'active' | Account status: 'active', 'inactive', 'suspended' |
| last_login | TIMESTAMP | YES | NULL | Last login timestamp |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Account creation timestamp |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp |
| deleted_at | TIMESTAMP | YES | NULL | Soft delete timestamp |

**Indexes:**
- PRIMARY KEY: user_id
- UNIQUE: email
- INDEX: role, status (for queries)
- INDEX: created_at (for sorting)

**Constraints:**
- email must be valid email format
- password minimum 8 characters
- role must be 'admin' or 'vendor'
- status must be active/inactive/suspended

---

## CARTS & VEHICLES

### Table: `carts`
**Purpose:** Store vendor cart/vehicle information
**Records:** 15-30 carts per vendor
**Primary Key:** cart_id (UUID)
**Foreign Keys:** vendor_id → users(user_id)

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| cart_id | UUID | NO | uuid_generate_v4() | Unique cart identifier (Primary Key) |
| vendor_id | UUID | NO | - | Reference to vendor owner (Foreign Key) |
| cart_number | VARCHAR(50) | NO | - | Physical cart number/plate (UNIQUE) |
| cart_name | VARCHAR(100) | YES | NULL | Custom cart name for identification |
| capacity_items | INT | NO | 100 | Maximum number of items cart can hold |
| capacity_weight_kg | DECIMAL(8,2) | YES | NULL | Maximum weight capacity in kg |
| current_location_lat | DECIMAL(10,8) | YES | NULL | Current latitude (cached) |
| current_location_lng | DECIMAL(11,8) | YES | NULL | Current longitude (cached) |
| current_quadrant | VARCHAR(10) | YES | NULL | Current grid quadrant (e.g., "Q0305") |
| status | ENUM | NO | 'active' | Cart status: 'active', 'inactive', 'maintenance', 'retired' |
| last_sync | TIMESTAMP | YES | NULL | Last data synchronization time |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Cart registration timestamp |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp |

**Indexes:**
- PRIMARY KEY: cart_id
- FOREIGN KEY: vendor_id
- UNIQUE: cart_number
- INDEX: status, vendor_id (for queries)

**Related Tables:**
- sales (cart_id) - Many sales transactions per cart
- dispatches (cart_id) - Many dispatch records
- locations (cart_id) - Many location tracking records

---

## INVENTORY & PRODUCTS

### Table: `inventory`
**Purpose:** Store product catalog and current stock levels
**Records:** 50-200 products
**Primary Key:** product_id (UUID)
**Unique Keys:** product_code (SKU)

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| product_id | UUID | NO | uuid_generate_v4() | Unique product identifier (Primary Key) |
| product_code | VARCHAR(50) | NO | - | SKU - Stock Keeping Unit (UNIQUE) |
| product_name | VARCHAR(255) | NO | - | Product name (e.g., "Hakao Fried Siomai") |
| description | TEXT | YES | NULL | Detailed product description |
| category | VARCHAR(100) | NO | 'siomai' | Product category: 'siomai', 'noodles', 'drinks', 'sides' |
| unit | VARCHAR(50) | NO | 'piece' | Unit of measurement: 'piece', 'pack', 'box', 'dozen' |
| unit_price | DECIMAL(10,2) | NO | - | Selling price per unit (in PHP) |
| cost_price | DECIMAL(10,2) | YES | NULL | Cost/wholesale price |
| current_stock | INT | NO | 0 | Current quantity in stock (updated in real-time) |
| min_stock_threshold | INT | NO | 20 | Minimum stock before reorder alert |
| reorder_quantity | INT | NO | 100 | Quantity to order when below threshold |
| reorder_supplier_id | UUID | YES | NULL | Preferred supplier for restocking |
| supplier_lead_time_days | INT | YES | 2 | Expected days for resupply |
| status | ENUM | NO | 'active' | Product status: 'active', 'discontinued', 'seasonal' |
| is_bestseller | BOOLEAN | NO | FALSE | Flag for popular items |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Product added date |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last stock update timestamp |

**Indexes:**
- PRIMARY KEY: product_id
- UNIQUE: product_code
- INDEX: category, status
- INDEX: current_stock, min_stock_threshold (for alerts)

**Triggers:**
- UPDATE current_stock when sales are recorded
- ALERT when stock < min_stock_threshold
- ARCHIVE product when discontinued

### Table: `suppliers`
**Purpose:** Store supplier information for restocking
**Records:** 5-10 suppliers
**Primary Key:** supplier_id (UUID)

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| supplier_id | UUID | NO | uuid_generate_v4() | Unique supplier identifier (Primary Key) |
| supplier_name | VARCHAR(255) | NO | - | Business name of supplier |
| contact_person | VARCHAR(255) | YES | NULL | Main contact person name |
| phone | VARCHAR(20) | YES | NULL | Contact phone number |
| email | VARCHAR(255) | YES | NULL | Contact email |
| address | TEXT | YES | NULL | Full supplier address |
| city | VARCHAR(100) | YES | NULL | City location |
| payment_terms | VARCHAR(100) | YES | NULL | Payment terms (e.g., "Net 30", "Cash on Delivery") |
| status | ENUM | NO | 'active' | Supplier status: 'active', 'inactive', 'blacklisted' |
| rating | DECIMAL(3,2) | YES | NULL | Supplier rating (1-5 stars) |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Supplier record creation date |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp |

**Indexes:**
- PRIMARY KEY: supplier_id
- INDEX: status
- INDEX: rating (for rankings)

---

## SALES & TRANSACTIONS

### Table: `sales`
**Purpose:** Record all sales transactions by vendors
**Records:** 100-500+ transactions/day
**Primary Key:** sale_id (UUID)
**Foreign Keys:** vendor_id, cart_id, product_id → users, carts, inventory

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| sale_id | UUID | NO | uuid_generate_v4() | Unique sale transaction ID (Primary Key) |
| vendor_id | UUID | NO | - | Vendor who made the sale (Foreign Key) |
| cart_id | UUID | NO | - | Cart used for the sale (Foreign Key) |
| dispatch_id | UUID | YES | NULL | Associated dispatch record (Foreign Key) |
| product_id | UUID | NO | - | Product sold (Foreign Key) |
| quantity_sold | INT | NO | - | Number of units sold |
| unit_price | DECIMAL(10,2) | NO | - | Price per unit at time of sale |
| total_amount | DECIMAL(12,2) | NO | - | quantity_sold × unit_price |
| payment_method | VARCHAR(50) | YES | NULL | Payment method: 'cash', 'card', 'wallet', 'credit' |
| customer_name | VARCHAR(255) | YES | NULL | Customer name (for reference) |
| customer_phone | VARCHAR(20) | YES | NULL | Customer phone (for delivery follow-up) |
| location_lat | DECIMAL(10,8) | YES | NULL | Where sale took place (latitude) |
| location_lng | DECIMAL(11,8) | YES | NULL | Where sale took place (longitude) |
| is_confirmed | BOOLEAN | NO | FALSE | Confirmation status (prevents double-counting) |
| notes | TEXT | YES | NULL | Additional notes about the transaction |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Sale timestamp (CRITICAL for reporting) |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp |

**Indexes:**
- PRIMARY KEY: sale_id
- FOREIGN KEYS: vendor_id, cart_id, product_id, dispatch_id
- INDEX: created_at (for daily reports)
- INDEX: vendor_id, created_at (for vendor sales tracking)
- INDEX: product_id (for inventory analysis)
- INDEX: is_confirmed (to find pending transactions)

**Constraints:**
- quantity_sold > 0
- unit_price >= 0
- total_amount = quantity_sold × unit_price
- created_at cannot be in future

**Triggers:**
- AFTER INSERT: Decrement inventory.current_stock by quantity_sold
- AFTER INSERT: CREATE associated dispatch_item record
- BEFORE INSERT: Validate cart_id belongs to vendor_id
- BEFORE UPDATE: Prevent modification of created_at

---

## DISPATCH & RECONCILIATION

### Table: `dispatches`
**Purpose:** Manage daily cart load-outs and tracking
**Records:** 30-60 dispatch records/day
**Primary Key:** dispatch_id (UUID)
**Foreign Keys:** cart_id, vendor_id → carts, users

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| dispatch_id | UUID | NO | uuid_generate_v4() | Unique dispatch record ID (Primary Key) |
| cart_id | UUID | NO | - | Cart being dispatched (Foreign Key) |
| vendor_id | UUID | NO | - | Vendor operating cart (Foreign Key) |
| dispatch_date | DATE | NO | CURRENT_DATE | Date of dispatch |
| dispatch_time | TIME | YES | NULL | Specific time of dispatch |
| admin_approver_id | UUID | YES | NULL | Admin who approved dispatch |
| status | ENUM | NO | 'pending' | Current state: 'pending', 'approved', 'dispatched', 'returned', 'reconciled', 'archived' |
| expected_return_time | DATETIME | YES | NULL | When vendor is expected to return |
| actual_return_time | DATETIME | YES | NULL | When vendor actually returned |
| total_expected_revenue | DECIMAL(12,2) | YES | NULL | Estimated revenue from dispatch |
| total_actual_revenue | DECIMAL(12,2) | YES | NULL | Actual revenue realized |
| revenue_variance | DECIMAL(12,2) | YES | NULL | Difference: expected - actual |
| variance_reason | VARCHAR(255) | YES | NULL | Reason for variance ('theft', 'damaged', 'spoilage', 'accounting_error', 'other') |
| notes | TEXT | YES | NULL | Admin notes or vendor notes |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Dispatch creation timestamp |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last status update |

**Indexes:**
- PRIMARY KEY: dispatch_id
- FOREIGN KEYS: cart_id, vendor_id
- INDEX: status, dispatch_date (for daily reports)
- INDEX: vendor_id (for vendor tracking)
- INDEX: created_at (for timeline queries)

**Status Flow:**
```
pending → approved → dispatched → returned → reconciled → archived
```

### Table: `dispatch_items`
**Purpose:** Track individual items loaded in dispatch and reconciliation details
**Records:** 500-1000+ records/day (multiple items per dispatch)
**Primary Key:** dispatch_item_id (UUID)
**Foreign Keys:** dispatch_id, product_id → dispatches, inventory

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| dispatch_item_id | UUID | NO | uuid_generate_v4() | Unique record ID (Primary Key) |
| dispatch_id | UUID | NO | - | Parent dispatch (Foreign Key) |
| product_id | UUID | NO | - | Product item (Foreign Key) |
| quantity_loaded | INT | NO | - | Qty given to vendor at start |
| quantity_sold | INT | YES | 0 | Qty confirmed sold by system |
| quantity_returned | INT | YES | 0 | Qty returned unsold |
| quantity_used_personal | INT | YES | 0 | Qty vendor used for personal/samples |
| quantity_lost | INT | YES | 0 | Qty lost/damaged (discrepancy) |
| expected_revenue | DECIMAL(12,2) | NO | - | quantity_loaded × unit_price |
| actual_revenue | DECIMAL(12,2) | YES | 0 | quantity_sold × unit_price |
| discrepancy_qty | INT | YES | NULL | quantity_loaded - (sold + returned + used + lost) |
| discrepancy_reason | VARCHAR(255) | YES | NULL | Reason for discrepancy |
| reconciliation_status | ENUM | YES | 'pending' | 'pending', 'verified', 'flagged', 'adjusted' |
| admin_notes | TEXT | YES | NULL | Admin review notes |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Record creation timestamp |
| reconciled_at | TIMESTAMP | YES | NULL | When reconciliation completed |

**Indexes:**
- PRIMARY KEY: dispatch_item_id
- FOREIGN KEYS: dispatch_id, product_id
- INDEX: dispatch_id (for per-dispatch reviews)
- INDEX: reconciliation_status (for pending reconciliation)

**Constraints:**
- Verify: quantity_sold + quantity_returned + quantity_used_personal + quantity_lost <= quantity_loaded
- expected_revenue = quantity_loaded × product.unit_price
- actual_revenue = quantity_sold × product.unit_price

---

## LOCATION TRACKING

### Table: `locations`
**Purpose:** Real-time GPS tracking of vendors/carts
**Records:** 10,000+ records/day (continuous streaming)
**Primary Key:** location_id (UUID)
**Foreign Keys:** vendor_id, cart_id → users, carts

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| location_id | UUID | NO | uuid_generate_v4() | Unique location record (Primary Key) |
| vendor_id | UUID | NO | - | Vendor sending location (Foreign Key) |
| cart_id | UUID | NO | - | Associated cart (Foreign Key) |
| latitude | DECIMAL(10,8) | NO | - | GPS latitude (-90 to +90) |
| longitude | DECIMAL(11,8) | NO | - | GPS longitude (-180 to +180) |
| accuracy_meters | FLOAT | YES | NULL | GPS accuracy radius in meters |
| altitude_meters | FLOAT | YES | NULL | Altitude/elevation in meters |
| speed_kmh | FLOAT | YES | NULL | Current speed in km/h |
| bearing_degrees | FLOAT | YES | NULL | Direction heading (0-360 degrees) |
| quadrant_code | VARCHAR(10) | NO | - | Calculated grid quadrant (e.g., "Q0305") |
| is_active | BOOLEAN | NO | TRUE | Whether tracking is currently active |
| timestamp | TIMESTAMP | NO | CURRENT_TIMESTAMP | When location was recorded |
| received_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | When server received data |
| sync_status | ENUM | YES | 'confirmed' | 'pending', 'confirmed', 'error', 'duplicate' |

**Indexes:**
- PRIMARY KEY: location_id
- FOREIGN KEYS: vendor_id, cart_id
- INDEX: timestamp (for querying recent locations)
- INDEX: vendor_id, timestamp (for tracking specific vendor)
- INDEX: quadrant_code, timestamp (for heatmaps)
- INDEX: cart_id, is_active (for live tracking)

**Purpose of Fields:**
- **quadrant_code:** For spatial indexing and batch queries (e.g., "how many carts in Q0305?")
- **accuracy_meters:** To assess GPS quality (ignore if > 30m)
- **speed_kmh, bearing_degrees:** For analytics (route optimization, efficiency)

**Data Retention:**
- Keep last 7 days in `locations` table
- Archive older data to `locations_archive` monthly
- Aggregate to `quadrant_heatmap_daily` for reporting

---

## EXPENSES

### Table: `expenses`
**Purpose:** Track operational expenses (gas, maintenance, supplies)
**Records:** 50-200 expense records/month
**Primary Key:** expense_id (UUID)
**Foreign Keys:** vendor_id → users

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| expense_id | UUID | NO | uuid_generate_v4() | Unique expense record (Primary Key) |
| vendor_id | UUID | NO | - | Vendor reporting expense (Foreign Key) |
| category | VARCHAR(100) | NO | - | Category: 'fuel', 'maintenance', 'supplies', 'delivery', 'other' |
| amount_php | DECIMAL(10,2) | NO | - | Amount in Philippine Peso |
| currency | VARCHAR(3) | NO | 'PHP' | Currency code (always PHP for now) |
| description | TEXT | NO | - | Detailed description of expense |
| receipt_url | VARCHAR(500) | YES | NULL | S3 path to receipt image |
| receipt_date | DATE | NO | - | Date of expense transaction |
| approval_status | ENUM | NO | 'pending' | 'pending', 'approved', 'rejected', 'reimbursed' |
| admin_approver_id | UUID | YES | NULL | Admin who approved reimbursement |
| approved_at | TIMESTAMP | YES | NULL | When approved |
| rejection_reason | TEXT | YES | NULL | If rejected, why |
| reimbursement_date | DATE | YES | NULL | When vendor received reimbursement |
| payment_method | VARCHAR(50) | YES | NULL | 'bank_transfer', 'cash', 'wallet_debit' |
| notes | TEXT | YES | NULL | Additional notes |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Submission timestamp |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp |

**Indexes:**
- PRIMARY KEY: expense_id
- FOREIGN KEY: vendor_id
- INDEX: approval_status (for pending reimbursements)
- INDEX: vendor_id, created_at (for vendor expense history)
- INDEX: category (for categorized reporting)

**Constraints:**
- amount_php > 0
- receipt_date cannot be in future
- category must be one of: fuel, maintenance, supplies, delivery, other

---

## ADDITIONAL TABLES

### Table: `dispatch_routes`
**Purpose:** Store optimized routes for dispatches
**Records:** 30-60 routes/day
**Primary Key:** route_id (UUID)
**Foreign Keys:** dispatch_id → dispatches

| Field | Type | Nullable | Default | Description |
|-------|------|----------|---------|-------------|
| route_id | UUID | NO | uuid_generate_v4() | Unique route ID (Primary Key) |
| dispatch_id | UUID | NO | - | Associated dispatch (Foreign Key) |
| waypoints | JSONB | NO | [] | Array of waypoints: [{lat, lng, order, name}, ...] |
| total_distance_km | DECIMAL(8,2) | YES | NULL | Total route distance in km |
| estimated_duration_minutes | INT | YES | NULL | Estimated completion time |
| actual_duration_minutes | INT | YES | NULL | Actual completion time |
| optimization_score | DECIMAL(3,2) | YES | 0 | Route efficiency (0-1, higher is better) |
| osrm_provider | VARCHAR(100) | YES | 'project-osrm' | Which OSRM provider was used |
| optimized_at | TIMESTAMP | YES | NULL | When route was optimized |
| created_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Route creation timestamp |
| updated_at | TIMESTAMP | NO | CURRENT_TIMESTAMP | Last update timestamp |

**Indexes:**
- PRIMARY KEY: route_id
- FOREIGN KEY: dispatch_id

---

## RELATIONSHIPS & CONSTRAINTS

### Foreign Key Relationships

```
users (user_id)
├── carts (vendor_id FK)
│   ├── sales (cart_id FK)
│   ├── dispatches (cart_id FK)
│   │   └── dispatch_items (dispatch_id FK)
│   │   └── dispatch_routes (dispatch_id FK)
│   └── locations (cart_id FK)
├── sales (vendor_id FK)
├── dispatches (vendor_id FK)
├── locations (vendor_id FK)
└── expenses (vendor_id FK)

inventory (product_id)
├── sales (product_id FK)
└── dispatch_items (product_id FK)

suppliers (supplier_id)
└── inventory (reorder_supplier_id FK)
```

### Key Constraints

| Table | Constraint | Details |
|-------|-----------|---------|
| users | UNIQUE(email) | One account per email |
| users | CHECK(role IN ('admin', 'vendor')) | Valid role values |
| carts | UNIQUE(cart_number) | Unique physical identifier |
| carts | FK vendor_id | Must exist in users table |
| inventory | UNIQUE(product_code) | SKU uniqueness |
| inventory | CHECK(unit_price >= 0) | Non-negative prices |
| inventory | CHECK(current_stock >= 0) | Non-negative stock |
| sales | CHECK(quantity_sold > 0) | Must sell at least 1 |
| sales | CHECK(total_amount = quantity_sold × unit_price) | Revenue calculation |
| dispatch_items | CHECK(discrepancy_qty = quantity_loaded - (sold + returned + used + lost)) | Math validation |
| locations | CHECK(-90 <= latitude <= 90) | Valid latitude range |
| locations | CHECK(-180 <= longitude <= 180) | Valid longitude range |
| expenses | CHECK(amount_php > 0) | Positive amounts |

---

## AUDIT & TIMESTAMPS

All tables include:
- **created_at:** AUTO-POPULATED to CURRENT_TIMESTAMP
- **updated_at:** AUTO-UPDATED to CURRENT_TIMESTAMP on any change
- **deleted_at:** (Optional) For soft-delete functionality

### Soft Delete Strategy
Tables with soft delete support `deleted_at` field:
- users
- carts
- inventory
- dispatches

Query pattern: `WHERE deleted_at IS NULL` to exclude deleted records

---

## DATA TYPES & RANGES

| Type | Range/Size | Example |
|------|-----------|---------|
| UUID | 36 characters | 550e8400-e29b-41d4-a716-446655440000 |
| VARCHAR(n) | n characters | 'John Doe', 'CART-001' |
| TEXT | Up to 2GB | Long descriptions, notes |
| INT | -2.1B to +2.1B | 100, 5000 |
| DECIMAL(p,s) | p digits, s decimal places | 1234.56 (p=6, s=2) |
| FLOAT | 32-bit floating point | 9.753 |
| BOOLEAN | TRUE/FALSE | TRUE, FALSE |
| DATE | YYYY-MM-DD | 2026-04-23 |
| TIME | HH:MM:SS | 14:30:45 |
| TIMESTAMP | YYYY-MM-DD HH:MM:SS | 2026-04-23 14:30:45Z |
| ENUM | Predefined values | 'admin', 'pending', 'active' |
| JSONB | JSON-ified binary | {"lat": 14.5, "lng": 120.9} |

---

## EXAMPLE QUERIES

### Get today's sales summary
```sql
SELECT
  vendor_id,
  SUM(total_amount) as total_revenue,
  COUNT(*) as transaction_count,
  COUNT(DISTINCT product_id) as unique_products
FROM sales
WHERE DATE(created_at) = CURRENT_DATE
  AND is_confirmed = TRUE
GROUP BY vendor_id
ORDER BY total_revenue DESC;
```

### Find discrepancies in dispatch
```sql
SELECT
  di.dispatch_id,
  di.product_id,
  i.product_name,
  di.quantity_loaded,
  (di.quantity_sold + di.quantity_returned + di.quantity_used_personal + di.quantity_lost) as accounted_qty,
  di.discrepancy_qty
FROM dispatch_items di
JOIN inventory i ON di.product_id = i.product_id
WHERE di.reconciliation_status = 'flagged'
  AND di.discrepancy_qty != 0;
```

### Real-time vendor locations
```sql
SELECT DISTINCT ON (l.vendor_id)
  l.vendor_id,
  u.full_name,
  l.latitude,
  l.longitude,
  l.quadrant_code,
  l.speed_kmh,
  l.timestamp
FROM locations l
JOIN users u ON l.vendor_id = u.user_id
WHERE l.timestamp > NOW() - INTERVAL '5 minutes'
  AND l.is_active = TRUE
ORDER BY l.vendor_id, l.timestamp DESC;
```

### Low stock alert
```sql
SELECT
  product_id,
  product_name,
  current_stock,
  min_stock_threshold,
  reorder_quantity
FROM inventory
WHERE current_stock < min_stock_threshold
  AND status = 'active'
ORDER BY current_stock ASC;
```

---

## BACKUP & RECOVERY

- **Backup Frequency:** Daily at 2:00 AM UTC
- **Retention:** 30 days of backups
- **Recovery Point:** Point-in-time recovery available
- **Testing:** Monthly restore drills

---

## VERSION HISTORY

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-04-23 | Initial data dictionary |

---

**Last Updated:** 2026-04-23
**Next Review:** 2026-05-23
