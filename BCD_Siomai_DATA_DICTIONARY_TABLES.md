# BCD SIOMAI - DATA DICTIONARY (TABLE FORMAT)

**System:** Bacolod City Delivery (BCD) Siomai - Fleet Dispatch & Inventory Management
**Version:** 1.0
**Last Updated:** 2026-04-28
**Database:** Supabase (PostgreSQL)

---

## TABLE I: Users Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| user_id | UUID | Alphanumeric | 36 | Unique user identifier (Primary Key) | 550e8400-e29b-41d4-a716-446655440000 |
| email | VARCHAR | String | 255 | Email address for login (UNIQUE) | john.doe@example.com |
| password | VARCHAR | String (Hashed) | 255 | bcrypt hashed password | $2b$10$abcd1234... |
| full_name | VARCHAR | String | 255 | User's full name | John Doe |
| phone | VARCHAR | String | 20 | Phone number for notifications | +63-917-123-4567 |
| role | ENUM | String | 10 | User role: 'admin' or 'vendor' | admin |
| vendor_tier | VARCHAR | String | 50 | Vendor classification (gold, silver, bronze) | gold |
| status | ENUM | String | 15 | Account status: active, inactive, suspended | active |
| last_login | TIMESTAMP | DateTime | - | Last login timestamp | 2026-04-28 14:30:45 |
| created_at | TIMESTAMP | DateTime | - | Account creation timestamp | 2026-01-15 09:00:00 |
| updated_at | TIMESTAMP | DateTime | - | Last update timestamp | 2026-04-28 10:00:00 |

---

## TABLE II: Inventory (Products) Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| product_id | UUID | Alphanumeric | 36 | Unique product identifier (Primary Key) | 123e4567-e89b-12d3-a456-426614174000 |
| product_code | VARCHAR | String (SKU) | 50 | Stock Keeping Unit (UNIQUE) | SKU-HAK-001 |
| product_name | VARCHAR | String | 255 | Product name | Hakao Fried Siomai |
| description | TEXT | String | 2000 | Detailed product description | Fried siomai with tasty hakao filling |
| category | VARCHAR | String | 100 | Product category: siomai, noodles, drinks, sides | siomai |
| unit | VARCHAR | String | 50 | Unit of measurement: piece, pack, box, dozen | piece |
| unit_price | DECIMAL | Numeric | 10,2 | Selling price per unit (PHP) | 8.00 |
| cost_price | DECIMAL | Numeric | 10,2 | Cost/wholesale price | 4.50 |
| current_stock | INT | Numeric | 11 | Current quantity in stock | 250 |
| min_stock_threshold | INT | Numeric | 11 | Reorder threshold | 50 |
| reorder_quantity | INT | Numeric | 11 | Quantity to order when below threshold | 500 |
| status | ENUM | String | 15 | Product status: active, discontinued, seasonal | active |
| is_bestseller | BOOLEAN | Boolean | 1 | Popular items flag | True |
| created_at | TIMESTAMP | DateTime | - | Product added date | 2026-01-20 08:00:00 |
| updated_at | TIMESTAMP | DateTime | - | Last stock update timestamp | 2026-04-28 12:30:00 |

---

## TABLE III: Sales Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| sale_id | UUID | Alphanumeric | 36 | Unique sale transaction ID (Primary Key) | 789a1234-5678-90ab-cdef-1234567890ab |
| vendor_id | UUID | Alphanumeric | 36 | Vendor who made the sale (FK) | 550e8400-e29b-41d4-a716-446655440000 |
| cart_id | UUID | Alphanumeric | 36 | Cart used for the sale (FK) | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 |
| dispatch_id | UUID | Alphanumeric | 36 | Associated dispatch record (FK) | d1e2f3g4-h5i6-78j9-k0l1-m2n3o4p5q6r7 |
| product_id | UUID | Alphanumeric | 36 | Product sold (FK) | 123e4567-e89b-12d3-a456-426614174000 |
| quantity_sold | INT | Numeric | 11 | Number of units sold | 10 |
| unit_price | DECIMAL | Numeric | 10,2 | Price per unit at time of sale | 8.00 |
| total_amount | DECIMAL | Numeric | 12,2 | Revenue (qty × price) | 80.00 |
| payment_method | VARCHAR | String | 50 | Payment method: cash, card, wallet, credit | cash |
| customer_name | VARCHAR | String | 255 | Customer name | Maria Santos |
| customer_phone | VARCHAR | String | 20 | Customer phone | +63-917-987-6543 |
| location_lat | DECIMAL | Numeric | 10,8 | Sale location latitude | 14.567890 |
| location_lng | DECIMAL | Numeric | 11,8 | Sale location longitude | 120.987654 |
| is_confirmed | BOOLEAN | Boolean | 1 | Confirmation status | True |
| notes | TEXT | String | 500 | Additional transaction notes | Customer ordered extra sauce |
| created_at | TIMESTAMP | DateTime | - | Sale timestamp (CRITICAL for reporting) | 2026-04-28 10:15:30 |
| updated_at | TIMESTAMP | DateTime | - | Last update timestamp | 2026-04-28 10:15:30 |

---

## TABLE IV: Carts Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| cart_id | UUID | Alphanumeric | 36 | Unique cart identifier (Primary Key) | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 |
| vendor_id | UUID | Alphanumeric | 36 | Reference to vendor owner (FK) | 550e8400-e29b-41d4-a716-446655440000 |
| cart_number | VARCHAR | String | 50 | Physical cart number/plate (UNIQUE) | CART-001 |
| cart_name | VARCHAR | String | 100 | Custom cart name | Main Cart - Downtown |
| capacity_items | INT | Numeric | 11 | Maximum items cart can hold | 500 |
| capacity_weight_kg | DECIMAL | Numeric | 8,2 | Maximum weight capacity in kg | 50.00 |
| current_location_lat | DECIMAL | Numeric | 10,8 | Current latitude (cached) | 14.567890 |
| current_location_lng | DECIMAL | Numeric | 11,8 | Current longitude (cached) | 120.987654 |
| current_quadrant | VARCHAR | String | 10 | Current grid quadrant | Q0305 |
| status | ENUM | String | 15 | Cart status: active, inactive, maintenance, retired | active |
| last_sync | TIMESTAMP | DateTime | - | Last data synchronization time | 2026-04-28 14:30:45 |
| created_at | TIMESTAMP | DateTime | - | Cart registration timestamp | 2026-02-01 08:00:00 |
| updated_at | TIMESTAMP | DateTime | - | Last update timestamp | 2026-04-28 14:30:45 |

---

## TABLE V: Dispatches Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| dispatch_id | UUID | Alphanumeric | 36 | Unique dispatch record ID (Primary Key) | d1e2f3g4-h5i6-78j9-k0l1-m2n3o4p5q6r7 |
| cart_id | UUID | Alphanumeric | 36 | Cart being dispatched (FK) | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 |
| vendor_id | UUID | Alphanumeric | 36 | Vendor operating cart (FK) | 550e8400-e29b-41d4-a716-446655440000 |
| dispatch_date | DATE | Date | - | Date of dispatch | 2026-04-28 |
| dispatch_time | TIME | Time | - | Specific time of dispatch | 08:30:00 |
| admin_approver_id | UUID | Alphanumeric | 36 | Admin who approved dispatch | 123admin-uuid-here |
| status | ENUM | String | 15 | Current state: pending, approved, dispatched, returned, reconciled, archived | pending |
| expected_return_time | DATETIME | DateTime | - | When vendor is expected to return | 2026-04-28 17:00:00 |
| actual_return_time | DATETIME | DateTime | - | When vendor actually returned | 2026-04-28 16:45:00 |
| total_expected_revenue | DECIMAL | Numeric | 12,2 | Estimated revenue from dispatch | 1500.00 |
| total_actual_revenue | DECIMAL | Numeric | 12,2 | Actual revenue realized | 1485.50 |
| revenue_variance | DECIMAL | Numeric | 12,2 | Difference: expected - actual | 14.50 |
| variance_reason | VARCHAR | String | 255 | Reason for variance: theft, damaged, spoilage, accounting_error, other | damaged |
| notes | TEXT | String | 1000 | Admin or vendor notes | 2 items damaged during transport |
| created_at | TIMESTAMP | DateTime | - | Dispatch creation timestamp | 2026-04-28 08:00:00 |
| updated_at | TIMESTAMP | DateTime | - | Last status update | 2026-04-28 16:45:00 |

**Status Flow:** pending → approved → dispatched → returned → reconciled → archived

---

## TABLE VI: Dispatch Items Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| dispatch_item_id | UUID | Alphanumeric | 36 | Unique record ID (Primary Key) | di-1234-5678-90ab-cdef |
| dispatch_id | UUID | Alphanumeric | 36 | Parent dispatch (FK) | d1e2f3g4-h5i6-78j9-k0l1-m2n3o4p5q6r7 |
| product_id | UUID | Alphanumeric | 36 | Product item (FK) | 123e4567-e89b-12d3-a456-426614174000 |
| quantity_loaded | INT | Numeric | 11 | Qty given to vendor at start | 100 |
| quantity_sold | INT | Numeric | 11 | Qty confirmed sold by system | 95 |
| quantity_returned | INT | Numeric | 11 | Qty returned unsold | 3 |
| quantity_used_personal | INT | Numeric | 11 | Qty used for personal/samples | 1 |
| quantity_lost | INT | Numeric | 11 | Qty lost/damaged (discrepancy) | 1 |
| expected_revenue | DECIMAL | Numeric | 12,2 | quantity_loaded × unit_price | 800.00 |
| actual_revenue | DECIMAL | Numeric | 12,2 | quantity_sold × unit_price | 760.00 |
| discrepancy_qty | INT | Numeric | 11 | quantity_loaded - (sold + returned + used + lost) | 0 |
| discrepancy_reason | VARCHAR | String | 255 | Reason for discrepancy | None |
| reconciliation_status | ENUM | String | 15 | Status: pending, verified, flagged, adjusted | verified |
| admin_notes | TEXT | String | 500 | Admin review notes | All items accounted for |
| created_at | TIMESTAMP | DateTime | - | Record creation timestamp | 2026-04-28 08:00:00 |
| reconciled_at | TIMESTAMP | DateTime | - | When reconciliation completed | 2026-04-28 17:30:00 |

---

## TABLE VII: Locations (GPS Tracking) Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| location_id | UUID | Alphanumeric | 36 | Unique location record (Primary Key) | l1m2n3o4-p5q6-78r9-s0t1-u2v3w4x5y6z7 |
| vendor_id | UUID | Alphanumeric | 36 | Vendor sending location (FK) | 550e8400-e29b-41d4-a716-446655440000 |
| cart_id | UUID | Alphanumeric | 36 | Associated cart (FK) | a1b2c3d4-e5f6-47g8-h9i0-j1k2l3m4n5o6 |
| latitude | DECIMAL | Numeric | 10,8 | GPS latitude (-90 to +90) | 14.567890 |
| longitude | DECIMAL | Numeric | 11,8 | GPS longitude (-180 to +180) | 120.987654 |
| accuracy_meters | FLOAT | Numeric | - | GPS accuracy radius in meters | 8.5 |
| altitude_meters | FLOAT | Numeric | - | Altitude/elevation in meters | 45.3 |
| speed_kmh | FLOAT | Numeric | - | Current speed in km/h | 25.3 |
| bearing_degrees | FLOAT | Numeric | - | Direction heading (0-360 degrees) | 145.6 |
| quadrant_code | VARCHAR | String | 10 | Calculated grid quadrant | Q0305 |
| is_active | BOOLEAN | Boolean | 1 | Tracking active flag | True |
| timestamp | TIMESTAMP | DateTime | - | When location was recorded | 2026-04-28 14:30:45 |
| received_at | TIMESTAMP | DateTime | - | When server received data | 2026-04-28 14:30:47 |
| sync_status | ENUM | String | 15 | Status: pending, confirmed, error, duplicate | confirmed |

---

## TABLE VIII: Expenses Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| expense_id | UUID | Alphanumeric | 36 | Unique expense record (Primary Key) | e1x2p3e4-n5s6-78e9-a0b1-c2d3e4f5g6h7 |
| vendor_id | UUID | Alphanumeric | 36 | Vendor reporting expense (FK) | 550e8400-e29b-41d4-a716-446655440000 |
| category | VARCHAR | String | 100 | Category: fuel, maintenance, supplies, delivery, other | fuel |
| amount_php | DECIMAL | Numeric | 10,2 | Amount in Philippine Peso | 500.00 |
| currency | VARCHAR | String | 3 | Currency code | PHP |
| description | TEXT | String | 2000 | Detailed description | Gasoline for morning route |
| receipt_url | VARCHAR | String | 500 | S3 path to receipt image | s3://bcd-bucket/receipts/exp-001.jpg |
| receipt_date | DATE | Date | - | Date of expense transaction | 2026-04-28 |
| approval_status | ENUM | String | 15 | Status: pending, approved, rejected, reimbursed | pending |
| admin_approver_id | UUID | Alphanumeric | 36 | Admin who approved (FK) | 123admin-uuid-here |
| approved_at | TIMESTAMP | DateTime | - | When approved | 2026-04-28 15:00:00 |
| rejection_reason | TEXT | String | 500 | If rejected, why | N/A |
| reimbursement_date | DATE | Date | - | When vendor received reimbursement | N/A |
| payment_method | VARCHAR | String | 50 | Method: bank_transfer, cash, wallet_debit | bank_transfer |
| notes | TEXT | String | 500 | Additional notes | Fuel for downtown route |
| created_at | TIMESTAMP | DateTime | - | Submission timestamp | 2026-04-28 10:30:00 |
| updated_at | TIMESTAMP | DateTime | - | Last update timestamp | 2026-04-28 15:00:00 |

---

## TABLE IX: Suppliers Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| supplier_id | UUID | Alphanumeric | 36 | Unique supplier identifier (Primary Key) | s1u2p3p4-l5i6-78e9-r0s1-u2p3p4l5i6e7 |
| supplier_name | VARCHAR | String | 255 | Business name of supplier | Quality Food Suppliers Inc. |
| contact_person | VARCHAR | String | 255 | Main contact person name | Mr. Ramon Cruz |
| phone | VARCHAR | String | 20 | Contact phone number | +63-924-567-8901 |
| email | VARCHAR | String | 255 | Contact email | ramon@qualityfood.com.ph |
| address | TEXT | String | 500 | Full supplier address | 123 Industrial Ave, Bacolod |
| city | VARCHAR | String | 100 | City location | Bacolod |
| payment_terms | VARCHAR | String | 100 | Payment terms | Net 30 |
| status | ENUM | String | 15 | Status: active, inactive, blacklisted | active |
| rating | DECIMAL | Numeric | 3,2 | Supplier rating (1-5 stars) | 4.50 |
| created_at | TIMESTAMP | DateTime | - | Supplier record creation date | 2025-12-15 09:00:00 |
| updated_at | TIMESTAMP | DateTime | - | Last update timestamp | 2026-04-28 10:00:00 |

---

## TABLE X: Dispatch Routes Table

| Field Name | Data Type | Data Format | Field Size | Description | Example |
|------------|-----------|------------|-----------|-------------|---------|
| route_id | UUID | Alphanumeric | 36 | Unique route ID (Primary Key) | r1o2u3t4-e5i6-78d9-a0b1-c2d3e4f5g6h7 |
| dispatch_id | UUID | Alphanumeric | 36 | Associated dispatch (FK) | d1e2f3g4-h5i6-78j9-k0l1-m2n3o4p5q6r7 |
| waypoints | JSONB | JSON | - | Array of waypoints: [{lat, lng, order, name}] | [{"lat": 14.56, "lng": 120.98, "order": 1, "name": "Stop 1"}] |
| total_distance_km | DECIMAL | Numeric | 8,2 | Total route distance in km | 25.50 |
| estimated_duration_minutes | INT | Numeric | 11 | Estimated completion time | 120 |
| actual_duration_minutes | INT | Numeric | 11 | Actual completion time | 115 |
| optimization_score | DECIMAL | Numeric | 3,2 | Route efficiency (0-1, higher is better) | 0.85 |
| osrm_provider | VARCHAR | String | 100 | Which OSRM provider was used | project-osrm |
| optimized_at | TIMESTAMP | DateTime | - | When route was optimized | 2026-04-28 08:15:00 |
| created_at | TIMESTAMP | DateTime | - | Route creation timestamp | 2026-04-28 08:00:00 |
| updated_at | TIMESTAMP | DateTime | - | Last update timestamp | 2026-04-28 17:30:00 |

---

## DATA TYPES & RANGES

| Type | Range/Size | Example |
|------|-----------|---------|
| UUID | 36 characters | 550e8400-e29b-41d4-a716-446655440000 |
| VARCHAR(n) | n characters | 'John Doe', 'CART-001' |
| TEXT | Up to 2GB | Long descriptions, notes |
| INT | -2.1B to +2.1B | 100, 5000 |
| DECIMAL(p,s) | p digits, s decimal places | 1234.56 (p=6, s=2) |
| FLOAT | 32-bit floating point | 9.753, 25.3 |
| BOOLEAN | TRUE/FALSE | True, False |
| DATE | YYYY-MM-DD | 2026-04-28 |
| TIME | HH:MM:SS | 14:30:45 |
| TIMESTAMP | YYYY-MM-DD HH:MM:SS | 2026-04-28 14:30:45Z |
| ENUM | Predefined values | 'admin', 'pending', 'active' |
| JSONB | JSON-ified binary | {"lat": 14.5, "lng": 120.9} |

---

## QUADRANT GRID SYSTEM

**Coverage:** Bacolod City, Negros Occidental, Philippines
**Bounds:** 14.3°N - 14.8°N, 120.8°E - 121.3°E
**Cell Size:** 0.1° (~1.1km × 1.15km)
**Format:** Q{row:2d}{col:2d} (e.g., Q0305)
**Usage:** Spatial indexing, map heatmaps, batch queries

---

**Last Updated:** 2026-04-28
**Next Review:** 2026-05-28
