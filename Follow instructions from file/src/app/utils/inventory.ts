export type StockLike = {
  beginningStock?: number;
  currentStock?: number;
  reorderLevel?: number;
  isActive?: boolean;
};

export type StockStatus = "out" | "low" | "monitor" | "good";

export function getStockThresholds(item: StockLike) {
  const beginningStock = Math.max(0, Number(item.beginningStock) || 0);
  const reorderLevel = Math.max(0, Number(item.reorderLevel) || 0);
  const lowThreshold = Math.max(reorderLevel, Math.ceil(beginningStock * 0.15));
  const monitorThreshold = Math.max(lowThreshold * 2, Math.ceil(beginningStock * 0.35));

  return { beginningStock, reorderLevel, lowThreshold, monitorThreshold };
}

export function getStockStatus(item: StockLike): StockStatus {
  const currentStock = Math.max(0, Number(item.currentStock) || 0);
  const { lowThreshold, monitorThreshold } = getStockThresholds(item);

  if (currentStock === 0) return "out";
  if (currentStock <= lowThreshold) return "low";
  if (currentStock <= monitorThreshold) return "monitor";
  return "good";
}

export function isLowStockItem(item: StockLike): boolean {
  if (item.isActive === false) return false;
  const status = getStockStatus(item);
  return status === "out" || status === "low";
}

export function getStockBarMeta(item: StockLike) {
  const currentStock = Math.max(0, Number(item.currentStock) || 0);
  const { beginningStock } = getStockThresholds(item);
  const baseline = Math.max(1, beginningStock);
  const rawWidth = Math.round((currentStock / baseline) * 100);
  const width = Math.min(100, Math.max(currentStock > 0 ? 6 : 2, rawWidth));
  const status = getStockStatus(item);

  const color =
    status === "out" || status === "low" ? "bg-red-500" :
    status === "monitor" ? "bg-yellow-400" :
    "bg-green-400";

  return { width, color, status };
}

export function getSuggestedRestockQty(item: StockLike): number {
  const currentStock = Math.max(0, Number(item.currentStock) || 0);
  const { beginningStock, lowThreshold, reorderLevel } = getStockThresholds(item);
  const targetStock = Math.max(beginningStock, lowThreshold * 3, reorderLevel * 4);

  return Math.max(0, Math.ceil(targetStock - currentStock));
}
