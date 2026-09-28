/**
 * Pricing and Financial Calculation Utilities
 * Implements promo bundling (3-for-₱20), shift cash change, and gross profit metrics.
 */

export interface ItemTotalsResult {
  bundles: number;
  remainder: number;
  subtotal: number;
  standardCost: number;
  savings: number;
}

export function calculateItemTotals(
  qty: number,
  unitPrice: number,
  addOnPrice: number = 0,
  allowBundle: boolean = true
): ItemTotalsResult {
  const bundles = allowBundle ? Math.floor(qty / 3) : 0;
  const remainder = allowBundle ? qty % 3 : qty;
  const subtotal = bundles * 20 + remainder * unitPrice + addOnPrice;
  const standardCost = qty * unitPrice + addOnPrice;
  const savings = Math.max(0, standardCost - subtotal);

  return { bundles, remainder, subtotal, standardCost, savings };
}

export function calculateChange(cashTendered: number, grandTotal: number): number {
  return Math.max(0, cashTendered - grandTotal);
}

export interface GrossProfitResult {
  grossSales: number;
  expenses: number;
  cogs: number;
  netProfit: number;
  marginPct: number;
}

export function calculateGrossProfit(
  grossSales: number,
  expenses: number,
  cogs: number
): GrossProfitResult {
  const netProfit = grossSales - expenses - cogs;
  const marginPct = grossSales > 0 ? Number(((netProfit / grossSales) * 100).toFixed(1)) : 0;
  return { grossSales, expenses, cogs, netProfit, marginPct };
}
