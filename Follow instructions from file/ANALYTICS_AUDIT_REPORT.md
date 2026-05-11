# 🔍 ANALYTICS SYSTEM AUDIT REPORT

## Critical Issues Found

### 1. ❌ **Sales Trend Direction Loss (Dashboard.tsx:64)**
**Severity**: MEDIUM  
**Impact**: Sales trend always shows positive direction even if sales decreased

```javascript
// CURRENT (BUGGY)
const salesTrend = yesterdaySales > 0 
  ? Math.abs(Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100)) 
  : 0;
// Math.abs() removes the sign! -15% becomes +15%
```

**Problem**: 
- If today = ₱1000 and yesterday = ₱1200, trend = -16.67%
- But Math.abs() converts it to +16.67%
- Users can't see if sales are up or down!

**Fix Required**: Remove Math.abs() to preserve trend direction

---

### 2. ❌ **Date Key Mismatch in Reports (Reports.tsx:161-168)**
**Severity**: HIGH  
**Impact**: Sales/Expenses data missing from daily reports entirely

```javascript
// CURRENT (BUGGY)
sales.forEach((s) => { dayMapSales[s.date] = (dayMapSales[s.date] || 0) + s.total; });
// s.date is ISO format: "2026-05-11T15:30:00Z"

// BUT LATER (line 167)
const key = d.toISOString().split("T")[0];  // key = "2026-05-11"
return { ..., sales: Math.round(dayMapSales[key] || 0), ... };
// dayMapSales["2026-05-11T15:30:00Z"] !== dayMapSales["2026-05-11"]
// Result: Reports show ₱0 for all days!
```

**Problem**:
- dayMapSales stores FULL ISO timestamps like "2026-05-11T15:30:00Z"
- But enrichedDailyData looks up DATE-ONLY keys like "2026-05-11"
- They never match → Reports display empty data

**Fix Required**: Extract date-only key when aggregating dayMapSales

---

### 3. ⚠️ **Fallback Average Daily Sales (Forecasting.tsx:48)**
**Severity**: MEDIUM  
**Impact**: Inaccurate restock suggestions for products with no sales history

```javascript
const avgDailySales = productAvg[item.name] || Math.round(item.beginningStock * 0.25);
```

**Problem**:
- If product has no sales history, assumes 25% of beginning stock per day
- Beef Siomai (200 pcs): assumes 50 pcs/day → very conservative
- May lead to under-ordering for high-demand items
- New products will always show extremely optimistic stock levels

**Note**: Likely intentional for safety margin, but should be validated

---

### 4. ⚠️ **Fixed Weekend Multiplier (Forecasting.tsx:76-77)**
**Severity**: LOW  
**Impact**: Forecast may not match actual weekend demand patterns

```javascript
const isWeekend = d.getDay() === 0 || d.getDay() === 6;
const variation = isWeekend ? 1.35 : (0.9 + seededRandom() * 0.2);
```

**Problem**:
- Assumes ALL weekends universally have 35% more demand
- Not data-driven; may not reflect your specific location/product patterns
- Better: Calculate actual weekend/weekday ratio from historical data

**Risk**: Forecasts could be significantly off if your actual pattern differs

---

### 5. ❓ **Location Revenue Data Source (server/index.js:~777)**
**Severity**: HIGH  
**Impact**: Location-based analytics may be incomplete or mismatched

```javascript
const { data, error } = await query.select('user_id, location, sales');
// Queries location_history table for sales column
```

**Problem**:
- Unclear if location_history.sales column is properly populated
- May be NULL or missing for some locations
- Actual sales may be in separate sales transactions table
- If location tracking ≠ sales transactions, location revenue is wrong

**Risk**: Revenue by location analytics may show incomplete/incorrect data

---

### 6. 🔄 **Monthly Aggregation Loop Inefficiency (Reports.tsx:192-196)**
**Severity**: LOW (Optimization)  
**Impact**: Slow reports for large sales datasets

```javascript
// Current: For 6 months, iterate ALL sales 6 times
sales.forEach((s) => {
  const sDate = new Date(s.date);
  if (sDate.getMonth() === targetMonth.getMonth() && sDate.getFullYear() === targetMonth.getFullYear()) {
    monthSales += s.total;
  }
});
```

**Problem**:
- With 1000 sales records: 6 × 1000 = 6000 iterations
- Should pre-group sales by month once, then sum

**Impact**: Noticeable slowdown for systems with large transaction volumes

---

## Recommendation Priority

| Priority | Issue | Fix Time | Impact |
|----------|-------|----------|--------|
| **CRITICAL** | Date key mismatch (Reports) | 5 min | Reports showing ₱0 |
| **HIGH** | Location revenue source | 10 min | Audit data mapping |
| **MEDIUM** | Sales trend direction | 2 min | Display direction sign |
| **MEDIUM** | Fallback sales avg logic | 15 min | Validate assumption |
| **LOW** | Weekend multiplier | 20 min | Use historical data |
| **LOW** | Monthly loop efficiency | 10 min | Optional optimization |

---

## Next Steps
1. Fix date key mismatch FIRST (highest impact)
2. Verify location revenue mapping
3. Add sales trend sign preservation
4. Optimize loops for scalability
