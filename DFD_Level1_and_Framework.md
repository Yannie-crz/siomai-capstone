# SIOMIACA - Delivery Management System
## DFD Level 1 & Operational Framework

**System Name:** SIOMIACA (Siomai Cart Management & Allocation System)
**Type:** Real-time Fleet Dispatch & Inventory Management Platform
**Architecture:** Client-Server (React Frontend + Express Backend + Supabase DB)
**Protocol:** REST API + WebSocket (Socket.io)

---

## 📊 DFD LEVEL 1 - System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SIOMIACA SYSTEM BOUNDARY                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐                                                           │
│  │   Customers  │─ Place Orders ─────┐                                      │
│  └──────────────┘                     │                                      │
│                                       │                                      │
│  ┌──────────────┐                     ▼                                      │
│  │  Vendors     │──── Credentials ──► P1: User Authentication & Access       │
│  │  (Cart       │──── Credentials ──► Management                             │
│  │  Operators)  │                     │ [D1: User Profiles]                  │
│  └──────────────┘      Updates        │                                      │
│       │                               ▼                                      │
│       │        Sales Data ──────────► P2: Process Sales & Inventory         │
│       └────────────────────────────► Updates                                 │
│               Dispatch Approvals  └──► │ [D2: Sales & Inventory Records]     │
│                                  ├──► │ [D3: Supplier Catalog]              │
│                                  │    ▼                                      │
│                                  │  P3: Dispatch & Route Management          │
│                                  │   (Cart Load-out & Delivery Routes)        │
│                                  │    │ [D4: Dispatch Logs & Routes]         │
│                                  │    │ [D5: Location History]               │
│                                  │    ▼                                      │
│  ┌──────────────┐                │  P4: Real-time Location Tracking          │
│  │   Admin      │◄─ Daily        │   & Quadrant Grid Monitoring              │
│  │  (Dashboard) │  Summaries ────┘    │ [D5: Location History]              │
│  │  (Reports)   │◄─ Deploy Logs       │ [D6: Quadrant Cache]                │
│  │  (Forecasting)◄─ Forecasts   └───► │                                      │
│  └──────────────┘                     ▼                                      │
│                                    P5: Reports & Forecasting                 │
│                                     (Analytics & Predictions)                │
│                                     │ [D2: Sales & Inventory Records]        │
│                                     │ [D4: Deployment Logs]                  │
│                                     ▼                                        │
│                        ┌─────────────────────────────┐                       │
│                        │   External Services         │                       │
│                        ├─────────────────────────────┤                       │
│                        │ • OSRM (Route Optimization) │                       │
│                        │ • Supabase (Database)       │                       │
│                        │ • Redis (Caching)           │                       │
│                        │ • Socket.io (Real-time)     │                       │
│                        └─────────────────────────────┘                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 PROCESS DEFINITIONS

### **P1: User Authentication & Access Management**
- **Input:** User Credentials (email + password)
- **Function:**
  - Validate credentials against database
  - Issue JWT tokens + HttpOnly cookies
  - Enforce role-based access control (RBAC: Admin vs Vendor)
  - Manage session persistence
- **Output:** User Profile + Auth Token
- **Participants:** Vendors, Admins
- **Resources:** D1 (User Profiles)

### **P2: Process Sales & Inventory Updates**
- **Input:** Sales Transactions, Inventory Adjustments
- **Function:**
  - Record sales by vendor/item/date
  - Update inventory stock levels
  - Trigger low-stock notifications
  - Track product categories & pricing
  - Validate sales against dispatch allocations
- **Output:** Updated Inventory Records, Notifications
- **Participants:** Vendors, Admin
- **Resources:** D2 (Sales & Inventory), D3 (Supplier Catalog)

### **P3: Dispatch & Route Management**
- **Input:** Dispatch Approvals, Cart Load-outs
- **Function:**
  - Create dispatch records (cart assignments)
  - Allocate inventory items to vendors
  - Generate delivery routes (OSRM integration)
  - Track dispatch lifecycle (dispatched → returned → reconciled → archived)
  - Calculate expected vs actual revenue
  - Handle item reconciliation (sold, returned, used, discrepancy)
- **Output:** Dispatch Documents, Route Optimizations
- **Participants:** Admin (approves), Vendors (receive)
- **Resources:** D2 (Inventory), D4 (Dispatch Logs), D5 (Routes History)

### **P4: Real-time Location Tracking & Quadrant Grid**
- **Input:** GPS Coordinates from Mobile/Vendor
- **Function:**
  - Update vendor live location
  - Calculate quadrant key (Bacolod City 1.1km grid cells)
  - Broadcast location updates via WebSocket
  - Filter locations by quadrant/bounds
  - Display active vendors on live map
  - Maintain location history for analytics
- **Output:** Location Updates, Quadrant Assignments
- **Participants:** Vendors (stream), Admin (monitor)
- **Resources:** D5 (Location History), D6 (Quadrant Cache)

### **P5: Reports & Forecasting**
- **Input:** Aggregated Sales, Inventory, Deployment Data
- **Function:**
  - Generate daily summaries (sales, expenses, transactions)
  - Calculate KPIs (revenue, stock levels, avg deployment)
  - Predict future demand/stock needs
  - Create vendor performance reports
  - Generate deployment history tables
- **Output:** Reports, Dashboards, Forecasts
- **Participants:** Admin, Vendors (view own data)
- **Resources:** D2 (Sales), D4 (Deployment Logs), D5 (Location History)

---

## 📦 DATA STORE DEFINITIONS

| ID | Name | Purpose | Primary Keys | Access |
|---|---|---|---|---|
| **D1** | User Profiles | Store users, roles, contacts | id (PK: user_id) | login, access control, profile updates |
| **D2** | Sales & Inventory Records | Track transactions & stock | id (PK: sale_id, inventory_id) | inventory mgmt, sales recording, forecasting |
| **D3** | Supplier Catalog | Supplier info & products | id (PK: supplier_id) | product lookups, category filtering |
| **D4** | Dispatch Logs | Cart dispatch history & reconciliation | id (PK: dispatch_id) | dispatch tracking, audit trail, reconciliation |
| **D5** | Location History & Routes | GPS points, routes, quadrant assignment | id (PK: location_id) | location tracking, route analytics, quadrant queries |
| **D6** | Quadrant Cache | Spatial index for fast quadrant lookups | quadrant_key (FK: Q0000-Q9999) | route optimization, live map rendering |

---

## 👥 EXTERNAL ENTITIES

| Entity | Type | Interaction |
|--------|------|-------------|
| **Vendor (Cart Operator)** | Actor | Login → Dispatch acceptance → Sales recording → Location streaming |
| **Admin (Manager)** | Actor | Login → Dashboard monitoring → Dispatch approval → Report generation |
| **Customer** | Actor | Implied (order placement triggers vendor dispatch) |
| **OSRM (Route Service)** | External System | Receive (lat/lng waypoints) → Return (optimized route) |
| **Supabase (Database)** | External System | CRUD operations on all data stores |
| **Redis (Cache)** | External System | Cache route calculations, quadrant lookups |
| **Mobile/GPS Device** | External System | Send live location to P4 |

---

## 🔌 DATA FLOWS

### **Authentication Flow**
```
Vendor → [Credentials] → P1 → Check D1 → Issue JWT Token → Vendor
                                ↓
                            Set HttpOnly Cookie
```

### **Sales Recording Flow**
```
Vendor → [Sales Entry] → P2 → Record in D2 → Update Inventory →
         [Low-stock Alert] ← Check D2 Trigger Notification → Admin/Vendor
```

### **Dispatch Flow**
```
Admin → [Approve Dispatch] → P3 → Create Record (D4) →
        [Cart Load Items] → Allocate from D2 →
        [Send to OSRM] → Optimize Route → Store in D5 →
        [Broadcast WebSocket] → Vendor receives dispatch
```

### **Location Tracking Flow**
```
Vendor (GPS) → [Lat/Lng] → P4 → Calculate Quadrant Key →
              Update D5 (Location) + D6 (Quadrant Cache) →
              [WebSocket: location:update] → Admin Dashboard Updates
```

### **Reporting Flow**
```
P5 ← Aggregate D2 (Sales) + D4 (Dispatch Logs) + D5 (Locations) ←
     [Generate KPIs] → Dashboard Display (Admin) or
     [Generate Forecast] → ML Model or Trend Analysis
```

---

## 🏗️ SYSTEM ARCHITECTURE

### **Frontend (React)**
- **Pages:** Dashboard, Inventory, Sales, Location Monitoring, Dispatch, Settings, Reports, Forecasting
- **Components:**
  - CartRouteModal (route visualization)
  - MultiCartMap (live map with quadrant overlay)
  - Charts (Sales trends, Inventory status)
- **State Management:** React Context (AppContext)
- **Real-time:** Socket.io client listener
- **Auth:** JWT + HttpOnly Cookie (session persistence in localStorage)

### **Backend (Express.js)**
- **API Endpoints:**
  - POST `/api/login` (credential validation)
  - POST `/api/logout` (session destroy)
  - GET/POST/PUT/DELETE `/api/inventory`
  - GET/POST/DELETE `/api/sales`
  - GET/POST/DELETE `/api/expenses`
  - GET/POST `/api/locations` (with quadrant filtering)
  - GET/POST/PUT `/api/dispatches` (cart dispatch cycle)
  - GET/POST `/api/routes` (OSRM proxy + cache)
  - GET `/api/carts` (active vendor carts)
- **WebSocket Events:**
  - `location:update` (broadcast on location change)
  - `inventory:created/updated/deleted` (sync inventory)
  - `sales:created/deleted` (sync transactions)
  - `expenses:created/deleted` (sync expenses)
  - `dispatch:created/updated/returned/reconciled/archived` (dispatch lifecycle)
  - `suppliers:created/deleted` (supplier updates)
- **Middleware:** JWT verification, CORS, Cookie parser
- **Caching:** Redis (optional) + In-memory LRU cache for routes
- **Spatial Indexing:** Quadrant grid (Bacolod City, 0.1° cells ≈ 1.1km)

### **Database (Supabase/PostgreSQL)**
- **Tables:**
  - `users` (id, name, email, role, phone, hashed_password)
  - `inventory` (id, name, category, beginning_stock, current_stock, reorder_level, unit, price)
  - `sales` (id, date, product, quantity, unit_price, total, payment_type, user_id, cart_id, inventory_id)
  - `expenses` (id, date, category, description, amount, user_id)
  - `locations` (id, user_id, lat, lng, date, location, coordinates, sales, status, quadrant_key)
  - `dispatches` (id, cart_id, vendor_id, dispatch_date, status, items, notes)
  - `dispatch_items` (id, dispatch_id, inventory_id, quantity_out, quantity_returned, quantity_sold, unit_price, expected_revenue, actual_revenue)
  - `carts` (id, name, vendor_id, path, status)
  - `suppliers` (id, name, contact_email, phone)

### **Deployment**
- **Frontend:** Vite (React 18.3.1) + Tailwind CSS + Radix UI + Recharts
- **Backend:** Node.js + Express
- **Database:** Supabase (PostgreSQL)
- **Caching:** Redis (optional)
- **Real-time:** Socket.io (v4.8.3)
- **Routing:** OSRM (Project-OSRM, or custom routing provider)

---

## 🔐 PERMISSIONS & RBAC

### **Admin Role**
- ✅ View all dashboards, reports, forecasting
- ✅ Approve/reject dispatches
- ✅ Manage all users, inventory, suppliers
- ✅ View all vendor locations & routes
- ✅ Generate reports & forecasts
- ✅ Manage expenses

### **Vendor Role**
- ✅ View own dashboard (personal sales/expenses)
- ✅ Record sales transactions
- ✅ Receive & manage dispatch items
- ✅ Stream own location
- ✅ View own routes
- ❌ Cannot approve dispatches
- ❌ Cannot manage other vendors
- ❌ Cannot access forecasting/reports (read-only dashboard)

### **Endpoints by Role**
```
Route: /dashboard             → ["admin", "vendor"]
Route: /inventory             → ["admin", "vendor"]
Route: /sales                 → ["admin", "vendor"]
Route: /expenses              → ["admin"]
Route: /location              → ["admin", "vendor"]
Route: /dispatch              → ["admin", "vendor"]
Route: /settings              → ["admin", "vendor"]
Route: /forecasting           → ["admin"]
Route: /reports               → ["admin"]
```

---

## 📡 DATA FLOW TYPES

### **Synchronous (HTTP REST)**
- User login/logout
- Inventory CRUD
- Sales recording
- Expense tracking
- Dispatch approval
- Route optimization requests

### **Asynchronous (WebSocket)**
- Real-time location updates
- Inventory notifications (created/updated/deleted)
- Sales notifications
- Dispatch lifecycle events
- Supplier notifications

### **Scheduled (Backend Cron - Implied)**
- Cleanup old dispatch records
- Archive completed dispatches
- Generate daily summaries
- Forecast calculations (midnight)

---

## 🔍 QUADRANT GRID SYSTEM

### **Geographic Coverage**
- **Area:** Bacolod City (Negros Occidental, Philippines)
- **Bounds:**
  - Lat: 14.3 to 14.8 (~55km)
  - Lng: 120.8 to 121.3 (~46km)
- **Grid Cell Size:** 0.1° (~1.1km × 1.15km)
- **Total Cells:** 10×10 (Q0000 to Q9999)

### **Quadrant Key Format**
`Q{row:2d}{col:2d}` e.g., `Q0305` (row 3, col 5)

### **Usage**
- Spatial indexing for fast location lookups
- Live map visualization (highlight active quadrants)
- Optimize dispatch routes by quadrant
- Batch location queries by region

---

## 📊 KEY METRICS & KPIs

### **Sales Dashboard**
- Today's total sales (by vendor or all)
- Today's transactions count
- Revenue by product category
- Payment type breakdown

### **Inventory Dashboard**
- Current stock levels
- Low-stock items (alert threshold)
- Stock utilization rate
- Reorder recommendations

### **Dispatch Dashboard**
- Active dispatches (status breakdown)
- Dispatch load-out allocations
- Reconciliation accuracy (expected vs actual revenue)
- Average dispatch duration

### **Location Monitoring**
- Active vendors on map
- Quadrant activity heatmap
- Location update frequency
- Last known location timestamp

### **Financial Reporting**
- Daily sales vs expenses
- Profit margins by vendor
- Stock value (FIFO/LIFO)
- Revenue forecasts (trend-based)

---

## ⚠️ ERROR HANDLING & RESILIENCE

### **Network Failures**
- HTTP request retry logic (implicit in frontend)
- WebSocket auto-reconnect
- Graceful fallback to cached data
- Offline sales queue (local state until sync)

### **Authentication Failures**
- Redirect to login on 401 (Unauthorized)
- JWT token refresh (if implemented)
- Session timeout after inactivity

### **Data Validation**
- Backend validates all inputs (server-side is source of truth)
- Frontend optimistic updates with rollback on failure
- Duplicate sale detection (by cartId + timestamp)

### **Database Resilience**
- Supabase auto-backup & replication
- Transaction logging for audit trail
- Data normalization (inventory numeric fields standardized)

---

## 📋 COMPLIANCE & AUDIT

- **Action Logging:** All dispatch lifecycle events logged in D4
- **User Tracking:** User ID attached to sales, expenses, locations
- **Timestamp Tracking:** Created/updated timestamps on all records
- **Role-based Access:** Vendors only see own data (filtered by userId)
- **Payment Records:** Payment type & method tracked per transaction

---

## 🚀 OPERATIONAL WORKFLOW

### **Morning Startup**
1. Admin logs in → Dashboard loads
2. Fetch inventory levels & low-stock alerts
3. Fetch previous day's dispatch reconciliation
4. Vendors log in → See assigned dispatches

### **Throughout Day**
1. Vendors stream live locations
2. Admin monitors active vendors on quadrant map
3. Vendors record sales transactions
4. System auto-updates inventory
5. Notifications trigger on low-stock items
6. Admin approves/creates new dispatches

### **Evening Reconciliation**
1. Vendors return dispatches
2. System reconciles expected vs actual items/revenue
3. Discrepancies flagged for review
4. Dispatch archived once reconciled
5. Daily sales/expense summary exported

### **Night Reporting**
1. Forecasting engine runs (overnight)
2. Next-day recommendations generated
3. Report email sent to admin
4. Old records archived to cold storage

---

## 📝 NOTES

- **Single Responsibility:** Each process handles one business domain
- **Vendor-centric:** Workflows designed around vendor efficiency (quick sales entry, easy dispatch acceptance)
- **Real-time First:** WebSocket prioritized for notifications & location updates
- **Scalability:** Quadrant grid + Redis cache support growth to 100+ vendors
- **Audit Trail:** All transactions traceable to user & timestamp
- **Offline-friendly:** Frontend gracefully handles connection drops (queues, retries)

---

**Last Updated:** 2026-04-23
**Version:** 1.0 (Baseline from Code Analysis)
**Author:** Claude Code Analysis
