# SIOMIACA Operational Framework
## Siomai Cart Management & Allocation System

**System Type:** Real-time Fleet Dispatch & Inventory Management Platform
**Architecture:** Client-Server (React + Express + Supabase + Socket.io)
**Geography:** Bacolod City, Negros Occidental, Philippines
**Users:** Admin (Manager) & Vendors (Cart Operators)
**Last Updated:** 2026-04-23

---

## 1. SYSTEM OVERVIEW

### 1.1 Purpose
SIOMIACA is a comprehensive dispatch and inventory management system designed for managing a fleet of Siomai (pork dumpling) carts operating in Bacolod City. The system enables:
- Real-time location tracking of vendor carts
- Inventory management and low-stock notifications
- Sales transaction recording
- Dispatch optimization and reconciliation
- Performance reporting and demand forecasting

### 1.2 Key Features
| Feature | Description | Users |
|---------|-------------|-------|
| **Live Map** | Real-time GPS tracking with quadrant grid overlay | Admin |
| **Sales Entry** | Quick transaction recording with offline support | Vendor, Admin |
| **Inventory Management** | Stock tracking, reorder thresholds, low-stock alerts | Admin, Vendor |
| **Dispatch Management** | Cart load-outs, route optimization, reconciliation | Admin, Vendor |
| **Reports & Forecasting** | KPI dashboards, daily summaries, demand predictions | Admin |
| **Location History** | Spatial indexing by quadrant, audit trail | Admin |

### 1.3 User Roles
```
┌─────────────────────────────────────────────────────────────┐
│ ADMIN (Owner/Manager)                                       │
├─────────────────────────────────────────────────────────────┤
│ • Full system access                                         │
│ • Dashboard: All vendors' metrics                            │
│ • Dispatch approvals & reconciliation                        │
│ • Inventory & supplier management                            │
│ • Reports, forecasting, expense tracking                     │
│ • User and role management                                   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ VENDOR (Cart Operator)                                       │
├─────────────────────────────────────────────────────────────┤
│ • Personal dashboard (own metrics only)                      │
│ • Sales entry & transaction recording                        │
│ • Dispatch acceptance & item management                      │
│ • Real-time GPS location streaming                           │
│ • View own routes only                                       │
│ • Cannot approve dispatches or view other vendors' data      │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. DFD LEVEL 1: PROCESSES & DATA FLOWS

### 2.1 Five Core Processes

#### **P1: Manage User Access & Authentication**
**Responsibility:** User credential validation, JWT token issuance, session management, RBAC enforcement

| Input | Processing | Output | Data Stores |
|-------|-----------|--------|-------------|
| User Credentials (email, password) | Validate credentials | JWT token + HttpOnly cookie | D1: User Profiles |
| User Setup (new account) | Hash password (bcrypt) | Auth status | Session state |
| | Issue JWT token | User profile details | |
| | Set RBAC permissions | Account access level | |

**WebSocket Events:**
- `auth:login` - Credentials received
- `auth:logout` - Session terminated
- `auth:refresh` - Token renewal

**Error Handling:**
- Invalid credentials → 401 Unauthorized
- Expired token → Redirect to login
- Invalid role → 403 Forbidden

---

#### **P2: Process Sales & Update Inventory**
**Responsibility:** Sale transaction recording, inventory stock updates, low-stock alerts, supplier coordination

| Input | Processing | Output | Data Stores |
|-------|-----------|--------|-------------|
| Sales Entries (date, qty, product, total) | Record transaction | Calculated total | D2: Sales & Inventory |
| Pricing updates (from admin) | Deduct items from inventory | Deducted items | D3: Supplier Catalog |
| Product/category data | Update stock levels | Inventory notifications | |
| | Trigger low-stock alerts | Updated inventory records | |
| | Validate against dispatch allocation | Reconciliation data | |

**WebSocket Events:**
- `inventory:created` - New product added
- `inventory:updated` - Stock level changed
- `inventory:low_stock` - Alert threshold reached
- `sales:created` - Transaction recorded
- `sales:deleted` - Transaction reversed

**Business Rules:**
- Low-stock threshold defined per product (reorder_level)
- Sales cannot exceed dispatch allocation
- Inventory is FIFO-based for cost calculation
- Stock updates broadcast to all connected users

---

#### **P3: Manage Dispatches & Locations**
**Responsibility:** Dispatch lifecycle management, cart load-outs, route optimization, reconciliation

| Input | Processing | Output | Data Stores |
|-------|-----------|--------|-------------|
| Dispatch approvals (admin) | Create dispatch record | Dispatch documents | D2: Inventory |
| Cart load-out requests | Allocate items to vendor | Dispatch items assigned | D4: Dispatch Logs |
| Location updates (vendor GPS) | Generate optimize routes (OSRM) | Optimized routes | D5: Location History |
| Dispatch lifecycle events | Track status transitions | Expected vs. actual revenue | D6: Quadrant Cache |
| Reconciliation requests | Reconcile items (sold/returned/used) | Reconciliation report | |
| | Archive completed dispatches | Dispatch history | |

**Dispatch Lifecycle:**
```
Pending → Dispatched → In Progress → Returned → Reconciled → Archived
```

**Status Transitions:**
- **Pending** → Admin approves → **Dispatched**
- **Dispatched** → Vendor receives → **In Progress**
- **In Progress** → Vendor returns → **Returned**
- **Returned** → Items reconciled → **Reconciled**
- **Reconciled** → Auto-archive (24h) → **Archived**

**Reconciliation Formula:**
```
Expected Revenue = SUM(qty_out × unit_price)
Actual Revenue = SUM(qty_sold × unit_price)
Discrepancy = Expected - Actual
Status = "Reconciled" if |Discrepancy| ≤ Threshold else "Review Required"
```

**WebSocket Events:**
- `dispatch:created` - New dispatch issued
- `dispatch:updated` - Status changed
- `dispatch:returned` - Items returned
- `dispatch:reconciled` - Reconciliation complete
- `dispatch:archived` - Dispatch archived

---

#### **P4: Real-time Location Tracking & Quadrant Grid Monitoring**
**Responsibility:** GPS tracking, quadrant assignment, live map updates, location analytics

| Input | Processing | Output | Data Stores |
|-------|-----------|--------|-------------|
| GPS coordinates (vendor mobile) | Update live location | Location updates | D5: Location History |
| Location timestamps | Calculate quadrant key | Quadrant assignments | D6: Quadrant Cache |
| Route assignment | Filter by bounds | Location history log | |
| | Broadcast via WebSocket | Active vendor list | |
| | Maintain location audit trail | Map heatmap data | |

**Quadrant Grid Configuration:**
```
Geographic Bounds:  14.3°N - 14.8°N (Latitude)
                   120.8°E - 121.3°E (Longitude)
Cell Size:          0.1° (~1.1km × 1.15km per cell)
Total Cells:        10 × 10 = 100 quadrants
Quadrant Key:       Q{row:2d}{col:2d} (e.g., Q0305)
```

**Quadrant Calculation:**
```python
row = floor((lat - 14.3) / 0.1), clamped to 0-9
col = floor((lng - 120.8) / 0.1), clamped to 0-9
quadrant_key = f"Q{row:02d}{col:02d}"
```

**Location Update Frequency:**
- Vendor streams GPS: Every 5-10 seconds (configurable)
- Admin receives updates: Real-time via WebSocket
- Location history logged: Every update for audit trail

**WebSocket Events:**
- `location:update` - GPS coordinate received
- `location:quadrant_changed` - Vendor moved to new quadrant
- `location:out_of_bounds` - Vendor outside service area
- `location:history_log` - Location recorded

---

#### **P5: Generate Reports & Forecasting**
**Responsibility:** KPI calculation, performance analytics, demand forecasting, daily summaries

| Input | Processing | Output | Data Stores |
|-------|-----------|--------|-------------|
| Aggregated sales data | Calculate KPIs | Daily summaries | D2: Sales & Inventory |
| Inventory levels | Compute revenue metrics | Deployment history | D4: Deployment Logs |
| Dispatch history | Predict demand trends | Forecasts | D5: Location History |
| Location data | Generate vendor reports | Performance dashboards | |
| Expense records | Create forecasting model | Reorder recommendations | |

**KPIs Generated:**
```
Sales Dashboard:
  - Today's total sales (all vendors vs. per vendor)
  - Transaction count & average transaction value
  - Revenue by product category
  - Payment type breakdown (cash, credit, etc.)

Inventory Dashboard:
  - Current stock levels per product
  - Low-stock items (below reorder_level)
  - Stock utilization rate (sold / dispatched)
  - Reorder recommendations (based on trend)
  - Inventory turnover ratio

Dispatch Dashboard:
  - Active dispatches by status
  - Dispatch load-out allocation efficiency
  - Reconciliation accuracy (expected vs. actual)
  - Average dispatch duration & route distance
  - Vendor performance ranking

Location Analytics:
  - Active vendors on map (count & location)
  - Quadrant activity heatmap
  - Location update frequency (reliability)
  - Average delivery time per route

Financial Reporting:
  - Daily sales vs. expenses
  - Profit margin by vendor
  - Stock value (FIFO method)
  - Revenue forecast (trend-based)
  - Expense breakdown by category
```

**Forecasting Methods:**
- **Demand Forecasting:** Moving average (7-day, 30-day), seasonal decomposition
- **Stock Forecasting:** Based on usage rate and lead time
- **Revenue Forecasting:** Trend analysis + vendor performance scoring

**WebSocket Events:**
- `reports:generated` - Daily report ready
- `forecast:updated` - New forecast calculation complete

---

### 2.2 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    SIOMIACA DFD LEVEL 1                     │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Admin              Vendor                                   │
│   │                  │                                       │
│   ├─Credentials─────>│ P1: Authentication                    │
│   │                  │     └─> D1: User Profiles             │
│   │<─Auth Status─────┤                                       │
│   │                                                          │
│   ├─Price Updates──>P2: Sales & Inventory                   │
│   │                  │<─Sales Entries─┤                      │
│   │<─Low-Stock Alert─┤   └─> D2: Sales & Inventory          │
│   │                  │       D3: Suppliers                   │
│   │                                                          │
│   ├─Dispatch Approval>P3: Dispatches & Routes               │
│   │                  │<─Dispatch Status─┤                    │
│   │<─Return Data─────┤   └─> D4: Dispatch Logs              │
│   │                  │       D2: Inventory                   │
│   │                  │       D5: Routes                      │
│   │                                                          │
│   │<─Location Monitor─P4: Location Tracking                 │
│   │          Vendor GPS─>│   └─> D5: Location History       │
│   │                  │       D6: Quadrant Cache              │
│   │                                                          │
│   │<─Reports─────────P5: Reports & Forecasting             │
│   │<─Forecasts──────>│   ←─ D2, D4, D5                      │
│   │                                                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. DATABASE SCHEMA

### 3.1 Data Stores

| Store | Table | Primary Key | Purpose |
|-------|-------|-------------|---------|
| **D1** | users | user_id | Authentication, profiles, RBAC |
| **D2** | inventory, sales | inventory_id, sale_id | Inventory tracking, transactions |
| **D3** | suppliers | supplier_id | Supplier catalog & sourcing |
| **D4** | dispatches, dispatch_items | dispatch_id, item_id | Dispatch lifecycle & reconciliation |
| **D5** | locations | location_id | GPS history & route analytics |
| **D6** | quadrant_cache | quadrant_key | Spatial indexing (Redis or in-memory) |

### 3.2 Table Definitions

#### **users** (D1)
```sql
id UUID PRIMARY KEY
name TEXT NOT NULL
email TEXT UNIQUE NOT NULL
role ENUM('admin', 'vendor') NOT NULL
password_hash TEXT NOT NULL (bcrypt)
phone TEXT
created_at TIMESTAMP DEFAULT NOW()
updated_at TIMESTAMP DEFAULT NOW()
last_login TIMESTAMP
```

#### **inventory** (D2)
```sql
id UUID PRIMARY KEY
name TEXT NOT NULL
category TEXT
beginning_stock INTEGER
current_stock INTEGER
reorder_level INTEGER
unit TEXT
price DECIMAL(10,2)
created_at TIMESTAMP DEFAULT NOW()
updated_at TIMESTAMP DEFAULT NOW()
```

#### **sales** (D2)
```sql
id UUID PRIMARY KEY
date DATE NOT NULL
product TEXT
quantity INTEGER NOT NULL
unit_price DECIMAL(10,2)
total DECIMAL(10,2)
payment_type TEXT ('cash', 'credit', 'check')
user_id UUID REFERENCES users(id)
cart_id UUID REFERENCES carts(id)
inventory_id UUID REFERENCES inventory(id)
created_at TIMESTAMP DEFAULT NOW()
```

#### **expenses** (D2)
```sql
id UUID PRIMARY KEY
date DATE NOT NULL
category TEXT
description TEXT
amount DECIMAL(10,2)
user_id UUID REFERENCES users(id)
created_at TIMESTAMP DEFAULT NOW()
```

#### **dispatches** (D4)
```sql
id UUID PRIMARY KEY
cart_id UUID REFERENCES carts(id)
vendor_id UUID REFERENCES users(id)
dispatch_date DATE NOT NULL
status ENUM('pending', 'dispatched', 'in_progress', 'returned', 'reconciled', 'archived')
items JSONB (array of dispatch_items)
notes TEXT
created_at TIMESTAMP DEFAULT NOW()
updated_at TIMESTAMP DEFAULT NOW()
returned_at TIMESTAMP
reconciled_at TIMESTAMP
```

#### **dispatch_items** (D4)
```sql
id UUID PRIMARY KEY
dispatch_id UUID REFERENCES dispatches(id)
inventory_id UUID REFERENCES inventory(id)
quantity_out INTEGER
quantity_returned INTEGER
quantity_sold INTEGER
quantity_used INTEGER
unit_price DECIMAL(10,2)
expected_revenue DECIMAL(10,2) (qty_out × unit_price)
actual_revenue DECIMAL(10,2) (qty_sold × unit_price)
discrepancy DECIMAL(10,2) (expected - actual)
status ENUM('reconciled', 'review_required')
```

#### **locations** (D5)
```sql
id UUID PRIMARY KEY
user_id UUID REFERENCES users(id)
lat DECIMAL(10,8)
lng DECIMAL(10,8)
date TIMESTAMP NOT NULL
location TEXT (address string)
coordinates JSONB {lat, lng}
sales JSONB (today's sales snapshot)
status TEXT ('active', 'inactive', 'out_of_bounds')
quadrant_key TEXT (e.g., 'Q0305')
created_at TIMESTAMP DEFAULT NOW()
```

#### **carts** (D4)
```sql
id UUID PRIMARY KEY
name TEXT
vendor_id UUID REFERENCES users(id)
path TEXT (delivery route)
status ENUM('active', 'inactive', 'in_maintenance')
created_at TIMESTAMP DEFAULT NOW()
```

#### **suppliers** (D3)
```sql
id UUID PRIMARY KEY
name TEXT NOT NULL
contact_email TEXT
phone TEXT
address TEXT
products JSONB (array of product_ids)
created_at TIMESTAMP DEFAULT NOW()
updated_at TIMESTAMP DEFAULT NOW()
```

---

## 4. OPERATIONAL WORKFLOWS

### 4.1 Daily Morning Startup
**Time:** 6:00 AM
**Participants:** Admin, Vendors

```
1. Admin Login
   └─ Dashboard loads with:
      • Inventory levels & low-stock alerts
      • Previous day's dispatch reconciliation summary
      • Today's dispatch queue
      • Stock reorder recommendations

2. Vendor Login
   └─ Vendor Dashboard loads with:
      • Assigned dispatches (status: pending, dispatched)
      • Today's earnings (if using carry-over)
      • Quick entry form for sales

3. Dispatch Preparation
   └─ Admin reviews:
      • Approved load-outs for each vendor
      • Route optimization via OSRM
      • Inventory availability vs. requested quantities
   └─ System broadcasts dispatch via WebSocket:
      • Vendor receives notification
      • Route map displayed
      • Expected revenue calculated

4. Vendor Dispatch Acceptance
   └─ Vendor acknowledges & confirms items:
      • Physically counts items
      • Confirms with 'Accept Dispatch'
      • Status changes: pending → dispatched
```

### 4.2 Throughout the Day
**Participants:** Vendors, Admin

```
6:30 AM - 12:00 PM (Morning Operations):
   ├─ Vendor 1: Streams GPS location every 10s
   │   └─ System calculates quadrant key
   │   └─ Admin sees real-time location on map
   │
   ├─ Vendor 2: Records first sale
   │   └─ P2 updates inventory (stock - qty_sold)
   │   └─ System broadcasts inventory:updated event
   │   └─ If stock drops below reorder_level:
   │       └─ Admin receives low-stock alert
   │
   ├─ Admin: Monitors quarterly activity heatmap
   │   └─ Views which quadrants have active vendors
   │   └─ Adjusts dispatch strategy if needed
   │
   └─ Vendors: Continue sales entry & location streaming

12:00 PM - 5:00 PM (Afternoon Operations):
   ├─ Peak sales period
   │   └─ Multiple vendors recording transactions
   │   └─ Inventory updates in real-time
   │
   ├─ Admin: New dispatch approvals
   │   └─ Allocates inventory to re-stock low items
   │   └─ Routes optimized via OSRM
   │   └─ Vendors receive updates via WebSocket
   │
   └─ Location tracking continues
       └─ Vendor movements recorded for history
```

### 4.3 Evening Reconciliation
**Time:** 5:00 PM - 8:00 PM
**Participants:** Vendors (primary), Admin (verification)

```
Step 1: Vendor Returns Dispatch
   ├─ Vendor submits return request
   │   ├─ Unsold items count
   │   ├─ Used items count
   │   └─ Discrepancies noted
   └─ D4 (Dispatch Logs) updated with return data

Step 2: System Reconciliation (Automatic)
   ├─ Compare expected vs. actual:
   │   ├─ Expected Items = qty_out (from P3)
   │   ├─ Actual = qty_sold + qty_returned + qty_used
   │   └─ Discrepancy = Expected - Actual
   │
   ├─ Revenue reconciliation:
   │   ├─ Expected Revenue = qty_out × unit_price
   │   ├─ Actual Revenue = qty_sold × unit_price
   │   └─ Match check
   │
   └─ Status Determination:
       ├─ If discrepancy = 0 & revenue matches:
       │   └─ Status = "Reconciled" ✓
       └─ Else:
           └─ Status = "Review Required" ⚠

Step 3: Admin Review (if needed)
   ├─ Review discrepancies
   ├─ Verify with vendor (if large variance)
   └─ Approve reconciliation

Step 4: Archive Dispatch
   └─ Status changes: reconciled → archived
   └─ Dispatch removed from active queue
   └─ Historical data retained for analytics
```

### 4.4 Night Reporting & Forecasting
**Time:** 8:00 PM - 2:00 AM
**Participants:** System (automated), Admin (manual review optional)

```
Step 1: Daily Summary Generation (P5)
   ├─ Sales Summary:
   │   ├─ Total sales amount (all vendors)
   │   ├─ Transaction count
   │   ├─ Revenue by category
   │   └─ Payment type breakdown
   │
   ├─ Inventory Summary:
   │   ├─ Items sold today
   │   ├─ Current stock levels
   │   ├─ Items below reorder_level
   │   └─ Reorder recommendations
   │
   ├─ Dispatch Summary:
   │   ├─ Dispatches completed
   │   ├─ Reconciliation accuracy (%)
   │   └─ Average dispatch duration
   │
   └─ Location Analytics:
       ├─ Active vendor count
       ├─ Quadrant heat map
       └─ Average route distance

Step 2: Forecast Calculation
   ├─ Demand Forecast:
   │   ├─ 7-day moving average
   │   ├─ 30-day trend
   │   └─ Seasonal adjustments
   │
   ├─ Stock Forecast:
   │   ├─ Projected stock level (next 7 days)
   │   ├─ Reorder dates
   │   └─ Optimal order quantities
   │
   └─ Revenue Forecast:
       ├─ Projected daily revenue (next 7 days)
       ├─ Vendor performance ranking
       └─ Growth trend

Step 3: Report Distribution
   ├─ Email report sent to Admin:
   │   ├─ Daily summary
   │   ├─ Forecasts
   │   └─ Alerts (if thresholds breached)
   │
   └─ Dashboard updated:
       └─ Reports page shows latest summary

Step 4: Archival
   └─ Old dispatch records moved to cold storage
   └─ Location history pruned (retain 90 days)
```

---

## 5. COMMUNICATION PROTOCOLS

### 5.1 HTTP REST API Endpoints

#### **Authentication**
```
POST /api/login
  Input:  { email, password }
  Output: { token, user: { id, name, role }, expires_in }

POST /api/logout
  Output: { message: "Logged out successfully" }
```

#### **Inventory Management**
```
GET /api/inventory
  Params: [vendor_only=true]
  Output: [{ id, name, category, current_stock, reorder_level, price }, ...]

POST /api/inventory
  Input:  { name, category, beginning_stock, reorder_level, unit, price }
  Output: { id, ...created object }

PUT /api/inventory/:id
  Input:  { current_stock, reorder_level, price, ... }
  Output: { id, ...updated object }

DELETE /api/inventory/:id
  Output: { message: "Deleted" }
```

#### **Sales**
```
POST /api/sales
  Input:  { date, product, quantity, unit_price, payment_type, cart_id, inventory_id }
  Output: { id, total, ...created object }

GET /api/sales
  Params: [date_from, date_to, user_id, vendor_only=true]
  Output: [{ id, date, total, user_id, cart_id }, ...]

DELETE /api/sales/:id
  Output: { message: "Sale reversed" }
```

#### **Expenses**
```
POST /api/expenses
  Input:  { date, category, description, amount }
  Output: { id, ...created object }

GET /api/expenses
  Params: [date_from, date_to]
  Output: [{ id, date, category, amount }, ...]
```

#### **Locations**
```
POST /api/locations
  Input:  { lat, lng, location, sales }
  Output: { id, quadrant_key, ...created object }

GET /api/locations
  Params: [user_id, quadrant_key, bounds]
  Output: [{ id, user_id, lat, lng, quadrant_key, status }, ...]
```

#### **Dispatches**
```
POST /api/dispatches
  Input:  { cart_id, vendor_id, dispatch_date, items: [{inventory_id, quantity_out, unit_price}] }
  Output: { id, status: "pending", items, expected_revenue, ...created object }

GET /api/dispatches
  Params: [status, vendor_id, date_from, date_to]
  Output: [{ id, status, vendor_id, items, expected_revenue }, ...]

PUT /api/dispatches/:id
  Input:  { status, returned_items: [{inventory_id, quantity_returned, quantity_sold}] }
  Output: { id, status, actual_revenue, discrepancy, reconciliation_status }
```

#### **Routes**
```
POST /api/routes
  Input:  { waypoints: [{lat, lng}, ...] }
  Output: { distance, duration, geometry: {...}, legs: [...] }
  (Proxies to OSRM - Project-OSRM or custom)
```

### 5.2 WebSocket Events (Socket.io)

#### **Authentication Events**
```
Client->Server:
  auth:login { email, password }
  auth:logout

Server->Client:
  auth:success { token, user }
  auth:error { message }
  auth:session_expired
```

#### **Inventory Events**
```
Server->All Clients:
  inventory:created { id, name, current_stock }
  inventory:updated { id, current_stock, updated_at }
  inventory:deleted { id }
  inventory:low_stock { product_name, current_stock, reorder_level }
```

#### **Sales Events**
```
Server->All Clients:
  sales:created { id, user_id, product, amount, timestamp }
  sales:deleted { id }
```

#### **Location Events**
```
Client->Server:
  location:update { lat, lng, location }

Server->All Clients:
  location:update { user_id, lat, lng, quadrant_key, timestamp }
  location:quadrant_changed { user_id, old_quadrant, new_quadrant }
  location:out_of_bounds { user_id, lat, lng }
```

#### **Dispatch Events**
```
Server->Target Client (Vendor):
  dispatch:created { id, items, expected_revenue, route }

Client->Server:
  dispatch:accepted { dispatch_id }
  dispatch:returned { dispatch_id, returned_items: [{inventory_id, qty_returned, qty_sold}] }

Server->All Clients:
  dispatch:updated { id, status, updated_at }
  dispatch:reconciled { id, actual_revenue, discrepancy }
  dispatch:archived { id }
```

#### **Expense Events**
```
Server->All Clients:
  expenses:created { id, category, amount, date }
  expenses:deleted { id }
```

---

## 6. ERROR HANDLING & RESILIENCE

### 6.1 HTTP Error Responses

| Code | Meaning | Action |
|------|---------|--------|
| **400** | Bad Request | Validate input on frontend; show error message |
| **401** | Unauthorized | Clear token; redirect to login |
| **403** | Forbidden | User role insufficient; show access denied |
| **404** | Not Found | Resource does not exist; check ID |
| **409** | Conflict | Duplicate entry or state conflict; retry or clarify |
| **500** | Server Error | Log error; show generic message; retry after delay |

### 6.2 WebSocket Resilience

```
Client Disconnection:
  ├─ Auto-reconnect with exponential backoff
  │   ├─ Wait 1s, retry
  │   ├─ Wait 2s, retry
  │   ├─ Wait 4s, retry
  │   └─ Max wait 30s
  │
  └─ While disconnected:
      ├─ Queue outgoing events
      ├─ Cache incoming data locally
      └─ Show "Offline" indicator

Server Restart:
  ├─ All clients auto-reconnect
  ├─ Events replay on reconnection
  └─ No data loss (events persisted in DB)
```

### 6.3 Data Validation

```
Frontend (Client-side):
  ├─ Input type checking (number, string, date)
  ├─ Required field validation
  ├─ Format validation (email, phone)
  └─ Optimistic UI updates

Backend (Server-side):
  ├─ Validate ALL inputs (never trust client)
  ├─ Type coercion & normalization
  ├─ Business logic validation:
  │   ├─ Sale qty ≤ available inventory
  │   ├─ Dispatch qty ≤ inventory on hand
  │   └─ Duplicate sale detection (userId + timestamp)
  │
  └─ SQL injection prevention (parameterized queries)
```

### 6.4 Offline Functionality

```
Sales Entry Offline:
  ├─ Record sale in local IndexedDB
  ├─ Show "Syncing..." indicator
  └─ Auto-sync when online:
      └─ POST to /api/sales with timestamps
      └─ Handle conflicts (duplicate if already synced)
      └─ Rollback & retry if failed

Location Tracking Offline:
  ├─ Store GPS points locally
  ├─ Resume batching when online
  └─ Send batch of locations with timestamps

Conflict Resolution:
  ├─ If sale already in DB (checked by timestamp):
  │   └─ Merge or discard locally
  └─ If inventory mismatch:
      └─ Fetch latest inventory & recalculate
```

---

## 7. SECURITY & COMPLIANCE

### 7.1 Authentication & Authorization

```
Authentication (P1):
  ├─ Password hashing: bcrypt (10 salt rounds)
  ├─ Token: JWT with exp claim (24h default)
  ├─ Storage: HttpOnly cookie + localStorage fallback
  ├─ Refresh: Via /api/login or WebSocket auth event
  └─ Logout: Clear token & destroy session

Authorization:
  ├─ RBAC: admin vs vendor roles
  ├─ Resource filtering:
  │   ├─ Vendors see only own sales, dispatches, locations
  │   └─ Admin sees all data
  └─ Endpoint protection:
      └─ Middleware verifies JWT & role before access
```

### 7.2 Data Privacy

```
Personal Data:
  ├─ Email, phone: Encrypted at rest (Supabase)
  ├─ Passwords: Never stored in plain text (bcrypt hashes)
  ├─ Location: Timestamp-based retention (90 days)
  └─ Sales: Linked to user ID (audit trail)

Access Control:
  ├─ Vendors cannot:
  │   ├─ View other vendors' data
  │   ├─ Approve dispatches
  │   ├─ Manage users/inventory
  │   └─ Access reports/forecasting
  │
  └─ Admin can:
      └─ View all data (with consent in policy)
```

### 7.3 Audit & Compliance

```
Audit Trail:
  ├─ All transactions logged with: user_id, timestamp, action
  ├─ Dispatch lifecycle tracked (created → archived)
  ├─ Location history retained (90 days)
  ├─ Sales reversals logged (original + reversal record)
  └─ Reconciliation discrepancies flagged for review

Data Integrity:
  ├─ database constraints (PK, FK, NOT NULL)
  ├─ Transaction logging: ACID compliance
  ├─ Backup: Supabase auto-backup daily
  └─ Recovery: Point-in-time restore available
```

---

## 8. PERFORMANCE & SCALABILITY

### 8.1 Caching Strategy

```
Route Caching (P3):
  ├─ Cache TTL: 10 minutes
  ├─ Cache Key: SHA256(sorted_waypoints)
  ├─ Storage:
  │   ├─ Redis (primary, if available)
  │   └─ In-memory LRU (fallback, max 1000 entries)
  │
  └─ Hit Rate: ~70% (repeated routes in same area)

Quadrant Caching (P4):
  ├─ Cache TTL: Real-time (invalidate on location update)
  ├─ Format: { quadrant_key: [{ user_id, lat, lng, status }, ...] }
  └─ Usage: Fast lookup for quadrant-based queries

Inventory Caching:
  ├─ Cache: In-memory (frontend + backend)
  ├─ Invalidation: On sales/dispatch event
  └─ TTL: Until next broadcast (near real-time)
```

### 8.2 Database Optimization

```
Indexes:
  ├─ users: INDEX(email), INDEX(role)
  ├─ sales: INDEX(user_id, date), INDEX(cart_id, date)
  ├─ locations: INDEX(user_id, created_at), INDEX(quadrant_key)
  ├─ dispatches: INDEX(vendor_id, status), INDEX(dispatch_date)
  └─ dispatch_items: INDEX(dispatch_id), INDEX(inventory_id)

Query Optimization:
  ├─ Use parameterized queries (prepared statements)
  ├─ Batch queries where possible
  ├─ Avoid N+1 queries (eager load relations)
  └─ Archive old records (older than 1 year)
```

### 8.3 Scalability Estimates

| Metric | Current | Scale to 100 Vendors |
|--------|---------|----------------------|
| GPS Updates/min | 30 | 600 |
| Sales/day | 200-300 | 3000-5000 |
| API requests/min | 50 | 500-1000 |
| WebSocket connections | 10 | 100+ |
| Data volume (50 days) | ~100MB | ~1-2GB |

**Required Scaling:**
- Upgrade to Redis (from in-memory cache)
- Database read replication (read secondaries)
- Load balancer for backend (multiple instances)
- CDN for static assets

---

## 9. DEPLOYMENT & INFRASTRUCTURE

### 9.1 Environment Variables

```bash
# Supabase
SUPABASE_URL=https://[project].supabase.co
SUPABASE_ANON_KEY=[anon-key]

# JWT
JWT_SECRET=[random-256-bit-key]
JWT_EXPIRY=86400 # 24 hours in seconds

# Routing
ROUTING_PROVIDER_URL=https://router.project-osrm.org
ROUTE_CACHE_TTL_MS=600000 # 10 minutes
ROUTE_CACHE_MAX=1000

# Redis (optional)
REDIS_URL=redis://localhost:6379

# API
API_PORT=4000
API_BASE=http://localhost:4000
CORS_ORIGIN=http://localhost:5173

# Frontend
VITE_API_BASE=http://localhost:4000
VITE_ENV=development
```

### 9.2 Deployment Checklist

### Frontend (Vite + React)
```
☐ Build: npm run build → dist/
☐ Test: npm run test
☐ Lint: npm run lint
☐ Deploy: Upload dist/ to static hosting (Vercel, Netlify, etc.)
☐ Environment: Set VITE_API_BASE to production backend
```

### Backend (Express + Node)
```
☐ Install: npm install
☐ Test: npm run test
☐ Lint: npm run lint
☐ Start: npm start (or use PM2 for process management)
☐ Environment: Set all variables in .env
☐ Database: Run migrations (Supabase console)
☐ Caching: Start Redis service
☐ Reverse proxy: Configure nginx for CORS & SSL
```

### Database (Supabase/PostgreSQL)
```
☐ Create tables (see schema)
☐ Set up Row Level Security (RLS) policies
☐ Configure backups (daily)
☐ Enable point-in-time recovery
```

---

## 10. MONITORING & ALERTING

### 10.1 Key Metrics to Monitor

```
Performance:
  ├─ API response times (p50, p95, p99)
  ├─ WebSocket latency (location:update round-trip)
  ├─ Database query times (slow query log)
  └─ Cache hit rate (route cache, inventory cache)

Availability:
  ├─ Uptime (% 99.5+ target)
  ├─ Error rate (< 0.5%)
  ├─ Failed WebSocket connections
  └─ Database availability

Business Metrics:
  ├─ Daily active users (vendors + admin)
  ├─ Transactions per day
  ├─ Average dispatch duration
  ├─ Location update frequency
  └─ Reconciliation accuracy (%)
```

### 10.2 Alerting Rules

```
Critical:
  ├─ Database down → Page on-call operator
  ├─ Supabase connection fails → Alert
  ├─ Error rate > 5% → Alert
  └─ WebSocket server crashes → Restart & alert

Warning:
  ├─ Response time p95 > 2s → Log
  ├─ Cache hit rate < 50% → Investigate
  ├─ Location data staleness > 30s → Notify
  └─ Reconciliation accuracy < 95% → Review
```

---

## 11. TROUBLESHOOTING GUIDE

### Issue: Locations not updating on admin map

**Diagnosis:**
```
1. Check WebSocket connection:
   └─ Browser DevTools → Network → WS
   └─ Look for "location:update" events

2. Check vendor app:
   └─ Is vendor logged in?
   └─ Is GPS enabled?
   └─ Check browser console for errors

3. Check backend:
   └─ Is Socket.io server running?
   └─ npm logs → Look for connection events
   └─ Check /api/locations endpoint response
```

**Solution:**
```
○ Vendor: Refresh page, re-enable GPS
○ Admin: Refresh dashboard
○ Backend: Restart server if needed
○ Database: Check locations table for recent entries
```

### Issue: Sales entry slow or timing out

**Diagnosis:**
```
1. Check network:
   └─ Browser DevTools → Network tab
   └─ Check POST /api/sales response time

2. Check inventory:
   └─ Is reorder_level calculation expensive?
   └─ Are indexes on inventory table?

3. Check database:
   └─ Supabase → Query Performance
   └─ Look for slow sales INSERT
```

**Solution:**
```
○ Add database indexes:
  CREATE INDEX idx_sales_user_date ON sales(user_id, date);

○ Optimize recheck logic:
  └─ Cache inventory levels in Redis
  └─ Invalidate on inventory:updated event

○ Batch sales entries:
  └─ Allow offline queuing, sync in batches
```

### Issue: Dispatch reconciliation discrepancies

**Diagnosis:**
```
1. Check dispatch_items table:
   └─ quantity_out vs. (quantity_returned + quantity_sold + quantity_used)

2. Verify vendor submission:
   └─ Did vendor submit all returned items?
   └─ Are unit prices correct?

3. Compare expected vs. actual revenue:
   └─ Expected: qty_out × unit_price
   └─ Actual: qty_sold × unit_price
```

**Solution:**
```
○ Review with vendor:
  └─ Physical count of unsold items
  └─ Verify any damaged/spoiled items (mark as used)

○ Update dispatch_items:
  └─ Correct quantities
  └─ Verify unit prices
  └─ Mark status as "Reconciled"

○ Archive dispatch:
  └─ status: reconciled → archived
```

---

## 12. APPENDICES

### A. Abbreviations

| Abbr | Meaning |
|------|---------|
| RBAC | Role-Based Access Control |
| JWT | JSON Web Token |
| OSRM | Open Source Routing Machine |
| FIFO | First In, First Out |
| KPI | Key Performance Indicator |
| TTL | Time to Live |
| RLS | Row Level Security |
| PLA | Performance Level Agreement |

### B. References

- **Supabase Documentation:** https://supabase.com/docs
- **OSRM API:** https://router.project-osrm.org/docs/v1/api/overview
- **Socket.io:** https://socket.io/docs/
- **React 18:** https://react.dev/
- **Express.js:** https://expressjs.com/
- **PostgreSQL:** https://www.postgresql.org/docs/

### C. Contact Information

**Support:** admin@siomiaca-system.local
**Technical Issues:** backend@siomiaca-system.local
**Database:** supabase-admin@siomiaca-system.local

---

**Document Version:** 1.0
**Last Updated:** 2026-04-23
**Author:** Claude Code Analysis
**Status:** APPROVED ✓

