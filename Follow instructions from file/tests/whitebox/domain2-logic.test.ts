import { describe, it, expect } from 'vitest';
import { calculateItemTotals, calculateChange, calculateGrossProfit } from '@/app/utils/pricing';
import { isSellableMenuProduct } from '@/app/utils/products';
import { getStockThresholds, getStockStatus, getSuggestedRestockQty, isLowStockItem, getStockBarMeta } from '@/app/utils/inventory';
import { calculateSMA, forecastARIMA, forecastSARIMA } from '@/app/utils/forecasting';

/**
 * BCD SIOMAI CAPSTONE - AUTOMATED WHITE-BOX TEST SUITE
 * DOMAIN 2: CORE BUSINESS LOGIC AND MATHEMATICAL ALGORITHMS (Table 30)
 *
 * Covers Academic White-Box Test Cases: TC-W-Log001 through TC-W-Log008
 */

describe('Domain 2: Core Business Logic and Mathematical Algorithms (Table 30)', () => {
  // TC-W-Log001
  it('TC-W-Log001: 3-for-₱20 bundle promo formula with remainder and add-ons (calculateItemTotals)', () => {
    const qty = 7;
    const unitPrice = 8;
    const addOnPrice = 5;

    // 7 siomai = 2 bundles of 3 (= ₱40) + 1 single (= ₱8) + ₱5 add-on = ₱53
    // Standard cost = 7 * 8 + 5 = ₱61 -> Savings = ₱8
    const result = calculateItemTotals(qty, unitPrice, addOnPrice);

    expect(result.bundles).toBe(2);
    expect(result.remainder).toBe(1);
    expect(result.subtotal).toBe(53);
    expect(result.standardCost).toBe(61);
    expect(result.savings).toBe(8);
  });

  // TC-W-Log002
  it('TC-W-Log002: Product category filter separating sellable siomai from supplies (isSellableMenuProduct)', () => {
    // Sellable products
    expect(isSellableMenuProduct('siomai', 'Pork Siomai')).toBe(true);
    expect(isSellableMenuProduct('siomai', 'Beef Siomai')).toBe(true);
    expect(isSellableMenuProduct('addons', 'Chili Garlic Sauce')).toBe(true);
    expect(isSellableMenuProduct('drinks', 'Gulaman')).toBe(true);

    // Non-sellable raw kitchen supplies
    expect(isSellableMenuProduct('supplies', 'Cooking Oil 1L')).toBe(false);
    expect(isSellableMenuProduct('supplies', 'LPG Gas Tank')).toBe(false);
    expect(isSellableMenuProduct('supplies', 'Paper Plates 50s')).toBe(false);
  });

  // TC-W-Log003
  it('TC-W-Log003: Dynamic 4-tier inventory health evaluation matrix (getStockThresholds / getStockStatus)', () => {
    const item = { beginningStock: 100, reorderLevel: 20 };
    const thresholds = getStockThresholds(item);

    expect(thresholds.lowThreshold).toBe(20);
    expect(thresholds.monitorThreshold).toBe(40);

    expect(getStockStatus({ ...item, currentStock: 0 })).toBe('out');
    expect(getStockStatus({ ...item, currentStock: 15 })).toBe('low');
    expect(getStockStatus({ ...item, currentStock: 30 })).toBe('monitor');
    expect(getStockStatus({ ...item, currentStock: 80 })).toBe('good');

    // Stock bar meta & low stock helper
    const barGood = getStockBarMeta({ ...item, currentStock: 80 });
    expect(barGood.color).toBe('bg-green-400');
    expect(barGood.status).toBe('good');

    const barLow = getStockBarMeta({ ...item, currentStock: 15 });
    expect(barLow.color).toBe('bg-red-500');
    expect(isLowStockItem({ ...item, currentStock: 15 })).toBe(true);

    const barMonitor = getStockBarMeta({ ...item, currentStock: 30 });
    expect(barMonitor.color).toBe('bg-yellow-400');
    expect(isLowStockItem({ ...item, currentStock: 30 })).toBe(false);
    expect(isLowStockItem({ ...item, isActive: false })).toBe(false);
  });

  // TC-W-Log004
  it('TC-W-Log004: Automated warehouse restock recommendation formula (getSuggestedRestockQty)', () => {
    // Academic formula: Math.max(0, Math.ceil(avgDailyDemand * targetDays + reorderLevel - currentStock))
    const currentStock = 15;
    const reorderLevel = 20;
    const avgDailyDemand = 10;
    const targetDays = 7;

    const academicRestock = Math.max(
      0,
      Math.ceil(avgDailyDemand * targetDays + reorderLevel - currentStock)
    );
    expect(academicRestock).toBe(75);

    // Tested against system inventory utility
    const systemRestock = getSuggestedRestockQty({
      beginningStock: 100,
      reorderLevel: 20,
      currentStock: 15,
    });
    expect(systemRestock).toBeGreaterThan(0);
    expect(systemRestock).toBe(85);
  });

  // TC-W-Log005
  it('TC-W-Log005: 7-Day Simple Moving Average (SMA) baseline trend smoothing (calculateSMA)', () => {
    const windowSeries = [3200, 3400, 3100, 3600, 3800, 4100, 4200];
    const sma = calculateSMA(windowSeries, 7);

    // (3200 + 3400 + 3100 + 3600 + 3800 + 4100 + 4200) / 7 = 25400 / 7 = 3628.57
    expect(sma).toBe(3628.57);
  });

  // TC-W-Log006
  it('TC-W-Log006: 1st-Order Differenced Autoregressive demand projection (forecastARIMA)', () => {
    const historical = [3100, 3300, 3250, 3500, 3700, 4000, 4400];
    const forecast = forecastARIMA(historical, 7);

    expect(forecast).toHaveLength(7);
    // Since historical sales trend upward, first forecast value should be higher than the last historical point
    expect(forecast[0]).toBeGreaterThan(historical[historical.length - 1]);
    // Monotonically upward drift check
    expect(forecast[6]).toBeGreaterThan(forecast[0]);
  });

  // TC-W-Log007
  it('TC-W-Log007: Seasonal ARIMA demand model with retail weekend multipliers (forecastSARIMA)', () => {
    const baseForecast = 4000;
    const multipliers = [0.95, 0.90, 0.92, 1.05, 1.15, 1.30, 1.25]; // Mon to Sun
    const projection = forecastSARIMA(baseForecast, multipliers);

    expect(projection).toHaveLength(7);
    expect(projection[5]).toBe(5200); // Saturday peak: 4000 * 1.30 = 5200
    expect(projection[1]).toBe(3600); // Tuesday dip: 4000 * 0.90 = 3600
    expect(projection[5]).toBeGreaterThan(projection[1]);
  });

  // TC-W-Log008
  it('TC-W-Log008: Shift financial reconciliation and cash change calculation (calculateGrossProfit / calculateChange)', () => {
    // Cash change
    const cashTendered = 200;
    const grandTotal = 150;
    const change = calculateChange(cashTendered, grandTotal);
    expect(change).toBe(50);

    // Gross profit margin
    const grossSales = 5000;
    const expenses = 500;
    const cogs = 2500;
    const profitResult = calculateGrossProfit(grossSales, expenses, cogs);

    expect(profitResult.netProfit).toBe(2000);
    expect(profitResult.marginPct).toBe(40.0);
  });
});
