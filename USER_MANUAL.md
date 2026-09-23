# BCD Siomai Management System — Comprehensive User Manual
**Official Operating Manual for Food Cart Business Owners, Commissary Managers, and Mobile Vendors**
*Carlos Hilado Memorial State University (CHMSU) • College of Computer Studies • BS Information Systems*

---

## 📋 Table of Contents
1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Module 1: Getting Started & Authentication](#2-module-1-getting-started--authentication)
3. [Module 2: Cart Vendor Operations (Mobile POS View)](#3-module-2-cart-vendor-operations-mobile-pos-view)
4. [Module 3: Commissary & Warehouse Inventory Management](#4-module-3-commissary--warehouse-inventory-management)
5. [Module 4: Morning Cart Dispatch & Route Allocation](#5-module-4-morning-cart-dispatch--route-allocation)
6. [Module 5: Geospatial Fleet Tracking & Spatial Quadrant Analysis](#6-module-5-geospatial-fleet-tracking--spatial-quadrant-analysis)
7. [Module 6: Fleet Maintenance & Base Station Auto-Docking](#7-module-6-fleet-maintenance--base-station-auto-docking)
8. [Module 7: Sales Transaction Ledger & Digital Receipts](#8-module-7-sales-transaction-ledger--digital-receipts)
9. [Module 8: Shift Reconciliation & Leftover Restitution](#9-module-8-shift-reconciliation--leftover-restitution)
10. [Module 9: Dynamic Operating Expenses Logging](#10-module-9-dynamic-operating-expenses-logging)
11. [Module 10: Sales Demand Forecasting & Decision Engine](#11-module-10-sales-demand-forecasting--decision-engine)
12. [Module 11: System Settings, Fleet Assets & Team Management](#12-module-11-system-settings-fleet-assets--team-management)
13. [Module 12: Troubleshooting, FAQ & Operational Protocols](#13-module-12-troubleshooting-faq--operational-protocols)

---

## 1. System Overview & Architecture

The **BCD Siomai Food Cart Sales and Inventory System** is a unified digital operations platform specifically engineered for street-food cart enterprises in Bacolod City. The system bridges mobile field operations with central commissary administration:

* **Mobile Cashiering & Field Telemetry (Vendor Role):** Lightweight, touch-optimized Web POS running on smartphone browsers (Chrome, Safari, Edge) that broadcasts real-time GPS coordinates, processes bundle-discounted sales, and logs daily shift end leftovers.
* **Central Fleet Management & Analytics (Admin / Owner Role):** Desktop and tablet dashboard facilitating warehouse inventory controls, dispatch authorization, real-time Leaflet.js fleet tracking with 0.01° spatial quadrants, automated cash reconciliation, expense ledger tracking, and algorithmic sales forecasting.

---

## 2. Module 1: Getting Started & Authentication

### 2.1 System Access URLs
* **Production Live Portal:** `https://bcdsiomai.tech`
* **Local Development Environment:** `http://localhost:5173` (Frontend) and `http://localhost:5000` (Backend API)

### 2.2 User Roles & Access Boundaries
| Role | Primary Device | Accessible Pages & Modules | Key Permissions |
| :--- | :--- | :--- | :--- |
| **Vendor** | Mobile Smartphone | Mobile POS (`/pos`), Cart Shift Status | Ring up sales, calculate change, submit shift closing count, broadcast GPS. Restricted from warehouse, dispatch approval, expenses, and forecasting. |
| **Admin / Owner** | Laptop / Desktop / Tablet | Dashboard, Inventory, Dispatch, Live Fleet Map, Expenses, Sales Ledger, Forecasting, Settings | Full administrative authority across inventory, dispatch approval, fleet maintenance, team management, and financial reporting. |

### 2.3 Role-Based Sign In
1. Navigate to `https://bcdsiomai.tech/login`.
2. Enter your registered **Email Address** and **Password**.
3. Click or tap **"Sign In"**:
   - **Vendors** are immediately redirected to the **Mobile Touch POS Cashiering Interface**.
   - **Administrators** land on the comprehensive **Operational Overview Dashboard**.
4. **Forgot Password:** Click *"Forgot Password?"* on the login card. Submitting your email sends an instant security alert to the admin dashboard for password reassignment.

### 2.4 Profile vs System Settings Separation
Clicking the user profile avatar in the top-right header reveals dedicated routing options:
* **"My Profile"** (`/settings?tab=profile`): Edit personal details (name, email, phone), update personal account password, and toggle **Dark / Light theme**.
* **"System Settings"** (`/settings?tab=business`): Configure business name, registered address, daily sales targets, and manage physical cart assets.
* **"Team Management"** (`/settings?tab=team`): Add new vendor accounts, adjust user roles, and reset forgotten staff passwords.

---

## 3. Module 2: Cart Vendor Operations (Mobile POS View)

The vendor interface is designed for high-speed touch interactions under bright outdoor conditions.

### 3.1 Enabling GPS Telemetry (Mandatory)
1. Upon logging in, your browser prompts: *"bcdsiomai.tech wants to know your location"*.
2. Tap **"Allow While Visiting"** or **"Allow Always"**.
3. Verify that your smartphone's physical **Location / GPS toggle** is switched **ON** in device settings.
4. *Operational Requirement:* Real-time location sharing is required to populate the central live map and log valid route stop coordinates.

### 3.2 Inspecting Morning Starting Inventory
Before departing the commissary:
1. Tap the **Cart Status Banner** at the top of the POS screen.
2. Verify that the physical quantities loaded into your cart steamer and cooler match the digital dispatch figures (e.g., *Pork Siomai: 150 pcs, Gulaman: 40 cups*).
3. If discrepancies or damaged goods exist, alert the commissary supervisor before confirming load-out.

### 3.3 Processing Customer Sales
1. **Selecting Products:** Tap any item tile on the POS grid (e.g., *Pork Siomai*, *Beef Siomai*, *Gulaman Drink*).
2. **Quantity Stepper:** Use the `+` and `-` buttons to specify quantities.
3. **Automatic 3-for-₱20 Bundle Promo Engine:**
   - Bundles of 3 siomai pieces automatically recalculate to ₱20.00 (discount of ₱4.00 vs regular ₱8.00 unit price).
   - Any mixture of eligible siomai varieties triggers the bundle discount automatically without manual calculation.
   - Non-siomai items (drinks, sauces, add-ons) are billed at their standard fixed unit prices.
4. **Checkout & Payment:**
   - Tap the prominent green **"Charge ₱[Amount]"** button.
   - In the payment modal, tap quick cash buttons (e.g., ₱20, ₱50, ₱100, ₱500) or type the exact **Cash Received**.
   - The system displays the **Change Due** in large, high-contrast numerals.
5. **Finalizing the Order:**
   - Tap **"Complete Sale"**.
   - The transaction generates a sequential receipt code (`OR-YYYYMMDD-XXXX`).
   - The items sold are automatically deducted from the cart's local inventory balance.

### 3.4 Ending the Shift & Submitting Leftover Stock
At the close of the business day:
1. Tap the menu and select **"End Shift"**.
2. **Physical Count Entry:** Count remaining unsold pieces in your cart and input the numbers:
   - Remaining Steamer Siomai (pcs)
   - Remaining Cold Drinks (cups)
   - Remaining Dipping Sauces / Chili Packs
3. **Cash Pouch Total:** Enter the total physical cash collected in your payment pouch.
4. Tap **"Submit for Commissary Reconciliation"**.
5. Return the cart, cash pouch, and unsold stock to the commissary base for final check-in.

---

## 4. Module 3: Commissary & Warehouse Inventory Management

Accessible to Administrators via the **"Inventory"** tab in the desktop navigation bar.

### 4.1 Pure Salable Goods Catalog
The central warehouse inventory manages the 8 authentic salable siomai varieties:
1. **Pork Siomai** (Classic blend)
2. **Shrimp Siomai** (Seafood blend)
3. **Beef Siomai** (Savory beef)
4. **Special Siomai** (Premium house special)
5. **Chicken Siomai** (Lean poultry)
6. **Japanese Siomai** (Nori-wrapped dimsum)
7. **Sharkfin Siomai** (Traditional dumpling style)
8. **Special Crab Siomai** (Crab meat & garlic blend)

*Note on Non-Food Supplies:* Dipping sauces, vinegar, chili oil, LPG tanks, paper plates, and plastic cups are categorized as operating consumables and accounted for under **Expenses** rather than salable merchandise inventory.

### 4.2 Food Safety Freshness Windows
To guarantee consumer food safety and compliance with health sanitation standards:
* **Shift Cooked Holding Window (12-Hour Safe Steamer Limit):**
  - Dimsum prepared and loaded for today's vending shift must be sold within 12 hours.
  - The system displays badges: `Fresh (<8h)`, `Holding (8–12h)`, or `Holding Alert (>12h)`.
* **Commissary Frozen Storage Shelf Life:**
  - Frozen commissary stock stored in the central freezer displays batch production date and days remaining until shelf expiration.
  - Batches reaching shelf expiration trigger red alerts (`Expired` or `Expiring Today`).

### 4.3 Inventory Health & Reorder Thresholds
* **Good (Green):** Stock is above the configured reorder threshold.
* **Low Stock (Amber / Red):** Stock is at or below the safety threshold, signaling the kitchen kitchen to initiate a new prep batch.
* **Out of Stock (Red):** Zero quantity available; item cannot be added to morning cart dispatches.

### 4.4 Soft-Delete Protection (Deactivation Toggle)
To preserve historical sales integrity and audit trails:
* **No Permanent Delete:** Permanent deletion of inventory records is disabled to prevent breaking foreign keys in historical transaction records.
* **Activate / Deactivate Toggle (`<Eye />` / `<EyeOff />`):** Clicking the visibility toggle deactivates discontinued products. Inactive items are hidden from new dispatches while retaining all past sales reporting.

### 4.5 Sticky Actions & Quick Restock
The **Actions** column (`Edit`, `Restock`, `Deactivate`) is permanently pinned to the right edge (`sticky right-0`). Administrators can restock incoming kitchen batches or edit unit prices without horizontal table scrolling.

---

## 5. Module 4: Morning Cart Dispatch & Route Allocation

The **Dispatch Module** handles the morning hand-over protocol transferring stock from the central commissary to mobile carts.

### 5.1 Fleet Readiness Overview
Before initiating dispatches, review the **Fleet Readiness Card**:
* **Ready for Dispatch (Green):** Cart is operational, cleaned, and assigned a qualified vendor.
* **In Repair / Maintenance (Amber):** Cart is docked for servicing and locked against dispatch.

### 5.2 Step-by-Step Dispatch Builder
1. Navigate to **"Dispatch"** and click the orange **"+ New Dispatch"** button.
2. **Cart & Vendor Assignment:**
   - Select an available cart from the dropdown (e.g., *Cart #1 - Lacson St.*).
   - Select the assigned vendor.
3. **Target Route & Quadrant:**
   - Appoint the cart's designated route (e.g., *Bacolod Public Plaza, NGC Government Center, Shopping District*).
4. **Location Markup Pricing (Optional):**
   - For special events or premium vending locations (e.g., MassKara Festival or private catering), toggle **Location Markup** to adjust item prices for that specific shift.
5. **Stock Allocation:**
   - Enter dispatch quantities for each salable flavor.
   - The builder displays current warehouse stock balances and prevents over-allocation.
6. Click **"Confirm & Dispatch Cart"**:
   - The selected items are immediately deducted from the warehouse inventory.
   - The stock is transferred to the mobile cart's active inventory.
   - The vendor's smartphone POS updates instantly with the authorized morning load.

---

## 6. Module 5: Geospatial Fleet Tracking & Spatial Quadrant Analysis

Accessible via **"Location & Fleet"** on the administrator sidebar.

### 6.1 Real-Time Interactive Fleet Map
The map is powered by Leaflet.js and displays live coordinates streamed from vendor devices:
* 🟢 **Active Cart (Green Pin):** Cart is currently on route, active, and transmitting fresh GPS telemetry.
* 🟡 **Idle Cart (Amber Pin):** Cart has remained stationary at one location for over 15 minutes.
* ⚪ **Parked / Offline Cart (Grey Pin):** Cart is currently docked at the base commissary or vendor is off-duty.
* 🔧 **Maintenance Cart (Amber Wrench Pin):** Cart is docked under repair at the Banago Base Station.

### 6.2 0.01° Spatial Quadrant Grid Indexing
* The map overlay is divided into discrete **0.01° geographic latitude/longitude quadrants** (~1.1 km² each).
* Quadrants aggregate transaction velocity and revenue density across urban sectors.
* **Click-to-Inspect:** Click any quadrant rectangle to view historical sales density, active cart count, and top-selling siomai varieties in that sector.
* **Clean Pan Experience:** Dragging or panning the map automatically dismisses active tooltips to prevent visual clutter.

### 6.3 Route History & Trail Playback
1. Click any cart card in the fleet panel.
2. Click **"View Route History"**:
   - Review total distance traveled (km) and total active selling hours.
   - Inspect every stop with timestamps and sales recorded at that specific waypoint.
   - Click **"Play Route Trail"** to watch an animated replay of the cart's daily itinerary.

---

## 7. Module 6: Fleet Maintenance & Base Station Auto-Docking

The system features dedicated maintenance tracking to safeguard asset safety.

### 7.1 Toggling Cart Maintenance Status
1. Navigate to **"Location & Fleet"** or **"Settings > System Settings"**.
2. Locate the cart unit and toggle its status to **"In Repair / Maintenance"**.
3. **System Behavior Upon Maintenance Activation:**
   - 🔊 An audible alert chime sounds in the dashboard.
   - A real-time toast notification alerts managers that the unit is out of service.
   - The cart's map icon updates to an **Amber Wrench**.
   - The cart is **automatically docked** to the coordinates of the **BCD Siomai Banago Base Station (`10.697570, 122.955956`)**.

### 7.2 Dispatch Exclusion Guards
* Any cart marked *"In Repair"* is automatically filtered out and disabled in the **New Dispatch** builder.
* Supervisors cannot accidentally assign food stock or dispatch an unroadworthy cart.
* Once mechanics complete servicing, toggle the unit back to **"Active"** to restore immediate dispatch eligibility.

---

## 8. Module 7: Sales Transaction Ledger & Digital Receipts

Accessible via **"Sales"** on the administrator sidebar.

### 8.1 Cart Selector Toolbar
* Filter transactions across **"All Carts"** or focus on an individual unit (e.g., *Cart 1 - Plaza*).
* Filter by date ranges: **Today**, **Yesterday**, **Past 7 Days**, or **Custom Date**.

### 8.2 Segregated Category Overview
The sales overview splits performance metrics into two clean cards:
* 🥟 **Siomai Dimsum Food:** Total pieces sold, gross food revenue, and food transaction count.
* 🥤 **Beverages & Add-ons:** Total cups/servings sold, side revenue, and item breakdown.

### 8.3 Collapsible Official Receipt (OR) Drawer
* The sales ledger displays clean summary rows (`RECEIPT #`, `TIMESTAMP`, `CART`, `VENDOR`, `TOTAL AMOUNT`, `ACTIONS`).
* **Itemized Dropdown Drawer (`[ X items ▼ ]`):** Clicking the dropdown button smoothly reveals the line items (flavors, quantities, unit prices, and applied bundle discounts).
* **Digital Inspection Modal:** Click the eye icon to view the clean digital receipt card formatted in brand orange, eliminating paper printing waste.

---

## 9. Module 8: Shift Reconciliation & Leftover Restitution

Conducted each evening upon the return of mobile carts to the central commissary.

### 9.1 The Evening Reconciliation Workflow
1. Navigate to **"Dispatch"** and locate the active shift row.
2. Click **"Reconcile / End Shift"**.
3. The reconciliation modal displays the mathematical breakdown:
   - **Dispatched Morning Load:** e.g., 150 Pork Siomai.
   - **System Recorded Sales:** e.g., 135 Pork Siomai sold on POS.
   - **Physical Leftovers Count:** Input the physical pieces counted in the steamer (e.g., 15 pcs).

### 9.2 Leftover Restitution Protocol
* **Within 24-Hour Safe Window:** Unsold, safe siomai pieces are credited back to the central commissary frozen inventory under **FIFO (First-In, First-Out)** rules for priority re-dispatch the following morning.
* **Damaged / Spoilage Deduction:** Any dropped or unsellable stock is recorded as damaged, deducting its food cost from net shift profit and logging an automatic spoilage entry.

### 9.3 Cash Reconciliation & Variance Detection
* **Expected Cash:** The system calculates the exact cash due based on recorded sales and promo bundles:
  $$\text{Expected Cash} = \sum (\text{Bundles} \times ₱20) + \sum (\text{Individual Items} \times \text{Price})$$
* **Actual Cash Tendered:** Count the cash in the vendor's pouch and enter the amount.
* **Variance Indicator:**
  - **Balanced (₱0.00 Variance):** Shift is balanced; status marked as *Reconciled*.
  - **Shortage (Negative Variance):** Highlighted in red alert for supervisor inquiry.
  - **Overage (Positive Variance):** Highlighted in blue alert for verification.
4. Click **"Finalize Shift Reconciliation"** to lock the record and update the general ledger.

---

## 10. Module 9: Dynamic Operating Expenses Logging

Accessible via **"Expenses"** on the administrator navigation bar.

### 10.1 Logging Daily Operating Costs
To ensure accurate Net Profit calculations:
1. Click **"+ Add Expense"**.
2. Fill out the cost details:
   - **Title / Vendor:** e.g., *"Solane LPG 11kg Refill"* or *"Paper Packaging Supplies"*.
   - **Standard Category Tags:** Select from:
     - `Ingredients / Raw Commissary Materials`
     - `LPG & Steamer Fuel`
     - `Transportation & Gasoline`
     - `Ice & Utilities`
     - `Packaging & Disposable Supplies`
     - `Space Rental / Vending Permits`
     - `Staff Wages & Allowances`
     - `Damaged / Expired Spoilage Loss`
   - **Amount (₱):** Enter exact peso value (e.g., ₱980.00).
   - **Date & Receipt Reference:** Attach official receipt number if available.
3. Click **"Save Expense"**. The daily and monthly net profit metrics update in real-time.

### 10.2 Custom Expense Tags
Administrators can create business-specific custom expense tags via the **"Manage Tags"** toggle in the expenses toolbar.

---

## 11. Module 10: Sales Demand Forecasting & Decision Engine

Accessible via **"Forecasting"** on the administrator sidebar.

### 11.1 The 3-Outcome Actionable Decision Hero Card
The top hero card translates complex statistical trends into three clear operational directives for tomorrow's morning commissary kitchen:
* 🟢 **Increase Production by 10%:** Triggered when the rolling 7-day velocity exceeds the benchmark, directing the kitchen to prepare additional batches to prevent early stockouts.
* ⚪ **Maintain Current Volume:** Triggered during stable, predictable sales trends.
* 🔴 **Decrease Dispatch Volume:** Triggered when demand slows, advising supervisors to scale back morning loads to prevent food waste and spoilage.

### 11.2 3-Day Simple Moving Average (SMA) Engine
The primary operational forecasting algorithm calculates expected tomorrow demand using the trailing 3-day weighted sales history:
$$F_{t+1} = \frac{S_t + S_{t-1} + S_{t-2}}{3}$$
The model outputs specific piece-count recommendations per flavor (e.g., *Pork: 420 pcs, Beef: 210 pcs, Shrimp: 180 pcs*).

### 11.3 ARIMA & SARIMA Advanced Models Toggle
For academic defense and deep statistical review:
* Click **"Show ARIMA & SARIMA"** in the page header to reveal Auto-Regressive Integrated Moving Average time-series charts, AIC metrics, and seasonality projections.
* Click **"Hide ARIMA & SARIMA"** to return to the streamlined operational 3-outcome card.
* The system remembers your preference in browser `localStorage`.

---

## 12. Module 11: System Settings, Fleet Assets & Team Management

Accessible via **"Settings"** on the administrator sidebar.

### 12.1 Personal Profile Settings (`?tab=profile`)
* Update full name, contact number, and registered email address.
* Update personal account password.
* Toggle application theme between **Dark Mode** and **Light Mode**.

### 12.2 System & Business Configuration (`?tab=business`)
* Update business enterprise name, registered commissary address, and contact details.
* Set daily sales benchmark targets.
* **Food Cart Asset Management:**
  - Register new cart units (Cart ID, plate/serial number, model, assigned default route).
  - Deactivate or flag carts for scheduled mechanical overhaul.

### 12.3 Team Management & Password Resets (`?tab=team`)
* **Add New Staff:** Create user profiles for new vendors and store managers.
* **Resolve Forgotten Passwords:** When a vendor clicks *"Forgot Password"*, an alert card appears here allowing the admin to set a temporary password with single-click copy.

---

## 13. Module 12: Troubleshooting, FAQ & Operational Protocols

#### Q1: A vendor is actively selling, but their cart pin on the map is stationary or grey.
* **Remedy:** Ensure the vendor's smartphone has location enabled in device settings. Open the mobile browser (Chrome/Safari), navigate to `Site Settings > Location`, and toggle to **"Allow"**. Instruct the vendor to refresh their POS screen.

#### Q2: The cashier tapped the wrong item during an active sale. How is it corrected?
* **Remedy:** Before tapping *"Charge"*, tap the red minus `-` button or trash icon next to the item line in the cart panel to remove it.

#### Q3: Why does a food cart show as "Docked at Base Station" with a wrench icon?
* **Remedy:** The cart was marked *"In Repair / Maintenance"* by an administrator. While in this state, the cart is locked at the Banago base coordinates (`10.697570, 122.955956`) and cannot be selected for morning dispatches until toggled back to *"Active"*.

#### Q4: What is the strict protocol for unsold siomai at night?
* **Remedy:** Unsold siomai that remained within the 12-hour safe steamer holding window is returned to commissary refrigeration for priority FIFO re-dispatch the next morning. Food that exceeded holding limits or was compromised must be logged as damaged spoilage under **Expenses**.

#### Q5: Can vendors view commissary inventory or operating profit?
* **Remedy:** No. Role-Based Access Control (RBAC) middleware strictly prevents vendor accounts from accessing administrative endpoints (`/inventory`, `/dispatch`, `/expenses`, `/forecasting`, `/reports`). Vendors only access their assigned mobile POS terminal.

---
*Manual Version: 2.4.0 • Updated: September 2026 • Carlos Hilado Memorial State University (CHMSU)*
