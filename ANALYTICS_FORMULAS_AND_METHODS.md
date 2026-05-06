# Analytics & Reports: Formulas & Processing Methods
**Date:** 2026-05-03

---

## 1. BUNDLE PRICING FORMULA (Sales.tsx)

### Configuration
```javascript
const BUNDLE_QTY = 3;          // Items per bundle
const BUNDLE_PRICE = 20;       // Price per bundle (₱20 for 3 items)
```

### Formula: `calculateItemTotals(qty, unitPrice, addOnPrice)`
**Location:** Sales.tsx:68-83

```javascript
const calculateItemTotals = (qty: number, unitPrice: number, addOnPrice: number) => {
  // Step 1: Clamp quantity to valid range (1-200)
  const safeQty = clamp(qty, 1, MAX_QTY_PER_ITEM);

  // Step 2: Ensure unit price is non-negative
  const safeUnitPrice = Math.max(0, unitPrice || 0);

  // Step 3: Calculate bundles (integer division)
  const bundles = Math.floor(safeQty / BUNDLE_QTY);        // e.g., 7 ÷ 3 = 2 bundles

  // Step 4: Calculate remainder
  const remainder = safeQty % BUNDLE_QTY;                 // e.g., 7 % 3 = 1 item

  // Step 5: Calculate base total
  const baseTotal = bundles * BUNDLE_PRICE + remainder * safeUnitPrice;
  // = (2 × ₱20) + (1 × ₱8) = ₱40 + ₱8 = ₱48

  // Step 6: Add one-time add-ons (per order, not per item)
  const finalTotal = baseTotal + addOnPrice;
  // = ₱48 + ₱5 (Toasted Garlic) = ₱53

  return {
    qty: safeQty,
    unitPrice: safeUnitPrice,
    bundles,                      // Number of bundles used
    remainder,                     // Items left after bundling
    total: finalTotal,             // Final price
    bundleApplied: bundles > 0,   // Was bundling applied?
    bundleSummary: `${bundles}x${BUNDLE_QTY} for ₱${BUNDLE_PRICE}`
  };
};
```

### Example: 7 Shrimp Siomai @ ₱8 + Toasted Garlic ₱5
```
Quantity: 7 pcs
Unit Price: ₱8/pc
Add-ons: ₱5 (Toasted Garlic, once per order)

Calculation:
  Bundles = 7 ÷ 3 = 2 bundles
  Remainder = 7 % 3 = 1 item

  Base Total = (2 × ₱20) + (1 × ₱8)
             = ₱40 + ₱8
             = ₱48

  Final Total = ₱48 + ₱5 = ₱53

Result: 7 items for ₱53 (vs ₱56 if bought per piece)
Savings: ₱3 (bundle discount)
```

---

## 2. TRANSACTION TOTALS AGGREGATION (Reports.tsx)

### Daily Aggregation Formula
**Location:** Reports.tsx:150-158

```javascript
// Build map of daily sales: { "2026-05-03": 450, "2026-05-02": 320, ... }
const dayMapSales: Record<string, number> = {};
sales.forEach((s) => {
  dayMapSales[s.date] = (dayMapSales[s.date] || 0) + s.total;
});
//              ├─ Extract date key (YYYY-MM-DD)
//              └─ Add transaction total to running sum

// Example:
// Sales on 2026-05-03:
//   Txn 1: Shrimp Siomai × 7 + Garlic = ₱53
//   Txn 2: Beef Siomai × 5 + Chili = ₱32
// Result: dayMapSales["2026-05-03"] = ₱85
```

### Weekly Aggregation Formula
**Location:** Reports.tsx:162-173

```javascript
// Generate 4 weeks of data (most recent week = Week 4)
const liveWeekly = Array.from({ length: 4 }).map((_, weekIdx) => {
  let weekSales = 0;
  let weekExpenses = 0;

  // Loop through 7 days in week
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const d = new Date();
    d.setDate(today.getDate() - (3 - weekIdx) * 7 - dayOffset);
    const key = d.toISOString().split("T")[0];

    weekSales += dayMapSales[key] || 0;         // Sum daily sales
    weekExpenses += dayMapExpenses[key] || 0;   // Sum daily expenses
  }

  return {
    week: `Week ${weekIdx + 1}`,
    sales: Math.round(weekSales),
    expenses: Math.round(weekExpenses),
    label: `Week ${weekIdx + 1}`
  };
});

// Example: Week 1 aggregation
// Days in week: [Mon, Tue, Wed, Thu, Fri, Sat, Sun]
// Sales: ₱450 + ₱320 + ₱280 + ₱510 + ₱380 + ₱420 + ₱390 = ₱2,750
```

### Monthly Aggregation Formula
**Location:** Reports.tsx:176-194

```javascript
// Generate 6 months of data (most recent month = Month 6)
const liveMonthly = Array.from({ length: 6 }).map((_, monthIdx) => {
  const targetMonth = new Date(today.getFullYear(), today.getMonth() - (5 - monthIdx), 1);
  let monthSales = 0;
  let monthExpenses = 0;

  // Iterate through all sales
  sales.forEach((s) => {
    const sDate = new Date(s.date);

    // Check if sale occurred in target month
    if (sDate.getMonth() === targetMonth.getMonth() &&
        sDate.getFullYear() === targetMonth.getFullYear()) {
      monthSales += s.total;  // Add to month total
    }
  });

  // Iterate through all expenses
  expenses.forEach((e) => {
    const eDate = new Date(e.date);

    if (eDate.getMonth() === targetMonth.getMonth() &&
        eDate.getFullYear() === targetMonth.getFullYear()) {
      monthExpenses += e.amount;
    }
  });

  return {
    month: targetMonth.toLocaleDateString("en-US", { month: "short" }),
    sales: Math.round(monthSales),
    expenses: Math.round(monthExpenses),
    label: monthLabel
  };
});

// Example: May 2026 aggregation
// All May dates → sum sales & expenses
// Result: monthSales = ₱12,450 (May total)
```

---

## 3. PROFIT METRICS FORMULAS

### Gross Profit Formula
**Location:** Reports.tsx:220-223

```javascript
const totalSales = chartData.reduce((s, d) => s + d.sales, 0);
//                 Sum all period sales

const totalExpenses = chartData.reduce((s, d) => s + (d.expenses || 0), 0);
//                    Sum all period expenses

const grossProfit = totalSales - totalExpenses;
// Format: ₱X (shows +₱ if positive, -₱ if negative)

// Example (Daily Report, 10 days):
// Total Sales = ₱8,500
// Total Expenses = ₱2,100
// Gross Profit = ₱8,500 - ₱2,100 = ₱6,400 ✅
```

### Profit Margin Formula
**Location:** Reports.tsx:223

```javascript
const profitMargin = totalSales > 0
  ? ((grossProfit / totalSales) * 100).toFixed(1)
  : "0.0";

// Formula: (Profit ÷ Sales) × 100 = Margin %
// Protects against division by zero

// Example:
// Gross Profit = ₱6,400
// Total Sales = ₱8,500
// Profit Margin = (₱6,400 ÷ ₱8,500) × 100 = 75.3%

// Interpretation:
//   75.3% = Very healthy (> 30% is good)
//   50% = Medium (break-even at 50%)
//   20% = Low (below 20% is concerning)
```

### Per-Period Profit Calculation
**Location:** Reports.tsx:304-305 (Print), 347-348 (CSV), 609-610 (Mobile), 670-671 (Table)

```javascript
// For each period (daily/weekly/monthly)
const profit = row.sales - (row.expenses || 0);
const margin = row.sales > 0
  ? ((profit / row.sales) * 100).toFixed(1)
  : "0.0";
const isProfit = profit >= 0;  // Green if ≥ 0, Red if < 0

// Example (Day 1):
// Sales: ₱850
// Expenses: ₱200
// Profit: ₱650 (displayed as "+₱650" in green)
// Margin: 76.5%
```

---

## 4. MARGIN THRESHOLD THRESHOLDS (Health Assessment)

**Location:** Reports.tsx:687-692

```javascript
// Progress bar color coding based on margin %
const marginColor =
  Number(margin) >= 35 ? "bg-green-400"   // ✅ Excellent (>= 35%)
  : Number(margin) >= 20 ? "bg-orange-400" // ⚠️ Good (20-34%)
  : "bg-red-400";                          // ❌ Poor (< 20%)

// Badge color coding
const badgeColor =
  Number(margin) >= 30
    ? "bg-green-50 text-green-600"   // ✅ Great (>= 30%)
    : "bg-yellow-50 text-yellow-600"; // ⚠️ Fair (< 30%)

// Visual representation:
// 35% ████████████████████████ [Green]
// 25% ████████████ [Orange]
// 15% ███████ [Red]
```

---

## 5. CONSUMABLES REPORT FORMULAS (Backend)

### Quantity Used Calculation
**Location:** server/index.js:2180

```javascript
const quantityUsed = Math.max(0, quantityOut - quantityReturned);
// Used = Dispatched - Returned
// Prevents negative values (max 0)

// Example (LPG):
// Quantity Out: 10 tanks
// Quantity Returned: 3 tanks
// Quantity Used: 10 - 3 = 7 tanks
// Note: 7 tanks were truly consumed in operations
```

### Used Cost Calculation
**Location:** server/index.js:2182

```javascript
const usedCost = Number((quantityUsed * unitPrice).toFixed(2));
// Used Cost = Quantity Used × Unit Price
// Rounded to 2 decimal places for currency

// Example (LPG):
// Quantity Used: 7 tanks
// Unit Price: ₱250/tank
// Used Cost: (7 × ₱250).toFixed(2) = ₱1,750.00
```

### Aggregation by Item
**Location:** server/index.js:2231-2235

```javascript
// For each consumable item, aggregate across all records:
itemAgg.totalOut += row.quantityOut;           // Sum all dispatched
itemAgg.totalReturned += row.quantityReturned; // Sum all returned
itemAgg.totalUsed += row.quantityUsed;         // Sum all used
itemAgg.totalUsedCost += row.usedCost;         // Sum all used costs
itemAgg.dispatchSet.add(row.dispatchId);       // Count unique dispatches

// Example aggregation (Cooking Oil, all period):
// Dispatch 1: 5L out, 2L back, 3L used (₱540)
// Dispatch 2: 8L out, 4L back, 4L used (₱720)
// Dispatch 3: 6L out, 1L back, 5L used (₱900)
// ─────────────────────────────────────────
// Total Out: 19L
// Total Returned: 7L
// Total Used: 12L
// Total Cost: ₱2,160
```

### Aggregation by Day
**Location:** server/index.js:2248-2250

```javascript
const dayKey = String(row.dispatchDate || '').split('T')[0];
// Extract YYYY-MM-DD from timestamp

dayAgg.totalUsedCost += row.usedCost;     // Sum daily consumable cost
dayAgg.totalUsedQty += row.quantityUsed;  // Sum daily quantity used
dayAgg.dispatchSet.add(row.dispatchId);   // Count dispatches per day

// Example (Daily breakdown):
// 2026-05-03: ₱850 cost, 12 units consumed, 4 dispatches
// 2026-05-04: ₱920 cost, 15 units consumed, 5 dispatches
```

### Summary Totals
**Location:** server/index.js:2275-2280

```javascript
const summary = {
  dispatchCount: dispatchIdSet.size,
  // Count unique dispatches (not duplicate items)

  recordCount: records.length,
  // Total consumable line items

  totalUsedCost: Number(
    records.reduce((sum, row) => sum + Number(row.usedCost || 0), 0)
      .toFixed(2)
  ),
  // Sum all used costs across all records

  totalUsedQty: Number(
    records.reduce((sum, row) => sum + Number(row.quantityUsed || 0), 0)
      .toFixed(2)
  ),
  // Sum all quantities used
};

// Example Summary:
// {
//   dispatchCount: 32,        // 32 unique dispatch events
//   recordCount: 108,         // 108 consumable line items
//   totalUsedCost: 12450.00,  // ₱12,450 spent on consumables
//   totalUsedQty: 245.50      // 245.5 units consumed (L, kg, etc)
// }
```

---

## 6. SORTING & ORDERING METHODS

### Sorting by Cost (Descending - Most Expensive First)
**Location:** server/index.js:2264

```javascript
.sort((a, b) => b.totalUsedCost - a.totalUsedCost);
// Consumables sorted: Highest cost → Lowest cost
// Helps identify where money is being spent

// Example order:
// 1. Engine Oil: ₱4,200
// 2. LPG: ₱3,500
// 3. Cooking Oil: ₱2,160
// 4. Gasoline: ₱2,100
```

### Sorting by Date (Ascending - Oldest First)
**Location:** server/index.js:2273

```javascript
.sort((a, b) => (a.date < b.date ? -1 : 1));
// Daily records sorted: Earliest date → Latest date
// Chronological progression for trend analysis
```

### Sorting Records (Most Recent First)
**Location:** server/index.js:2286-2289

```javascript
records.sort((a, b) => {
  // Primary: Sort by dispatch date (newest first)
  if (a.dispatchDate === b.dispatchDate) {
    // Secondary: If same date, sort by time (latest first)
    return String(b.dispatchTime || '').localeCompare(String(a.dispatchTime || ''));
  }
  // Reverse chronological order (DESC)
  return String(b.dispatchDate || '').localeCompare(String(a.dispatchDate || ''));
});

// Example order:
// 2026-05-03 19:30 (latest)
// 2026-05-03 14:15
// 2026-05-03 09:00
// 2026-05-02 18:45
// 2026-05-02 12:00 (oldest)
```

---

## 7. FILTERING METHODS

### Consumable Item Detection
**Location:** server/index.js:2122-2131

```javascript
const isConsumableItem = (item) => {
  // Method 1: Check category field
  const categoryKey = normalizeConsumableKey(item?.item_category);
  if (['fuel', 'lpg', 'consumables', 'consumable'].includes(categoryKey)) {
    return true;  // Fast exit if category matches
  }

  // Method 2: Check item name (fallback for mislabeled items)
  const nameKey = normalizeConsumableKey(item?.item_name);
  return nameKey.includes('oil')       // Cooking Oil, Engine Oil, Motor Oil
      || nameKey.includes('lpg')       // LPG, Gas
      || nameKey.includes('gasoline')  // Gasoline, Petrol
      || nameKey.includes('fuel')      // Fuel
      || nameKey.includes('gas tank'); // Gas Tank, LPG Tank
};

// Decision Tree:
// Is item category 'fuel|lpg|consumables'? → YES: Include
// Does name contain 'oil|lpg|gasoline|fuel|gas tank'? → YES: Include
// Otherwise → NO: Exclude from consumables report
```

---

## 8. DATA NORMALIZATION

### Category Key Normalization
**Location:** Reports.tsx:201 (Frontend), server/index.js:2121 (Backend)

```javascript
const normalizeItemName = (value?: string) =>
  String(value || "").toLowerCase();
// Example: "Cooking Oil" → "cooking oil"

const normalizeConsumableKey = (value) =>
  String(value || '')
    .toLowerCase()                    // Convert to lowercase
    .replace(/[^a-z0-9]+/g, ' ')     // Replace non-alphanumeric with spaces
    .trim();                          // Remove leading/trailing spaces

// Examples:
// "COOKING_OIL" → "cooking oil"
// "LPG/Gas Tank" → "lpg gas tank"
// "  Engine-Oil  " → "engine oil"
// "  " → ""
```

---

## 9. EXPORT METHODS

### CSV Export Formula
**Location:** Reports.tsx:344-359

```javascript
const headers = ["Period", "Sales", "Expenses", "Gross Profit", "Margin (%)"];

const rows = chartData.map((row) => {
  const profit = row.sales - (row.expenses || 0);
  const margin = row.sales > 0
    ? ((profit / row.sales) * 100).toFixed(1)
    : "0.0";

  return [row.label, row.sales, row.expenses || 0, profit, margin];
});

const csv = [headers, ...rows]
  .map((r) => r.join(","))    // Join columns with commas
  .join("\n");                 // Join rows with newlines

// Example CSV output:
// Period,Sales,Expenses,Gross Profit,Margin (%)
// Day 1,850,200,650,76.5
// Day 2,920,250,670,72.8
// Day 3,680,180,500,73.5
// ...
```

### Margin Classification (Visual)
**Location:** Reports.tsx:722

```javascript
// Count profitable periods
chartData.filter((r) => r.sales > (r.expenses || 0)).length / chartData.length

// Example: "7/10 profitable"
// 7 out of 10 periods had positive profit
// 70% success rate
```

---

## 10. REAL-WORLD CALCULATION EXAMPLE

### Complete Transaction → Report Flow

**Step 1: Vendor Records Sale**
```
Vendor: Maria
Date: 2026-05-03
Product: Shrimp Siomai
Quantity: 7 pcs @ ₱8/pc
Add-ons: Toasted Garlic ₱5 (once per order)
```

**Step 2: Bundle Pricing Applied**
```
Bundles = 7 ÷ 3 = 2 bundles
Remainder = 7 % 3 = 1 item

Base Total = (2 × ₱20) + (1 × ₱8) = ₱48
Add-ons = ₱5 (once only)
Transaction Total = ₱53 ✅
```

**Step 3: Transaction Stored**
```
INSERT INTO sales:
{
  date: "2026-05-03",
  product: "Shrimp Siomai",
  quantity: 7,
  unitPrice: ₱8,
  total: ₱53,
  user_id: 2,  // Maria
  cart_id: 1
}
```

**Step 4: Report Aggregation (Daily)**
```
dayMapSales["2026-05-03"] = ₱53
// + other transactions from same day
// = daily total

Example: 3 transactions on 2026-05-03:
• Transaction 1: ₱53 (7x Shrimp + Garlic)
• Transaction 2: ₱32 (5x Beef + Chili)
• Transaction 3: ₱45 (6x Special + Soy)
─────────────────────────────────────
Daily Total Sales: ₱130
```

**Step 5: Profit Calculation (Daily)**
```
Daily Sales = ₱130
Daily Expenses = ₱25
Daily Gross Profit = ₱130 - ₱25 = ₱105
Daily Profit Margin = (₱105 ÷ ₱130) × 100 = 80.8% ✅

Color: Green (> 35%)
Status: Excellent
```

**Step 6: Monthly Aggregation**
```
May 2026 Sales:
• Week 1: ₱2,450
• Week 2: ₱2,680
• Week 3: ₱2,320
• Week 4: ₱2,550
─────────────────
Total May Sales: ₱10,000

May Expenses: ₱3,000
May Profit: ₱7,000
May Margin: 70% (Healthy!)
```

---

## Summary Table: All Formulas

| Formula | Purpose | Location | Example |
|---------|---------|----------|---------|
| **bundles = qty ÷ 3** | Bundle count | Sales.tsx:71 | 7 ÷ 3 = 2 |
| **remainder = qty % 3** | After bundling | Sales.tsx:72 | 7 % 3 = 1 |
| **total = (bundles × ₱20) + (remainder × price)** | Transaction price | Sales.tsx:73 | (2×20) + (1×8) = ₱48 |
| **daySum = Σ transaction.total** | Daily sales | Reports.tsx:150 | ₱130 |
| **weekSum = Σ 7 × daySum** | Weekly sales | Reports.tsx:169 | ₱2,680 |
| **monthSum = Σ all days in month** | Monthly sales | Reports.tsx:181 | ₱10,000 |
| **profit = sales - expenses** | Gross profit | Reports.tsx:304 | ₱130 - ₱25 = ₱105 |
| **margin = (profit ÷ sales) × 100** | Profit %age | Reports.tsx:305 | (105÷130)×100 = 80.8% |
| **used = out - returned** | Consumables used | server:2180 | 10 - 3 = 7 |
| **usedCost = used × unitPrice** | Consumable cost | server:2182 | 7 × ₱250 = ₱1,750 |

---

*Documentation generated: 2026-05-03*
