import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router";
import { Package, Plus, Edit2, AlertTriangle, Search, X, Check, RefreshCw, Calendar, Eye, EyeOff, Trash2, RotateCcw, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { InventoryItem } from "../context/AppContext";
import { getStockBarMeta, getStockStatus, getSuggestedRestockQty, isLowStockItem } from "../utils/inventory";

export type FreshnessMeta = {
  label: string;
  type: 'shift-fresh' | 'shift-holding' | 'shift-expired' | 'frozen-batch' | 'general-batch';
  badgeStyle: string;
  isOver12h: boolean;
  hours: number;
  days: number;
  tooltip: string;
};

const getFreshnessMeta = (
  mfgDate: string | null | undefined,
  category?: string | null,
  isDark: boolean = false
): FreshnessMeta | null => {
  if (!mfgDate) return null;
  const isDimsum = category === "siomai" || !category;

  // If date-only string (YYYY-MM-DD), default to standard 5:00 AM morning batch preparation time
  const dateStr = mfgDate.includes('T') ? mfgDate : `${mfgDate}T05:00:00`;
  const mfgTime = new Date(dateStr).getTime();
  if (isNaN(mfgTime)) return null;

  const diffMs = Date.now() - mfgTime;
  const hours = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60)));
  const days = Math.floor(hours / 24);

  // Check if prepared today (within 24h of morning prep)
  const isTodayShift = hours < 24;

  if (isDimsum) {
    if (isTodayShift) {
      if (hours < 8) {
        return {
          label: hours === 0 ? 'Fresh (<1h)' : `Fresh (${hours}h)`,
          type: 'shift-fresh',
          badgeStyle: isDark
            ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
            : 'bg-emerald-50 text-emerald-700 border border-emerald-200',
          isOver12h: false,
          hours,
          days,
          tooltip: `Today's cart shift prep: Steamed ${hours}h ago (within safe 12h holding window).`,
        };
      }
      if (hours <= 12) {
        return {
          label: `Holding (${hours}h)`,
          type: 'shift-holding',
          badgeStyle: isDark
            ? 'bg-blue-950/60 text-blue-300 border border-blue-800/60'
            : 'bg-blue-50 text-blue-700 border border-blue-200',
          isOver12h: false,
          hours,
          days,
          tooltip: `Active cart shift: ${hours}h on heated holding (safe limit: 12h max).`,
        };
      }
      return {
        label: `Past 12h (${hours}h)`,
        type: 'shift-expired',
        badgeStyle: isDark
          ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
          : 'bg-amber-50 text-amber-700 border border-amber-200',
        isOver12h: true,
        hours,
        days,
        tooltip: `Cooked shift limit exceeded (${hours}h elapsed). Steamed dimsum must be consumed or cleared after 12 hours.`,
      };
    }

    // Previous days' commissary production batch: STORED FROZEN
    // In dimsum food operations, batches made 1-4 days ago are safe frozen storage inventory.
    return {
      label: days === 1 ? 'Frozen (1d)' : `Frozen (${days}d)`,
      type: 'frozen-batch',
      badgeStyle: isDark
        ? 'bg-slate-800 text-slate-300 border border-slate-700'
        : 'bg-slate-100 text-slate-700 border border-slate-200',
      isOver12h: false,
      hours,
      days,
      tooltip: `Commissary frozen inventory: Produced ${days} day${days > 1 ? 's' : ''} ago. Safe storage tracked by Expiration Date.`,
    };
  }

  // Non-dimsum (Sauces, supplies, packaging)
  return {
    label: days === 0 ? 'Today' : `${days}d in stock`,
    type: 'general-batch',
    badgeStyle: isDark
      ? 'bg-slate-800 text-slate-400 border border-slate-700'
      : 'bg-gray-100 text-gray-600 border border-gray-200',
    isOver12h: false,
    hours,
    days,
    tooltip: `Stock batch received/produced ${days} day${days > 1 ? 's' : ''} ago.`,
  };
};

const getExpiryMeta = (expDate: string | null | undefined, isDark: boolean = false) => {
  if (!expDate) return null;
  const days = Math.floor((new Date(expDate + 'T00:00:00').getTime() - Date.now()) / 86400000);
  if (days < 0) {
    return {
      label: `Expired (${Math.abs(days)}d ago)`,
      days,
      level: 'expired' as const,
      badgeStyle: isDark ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60' : 'bg-rose-50 text-rose-700 border border-rose-200',
      tooltip: 'Passed safe storage shelf life. Do not dispatch or sell.',
    };
  }
  if (days === 0) {
    return {
      label: 'Expires Today!',
      days,
      level: 'today' as const,
      badgeStyle: isDark ? 'bg-orange-950/60 text-orange-300 border border-orange-800/60' : 'bg-orange-50 text-orange-700 border border-orange-200',
      tooltip: 'Final day of safe storage shelf life. Prioritize immediate cart dispatch or consumption.',
    };
  }
  if (days <= 3) {
    return {
      label: `Expires in ${days}d`,
      days,
      level: 'critical' as const,
      badgeStyle: isDark ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60' : 'bg-amber-50 text-amber-700 border border-amber-200',
      tooltip: `Storage shelf life ends in ${days} days. Prioritize FIFO dispatch.`,
    };
  }
  if (days <= 7) {
    return {
      label: `Expires in ${days}d`,
      days,
      level: 'soon' as const,
      badgeStyle: isDark ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/50' : 'bg-emerald-50 text-emerald-700 border border-emerald-200',
      tooltip: `Valid commissary storage: ${days} days remaining before expiration.`,
    };
  }
  return {
    label: `Expires in ${days}d`,
    days,
    level: 'ok' as const,
    badgeStyle: isDark ? 'bg-slate-800 text-slate-300 border border-slate-700' : 'bg-gray-100 text-gray-700 border border-gray-200',
    tooltip: `Healthy storage shelf life: ${days} days remaining.`,
  };
};

const FreshnessBadge = ({
  mfgDate,
  category,
  currentStock,
  isDark,
}: {
  mfgDate?: string | null;
  category?: string | null;
  currentStock?: number;
  isDark: boolean;
}) => {
  if (currentStock === 0) return <span className={`text-xs whitespace-nowrap ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>— (Depleted)</span>;
  const meta = getFreshnessMeta(mfgDate, category, isDark);
  if (!meta) return <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>—</span>;

  return (
    <span
      className={`inline-flex items-center justify-center gap-1 min-w-[100px] px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap text-center ${meta.badgeStyle}`}
      title={meta.tooltip}
    >
      {meta.isOver12h && <AlertTriangle className="w-3 h-3 flex-shrink-0" />}
      <span>{meta.label}</span>
    </span>
  );
};

const ExpiryBadge = ({ expDate, currentStock, isDark }: { expDate?: string | null; currentStock?: number; isDark: boolean }) => {
  if (currentStock === 0) return <span className={`text-xs whitespace-nowrap ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>— (Depleted)</span>;
  const meta = getExpiryMeta(expDate, isDark);
  if (!meta) return <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>—</span>;
  return (
    <span
      className={`inline-flex items-center justify-center gap-1 min-w-[100px] px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap text-center ${meta.badgeStyle}`}
      title={meta.tooltip}
    >
      {(meta.level === 'expired' || meta.level === 'today' || meta.level === 'critical') && <AlertTriangle className="w-3 h-3 flex-shrink-0" />}
      <span>{meta.label}</span>
    </span>
  );
};

export const INVENTORY_CATEGORIES = [
  { value: "siomai", label: "Siomai (Food Item)", shortLabel: "Siomai", promoEligible: true },
  { value: "drinks", label: "Drinks & Beverages", shortLabel: "Drinks", promoEligible: false },
  { value: "add-ons", label: "Add-ons & Sides", shortLabel: "Add-ons", promoEligible: false },
  { value: "sauce", label: "Sauce & Condiments", shortLabel: "Sauces", promoEligible: false },
  { value: "supplies", label: "Supplies & Packaging", shortLabel: "Supplies", promoEligible: false },
] as const;

const getCategoryColors = (category: string, isDark: boolean): string => {
  const colorMap: Record<string, Record<string, string>> = {
    siomai: { light: "bg-orange-100 text-orange-700", dark: "bg-slate-800 text-orange-400" },
    drinks: { light: "bg-cyan-100 text-cyan-700", dark: "bg-slate-800 text-cyan-400" },
    "add-ons": { light: "bg-amber-100 text-amber-700", dark: "bg-slate-800 text-amber-400" },
    sauce: { light: "bg-red-100 text-red-700", dark: "bg-slate-800 text-red-400" },
    supplies: { light: "bg-blue-100 text-blue-700", dark: "bg-slate-800 text-blue-400" },
  };
  return colorMap[category]?.[isDark ? "dark" : "light"] || (isDark ? "bg-slate-800 text-gray-400" : "bg-gray-100 text-gray-600");
};

const StatusBadge = ({ item, isDark }: { item: InventoryItem, isDark: boolean }) => {
  const stockStatus = getStockStatus(item);
  const expiryMeta = getExpiryMeta(item.expirationDate, isDark);
  const freshnessMeta = getFreshnessMeta(item.manufacturingDate, item.category, isDark);

  // 1. Critical Food Safety: Shelf life expired
  if (expiryMeta && expiryMeta.level === 'expired') {
    return (
      <span
        className={`inline-flex items-center justify-center gap-1 min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
          isDark ? "bg-rose-950/70 text-rose-300 border border-rose-800/70" : "bg-red-100 text-red-700 border border-red-300"
        }`}
        title="Food safety violation: Safe shelf life has expired. Do not sell or dispatch."
      >
        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
        <span>Expired</span>
      </span>
    );
  }

  // 2. Critical Food Safety: Shelf life expires today
  if (expiryMeta && expiryMeta.level === 'today') {
    return (
      <span
        className={`inline-flex items-center justify-center gap-1 min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
          isDark ? "bg-orange-950/70 text-orange-300 border border-orange-800/70" : "bg-orange-100 text-orange-700 border border-orange-300"
        }`}
        title="Expires today: Prioritize for immediate cart dispatch."
      >
        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
        <span>Expiring Today</span>
      </span>
    );
  }

  // 3. Physical Stock: Out of Stock
  if (stockStatus === "out") {
    return (
      <span
        className={`inline-flex items-center justify-center min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
          isDark ? "bg-rose-950/60 text-rose-300 border border-rose-800/60" : "bg-red-50 text-red-700 border border-red-200"
        }`}
      >
        Out of Stock
      </span>
    );
  }

  // 4. Physical Stock: Low Stock
  if (stockStatus === "low") {
    return (
      <span
        className={`inline-flex items-center justify-center gap-1 min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
          isDark ? "bg-rose-950/60 text-rose-300 border border-rose-800/60" : "bg-red-50 text-red-600 border border-red-200"
        }`}
      >
        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
        <span>Low Stock</span>
      </span>
    );
  }

  // 5. Shift Freshness Warning: Steamed dimsum past 12h holding window
  if (freshnessMeta && freshnessMeta.isOver12h && freshnessMeta.type === 'shift-expired') {
    return (
      <span
        className={`inline-flex items-center justify-center gap-1 min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
          isDark ? "bg-amber-950/60 text-amber-300 border border-amber-800/60" : "bg-amber-50 text-amber-700 border border-amber-200"
        }`}
        title="Shift holding alert: Prepped dimsum exceeded 12-hour safe holding limit."
      >
        <AlertTriangle className="w-3 h-3 flex-shrink-0" />
        <span>Holding Alert</span>
      </span>
    );
  }

  // 6. Physical Stock: Monitor
  if (stockStatus === "monitor") {
    return (
      <span
        className={`inline-flex items-center justify-center min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
          isDark ? "bg-amber-950/60 text-amber-300 border border-amber-800/60" : "bg-yellow-50 text-yellow-700 border border-yellow-200"
        }`}
      >
        Monitor
      </span>
    );
  }

  // 7. Safe and Healthy
  return (
    <span
      className={`inline-flex items-center justify-center min-w-[96px] px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap text-center ${
        isDark ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/60" : "bg-green-50 text-green-700 border border-green-200"
      }`}
    >
      Good
    </span>
  );
};

export function Inventory() {
  const navigate = useNavigate();
  const { inventory, setInventory, lowStockItems, isAdmin, isVendor, addInventory, updateInventory, deleteInventory, toggleInventoryActive, sales, addExpense } = useApp();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [showInactive, setShowInactive] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Partial<InventoryItem>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [vendorDispatchItems, setVendorDispatchItems] = useState<any[]>([]);
  const [allDispatches, setAllDispatches] = useState<any[]>([]);
  const [isDark, setIsDark] = useState(false);
  const [mobileView, setMobileView] = useState<"cards" | "table">(() => {
    if (typeof window === "undefined") return "cards";
    return (localStorage.getItem("bcd_mobile_view") as "cards" | "table") || "cards";
  });
  const [newItem, setNewItem] = useState<Record<string, any>>({
    name: "", category: "siomai", beginningStock: "",
    currentStock: "", reorderLevel: "", unit: "pcs", price: "",
    manufacturingDate: "", expirationDate: "", releasedDate: "",
  });
  const [inspectReturnItem, setInspectReturnItem] = useState<{ item: InventoryItem; comp: any } | null>(null);
  const [itemToDispose, setItemToDispose] = useState<{
    item: InventoryItem;
    defaultQty: number;
    reason: string;
    isReturnStock: boolean;
  } | null>(null);
  const [disposeQty, setDisposeQty] = useState<number>(1);
  const [disposeReason, setDisposeReason] = useState<string>("[Expired] Passed safe commissary shelf-life date");
  const [recordLossExpense, setRecordLossExpense] = useState<boolean>(true);
  const [isDisposing, setIsDisposing] = useState(false);
  const [disposedReturns, setDisposedReturns] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem("bcd_disposed_returns");
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  });

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(darkMode);
    const handleDarkModeChange = (e: any) => setIsDark(e.detail.isDark);
    window.addEventListener('darkModeChange', handleDarkModeChange);
    return () => window.removeEventListener('darkModeChange', handleDarkModeChange);
  }, []);

  useEffect(() => { localStorage.setItem("bcd_mobile_view", mobileView); }, [mobileView]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_BASE || "http://localhost:4000"}/api/dispatches`, { credentials: "include" })
      .then((r) => r.ok ? r.json() : [])
      .then((data) => {
        if (Array.isArray(data)) setAllDispatches(data);
      })
      .catch(() => setAllDispatches([]));
  }, [sales]);

  useEffect(() => {
    if (!isVendor) return;
    fetch(`${import.meta.env.VITE_API_BASE || "http://localhost:4000"}/api/dispatches/today`, { credentials: "include" })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        const dispatchItems = Array.isArray(data?.items)
          ? data.items
              .map((item: any, idx: number) => {
                const qtyOut = Number(item?.quantityOut || 0);
                const qtySold = Number(item?.quantitySold || 0);
                const remaining = Math.max(0, qtyOut - qtySold);
                return {
                  id: Number(item?.id || idx + 1),
                  name: String(item?.itemName || '').trim(),
                  category: typeof item?.itemCategory === "string" ? item.itemCategory : null,
                  currentStock: remaining,
                  beginningStock: qtyOut,
                  reorderLevel: 10,
                  unit: String(item?.unit || 'pcs'),
                  price: Number(item?.unitPrice || 0),
                };
              })
              .filter((item) => item.name)
          : [];
        setVendorDispatchItems(dispatchItems);
      })
      .catch(() => setVendorDispatchItems([]));
  }, [isVendor, sales]);

  const displayInventory = isVendor ? vendorDispatchItems : inventory;

  const today = new Date().toISOString().split('T')[0];
  const expiringSoonCount = inventory.filter((i) => {
    if (!i.expirationDate || i.isActive === false) return false;
    const days = Math.floor((new Date(i.expirationDate + 'T00:00:00').getTime() - Date.now()) / 86400000);
    return days <= 7;
  }).length;

  // Track returned inventory from completed/reconciled cart shifts
  const returnedStockMap = useMemo(() => {
    const map = new Map<string, { totalReturned: number; lastDate: string; lastCart: string }>();
    (allDispatches || []).forEach((d: any) => {
      if (d.status === 'returned' || d.status === 'reconciled') {
        (d.items || []).forEach((item: any) => {
          const qty = Number(item.quantityReturned || 0);
          if (qty > 0 && item.itemName) {
            const key = String(item.itemName).trim().toLowerCase();
            const existing = map.get(key) || { totalReturned: 0, lastDate: d.dispatchDate || '', lastCart: d.cartName || '' };
            map.set(key, {
              totalReturned: existing.totalReturned + qty,
              lastDate: d.dispatchDate && d.dispatchDate > existing.lastDate ? d.dispatchDate : existing.lastDate,
              lastCart: d.cartName || existing.lastCart,
            });
          }
        });
      }
    });
    return map;
  }, [allDispatches]);

  // Helper to determine active returned stock vs fresh production
  const getItemStockComposition = (item: InventoryItem) => {
    const itemKey = item.name.trim().toLowerCase();
    const ret = returnedStockMap.get(itemKey);
    const stock = Math.max(0, Number(item.currentStock || 0));
    const alreadyDisposed = disposedReturns[itemKey] || 0;
    const effectiveTotalReturned = Math.max(0, (ret?.totalReturned || 0) - alreadyDisposed);

    if (!ret || effectiveTotalReturned <= 0 || stock === 0) {
      return {
        hasReturns: false,
        returnedQty: 0,
        freshQty: stock,
        lastDate: ret?.lastDate || '',
        lastCart: ret?.lastCart || '',
        returnedExpiryDate: '',
        returnedExpiryDays: null as number | null,
        returnedExpiryLabel: '',
        returnedStatus: 'none' as const,
        returnedBadgeStyle: '',
      };
    }

    const returnedQty = Math.min(stock, effectiveTotalReturned);
    const freshQty = Math.max(0, stock - returnedQty);

    // Calculate returned stock safe shelf life (max 48h / 2 days from shift return date)
    let returnedExpiryDate = '';
    let returnedExpiryDays: number | null = null;
    let returnedExpiryLabel = '';
    let returnedStatus: 'fresh_return' | 'urgent_fifo' | 'expired_return' = 'urgent_fifo';
    let returnedBadgeStyle = 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60';

    if (ret.lastDate) {
      const returnDateObj = new Date(ret.lastDate + 'T00:00:00');
      // Returned heated dimsum has a strict 2-day holding limit post-shift
      returnDateObj.setDate(returnDateObj.getDate() + 2);
      returnedExpiryDate = returnDateObj.toISOString().split('T')[0];
      const diffMs = returnDateObj.getTime() - new Date(today + 'T00:00:00').getTime();
      returnedExpiryDays = Math.floor(diffMs / 86400000);

      if (returnedExpiryDays < 0) {
        returnedStatus = 'expired_return';
        returnedExpiryLabel = `Expired (${Math.abs(returnedExpiryDays)}d ago)`;
        returnedBadgeStyle = 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60';
      } else if (returnedExpiryDays === 0) {
        returnedStatus = 'urgent_fifo';
        returnedExpiryLabel = 'Expires Today!';
        returnedBadgeStyle = 'bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/60';
      } else if (returnedExpiryDays <= 1) {
        returnedStatus = 'urgent_fifo';
        returnedExpiryLabel = `Expires in ${returnedExpiryDays}d`;
        returnedBadgeStyle = 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60';
      } else {
        returnedStatus = 'fresh_return';
        returnedExpiryLabel = `Expires in ${returnedExpiryDays}d`;
        returnedBadgeStyle = 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60';
      }
    }

    return {
      hasReturns: returnedQty > 0,
      returnedQty,
      freshQty,
      lastDate: ret.lastDate,
      lastCart: ret.lastCart,
      returnedExpiryDate,
      returnedExpiryDays,
      returnedExpiryLabel,
      returnedStatus,
      returnedBadgeStyle,
    };
  };

  const returnedItemsCount = displayInventory.filter((i) => {
    if ((i as InventoryItem).isActive === false) return false;
    return getItemStockComposition(i as InventoryItem).hasReturns;
  }).length;

  const [filterStatus, setFilterStatus] = useState<"all" | "low_stock" | "out_of_stock" | "expiring" | "returned">("all");

  const availableCategories = useMemo(() => {
    const baseCats = INVENTORY_CATEGORIES.map((c) => c.value);
    const existingCats = displayInventory.map((i) => (i.category || 'siomai').toLowerCase()).filter(Boolean);
    return Array.from(new Set([...baseCats, ...existingCats]));
  }, [displayInventory]);

  const filtered = displayInventory.filter((i) => {
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === "all" || i.category === filterCategory;
    const matchActive = showInactive ? true : (i as InventoryItem).isActive !== false;
    
    let matchStatus = true;
    if (filterStatus === "low_stock") {
      matchStatus = isLowStockItem(i) && Number(i.currentStock) > 0;
    } else if (filterStatus === "out_of_stock") {
      matchStatus = Number(i.currentStock) === 0;
    } else if (filterStatus === "expiring") {
      if (!i.expirationDate) matchStatus = false;
      else {
        const days = Math.floor((new Date(i.expirationDate + 'T00:00:00').getTime() - Date.now()) / 86400000);
        matchStatus = days <= 7;
      }
    } else if (filterStatus === "returned") {
      matchStatus = getItemStockComposition(i as InventoryItem).hasReturns;
    }

    return matchSearch && matchCat && matchActive && matchStatus;
  });

  const [saveToast, setSaveToast] = useState<string | null>(null);

  const startEdit = (item: InventoryItem) => {
    setEditId(item.id);
    setEditValues({
      name: item.name,
      category: item.category,
      unit: item.unit,
      beginningStock: item.beginningStock,
      currentStock: item.currentStock,
      reorderLevel: item.reorderLevel,
      price: item.price,
      manufacturingDate: item.manufacturingDate ?? null,
      expirationDate: item.expirationDate ?? null,
      releasedDate: item.releasedDate ?? null,
    });
  };

  const saveEdit = async (id: number) => {
    try {
      const newName = String(editValues.name || '').trim();
      if (newName) {
        const existing = inventory.find(
          (i) => i.id !== id && i.name.trim().toLowerCase() === newName.toLowerCase()
        );
        if (existing) {
          setSaveToast(`An item named "${newName}" already exists in the inventory.`);
          setTimeout(() => setSaveToast(null), 4000);
          return;
        }
      }

      const sanitized = {
        ...editValues,
        currentStock: Number(editValues.currentStock) || 0,
        reorderLevel: Number(editValues.reorderLevel) || 0,
        price: Number(editValues.price) || 0,
      };
      await updateInventory(id, sanitized);
      setEditId(null);
      setSaveToast("Item updated successfully!");
      setTimeout(() => setSaveToast(null), 3000);
    } catch (e: any) {
      setSaveToast(e.message || "Failed to save changes.");
      setTimeout(() => setSaveToast(null), 4000);
    }
  };

  const toggleActive = (item: InventoryItem) => {
    (async () => { await toggleInventoryActive(item.id); })();
  };

  const [itemToRestock, setItemToRestock] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState<number>(100);
  const [isRestocking, setIsRestocking] = useState(false);
  const [updateFreshBatch, setUpdateFreshBatch] = useState<boolean>(true);
  const [restockBatchDate, setRestockBatchDate] = useState<string>("");
  const [restockExpiryDate, setRestockExpiryDate] = useState<string>("");

  const handleConfirmRestock = async () => {
    if (!itemToRestock) return;
    const added = Number(restockQty) || 0;
    if (added <= 0) {
      setSaveToast("Please enter a valid restock quantity.");
      return;
    }
    setIsRestocking(true);
    try {
      const newStock = Number(itemToRestock.currentStock || 0) + added;
      const payload: any = { currentStock: newStock };
      if (updateFreshBatch) {
        if (restockBatchDate) payload.manufacturingDate = restockBatchDate;
        if (restockExpiryDate) payload.expirationDate = restockExpiryDate;
      }
      await updateInventory(itemToRestock.id, payload);
      setSaveToast(`Restocked ${itemToRestock.name} (+${added} ${itemToRestock.unit}). New balance: ${newStock} ${itemToRestock.unit}.${updateFreshBatch ? ' Fresh batch & expiry dates updated.' : ''}`);
      setTimeout(() => setSaveToast(null), 4000);
      setItemToRestock(null);
    } catch (err: any) {
      setSaveToast(`Restock failed: ${err.message || 'Error'}`);
    } finally {
      setIsRestocking(false);
    }
  };

  const restock = (item: InventoryItem) => {
    setItemToRestock(item);
    setRestockQty(100);
    setUpdateFreshBatch(true);
    setRestockBatchDate(today);
    const d = new Date();
    const shelfDays = item.category === 'siomai' ? 5 : item.category === 'drinks' || item.category === 'sauce' ? 14 : 30;
    d.setDate(d.getDate() + shelfDays);
    setRestockExpiryDate(d.toISOString().split('T')[0]);
  };

  useEffect(() => {
    if (itemToDispose) {
      setDisposeQty(Math.max(1, itemToDispose.defaultQty || 1));
      setDisposeReason(itemToDispose.reason || "[Expired] Passed safe commissary shelf-life date");
      setRecordLossExpense(true);
    }
  }, [itemToDispose]);

  const handleConfirmDisposal = async () => {
    if (!itemToDispose || disposeQty <= 0) return;
    setIsDisposing(true);
    try {
      const item = itemToDispose.item;
      const actualDeduct = Math.min(Number(item.currentStock || 0), Number(disposeQty));
      const newStock = Math.max(0, Number(item.currentStock || 0) - actualDeduct);
      await updateInventory(item.id, { currentStock: newStock });

      if (itemToDispose.isReturnStock || disposeReason.toLowerCase().includes("return")) {
        const itemKey = item.name.trim().toLowerCase();
        const updatedDisposed = {
          ...disposedReturns,
          [itemKey]: (disposedReturns[itemKey] || 0) + actualDeduct,
        };
        setDisposedReturns(updatedDisposed);
        try {
          localStorage.setItem("bcd_disposed_returns", JSON.stringify(updatedDisposed));
        } catch (_) {}
      }

      if (recordLossExpense && actualDeduct > 0) {
        const lossAmount = actualDeduct * Number(item.price || 0);
        try {
          await addExpense({
            id: Date.now(),
            date: new Date().toISOString(),
            category: "Damaged Goods",
            description: `${disposeReason} - ${item.name} (${actualDeduct} ${item.unit})`,
            amount: lossAmount,
          });
        } catch (err) {
          console.error("Failed to log disposal expense:", err);
        }
      }

      setSaveToast(`✅ Disposed ${actualDeduct} ${item.unit} of ${item.name} (${disposeReason}).`);
      setTimeout(() => setSaveToast(null), 5000);
      setItemToDispose(null);
    } catch (err: any) {
      console.error("Disposal error:", err);
      setSaveToast("Failed to complete stock disposal. Please try again.");
      setTimeout(() => setSaveToast(null), 4000);
    } finally {
      setIsDisposing(false);
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const addItem = async () => {
    const trimmedName = String(newItem.name || '').trim();
    if (!trimmedName) {
      setAddError("Please enter an item name.");
      return;
    }

    // Check for existing duplicate item name (case-insensitive)
    const existing = inventory.find(
      (i) => i.name.trim().toLowerCase() === trimmedName.toLowerCase()
    );
    if (existing) {
      setAddError(`An item named "${trimmedName}" already exists in the inventory.`);
      return;
    }

    const payload: any = {
      name: trimmedName,
      category: newItem.category || 'siomai',
      beginningStock: Number(newItem.beginningStock) || 0,
      currentStock: Number(newItem.currentStock) || 0,
      reorderLevel: Number(newItem.reorderLevel) || 0,
      unit: newItem.unit || 'pcs',
      price: Number(newItem.price) || 0,
      manufacturingDate: newItem.manufacturingDate || null,
      expirationDate: newItem.expirationDate || null,
      releasedDate: newItem.releasedDate || null,
    };

    setIsSubmitting(true);
    try {
      const saved = await addInventory(payload);
      if (saved) {
        setShowAddModal(false);
        setAddError(null);
        setSaveToast(` "${trimmedName}" added successfully!`);
        setTimeout(() => setSaveToast(null), 3000);
        setNewItem({
          name: "", category: "siomai", beginningStock: "",
          currentStock: "", reorderLevel: "", unit: "pcs", price: "",
          manufacturingDate: "", expirationDate: "", releasedDate: ""
        });
      }
    } catch (err: any) {
      setAddError(err.message || `An item named "${trimmedName}" already exists in the inventory.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSuggestion = (item: InventoryItem) => {
    if (!isLowStockItem(item)) return null;
    const suggestedOrder = getSuggestedRestockQty(item);
    if (suggestedOrder <= 0) return null;
    return `Suggest reorder: +${suggestedOrder} ${item.unit}`;
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {saveToast && (
        <div className="px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-900 border border-slate-700 text-white text-sm font-medium flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            <span>{saveToast}</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setSaveToast(null)} className="text-gray-400 hover:text-white text-xs">Dismiss</button>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Inventory</h2>
          <p className="text-sm text-gray-400 dark:text-gray-500">
            {isAdmin ? "Manage your stock levels and items" : isVendor ? "Your dispatched cart inventory" : "View current stock levels — contact admin to make changes"}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              setAddError(null);
              setShowAddModal(true);
            }}
            className="flex w-full sm:w-auto items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Item
          </button>
        )}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {[
          { id: "all" as const, label: "Total Items", value: displayInventory.filter(i => (i as InventoryItem).isActive !== false).length, lightBg: "bg-white", darkBg: "bg-slate-900", color: isDark ? "text-orange-400" : "text-orange-600", activeBorder: "border-orange-500 ring-1 ring-orange-500" },
          { id: "low_stock" as const, label: "Low Stock", value: isVendor ? 0 : lowStockItems.length, lightBg: "bg-white", darkBg: "bg-slate-900", color: isDark ? "text-rose-400" : "text-rose-600", activeBorder: "border-rose-500 ring-1 ring-rose-500" },
          { id: "out_of_stock" as const, label: "Out of Stock", value: displayInventory.filter((i) => Number(i.currentStock) === 0 && (i as InventoryItem).isActive !== false).length, lightBg: "bg-white", darkBg: "bg-slate-900", color: isDark ? "text-gray-400" : "text-gray-600", activeBorder: "border-gray-500 ring-1 ring-gray-500" },
          { id: "expiring" as const, label: "Expiring Soon", value: expiringSoonCount, lightBg: "bg-white", darkBg: "bg-slate-900", color: isDark ? "text-amber-400" : "text-amber-600", activeBorder: "border-amber-500 ring-1 ring-amber-500" },
          { id: "returned" as const, label: "Returned Stock", value: returnedItemsCount, lightBg: "bg-white", darkBg: "bg-slate-900", color: isDark ? "text-indigo-400" : "text-indigo-600", activeBorder: "border-indigo-500 ring-1 ring-indigo-500" },
        ].map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setFilterStatus(filterStatus === s.id && s.id !== "all" ? "all" : s.id)}
            className={`text-left ${isDark ? s.darkBg : s.lightBg} rounded-xl p-4 border transition-colors cursor-pointer ${
              filterStatus === s.id ? s.activeBorder : 'border-gray-200 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-700'
            }`}
          >
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-0.5`}>{s.label}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-gray-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
                <button type="button" onClick={() => setMobileView("cards")} className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${mobileView === "cards" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow" : "text-gray-500 dark:text-gray-400"}`}>Cards</button>
                <button type="button" onClick={() => setMobileView("table")} className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${mobileView === "table" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow" : "text-gray-500 dark:text-gray-400"}`}>Table</button>
              </div>
            )}
            {availableCategories.length > 1 ? (
              ["all", ...availableCategories].map((cat) => {
                const found = INVENTORY_CATEGORIES.find((c) => c.value === cat);
                const displayLabel = cat === "all" ? "All Categories" : (found?.shortLabel || cat);
                return (
                  <button
                    key={cat}
                    onClick={() => setFilterCategory(cat)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${filterCategory === cat ? "bg-orange-600 text-white shadow-xs" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700"}`}
                  >
                    {displayLabel}
                  </button>
                );
              })
            ) : (
              <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900/50">
                Category: Siomai ({filtered.length} items)
              </span>
            )}
            {isAdmin && (
              <button
                onClick={() => setShowInactive(!showInactive)}
                className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-1.5 ${showInactive ? "bg-gray-500 text-white" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"}`}
              >
                {showInactive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {showInactive ? "Hide Inactive" : "Show Inactive"}
              </button>
            )}
          </div>
        </div>

        {/* Status Filter Chips + Clear All Button (TC-0048, TC-0051) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500 mr-1">Status:</span>
            {[
              { id: "all" as const, label: "All Statuses" },
              { id: "low_stock" as const, label: "Low Stock" },
              { id: "out_of_stock" as const, label: "Out of Stock" },
              { id: "expiring" as const, label: "Expiring Soon" },
              { id: "returned" as const, label: "Returned Stock" },
            ].map((st) => (
              <button
                key={st.id}
                onClick={() => setFilterStatus(st.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  filterStatus === st.id
                    ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-xs"
                    : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {(filterStatus !== "all" || filterCategory !== "all" || search !== "" || showInactive) && (
            <button
              onClick={() => {
                setSearch("");
                setFilterCategory("all");
                setFilterStatus("all");
                setShowInactive(false);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" />
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 overflow-hidden">
        {filtered.length === 0 && mobileView === "cards" && (
          <div className="md:hidden px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">No items match your filters.</div>
        )}
        {filtered.length > 0 && (
          <div className={mobileView === "cards" ? "md:hidden p-4 space-y-3" : "hidden"}>
            {filtered.map((item) => {
              const isEditing = editId === item.id;
              const suggestion = getSuggestion(item);
              const currentItem = isEditing ? { ...item, ...editValues } as InventoryItem : item;
              const stockBar = getStockBarMeta(currentItem);
              const isInactive = (item as InventoryItem).isActive === false;
              const returnedMeta = returnedStockMap.get(item.name.trim().toLowerCase());
              return (
                <div key={item.id} className={`rounded-xl border p-4 ${isInactive ? 'border-gray-200 dark:border-slate-800 opacity-60' : isLowStockItem(item) ? isDark ? "border-slate-800 bg-slate-800/50" : "border-gray-100 bg-red-50/30" : isDark ? "border-slate-800 bg-slate-950" : "border-gray-100 bg-gray-50"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <div className="space-y-1.5 w-full">
                          <input
                            type="text"
                            value={editValues.name ?? item.name}
                            onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-orange-400 bg-white dark:bg-slate-900 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-400"
                            placeholder="Product name"
                          />
                          <select
                            value={editValues.category ?? item.category}
                            onChange={(e) => setEditValues({ ...editValues, category: e.target.value })}
                            className="text-xs px-2 py-1 rounded-lg border border-orange-300 bg-white dark:bg-slate-900"
                          >
                            {INVENTORY_CATEGORIES.map((cat) => (
                              <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-gray-800 dark:text-white truncate">{item.name}</p>
                            {isInactive && <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isDark ? 'bg-slate-700 text-gray-400' : 'bg-gray-200 text-gray-500'}`}>Inactive</span>}
                            {(() => {
                              const comp = getItemStockComposition(currentItem);
                              return (
                                <>
                                  {comp.hasReturns && (
                                    <button
                                      type="button"
                                      onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 whitespace-nowrap shrink-0 hover:bg-indigo-100 transition-colors"
                                      title={`Returned from cart shift: ${comp.returnedQty} ${item.unit}${comp.lastCart ? ` from ${comp.lastCart}` : ''}${comp.lastDate ? ` on ${comp.lastDate}` : ''}. Tap to inspect returned shelf life & expiry.`}
                                    >
                                      <RotateCcw className="w-3 h-3 text-indigo-500 shrink-0" />
                                      <span>{comp.returnedQty} {item.unit} ret.</span>
                                    </button>
                                  )}
                                  {comp.hasReturns && comp.freshQty > 0 && (
                                    <span
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 whitespace-nowrap shrink-0"
                                      title={`Fresh newly made inventory: ${comp.freshQty} ${item.unit} produced/released.`}
                                    >
                                      <Sparkles className="w-3 h-3 text-emerald-500 shrink-0" />
                                      <span>{comp.freshQty} fresh</span>
                                    </span>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getCategoryColors(item.category, isDark)}`}>{item.category}</span>
                            {(() => {
                              const comp = getItemStockComposition(currentItem);
                              if (!comp.hasReturns) return null;
                              return (
                                <button
                                  type="button"
                                  onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100 transition-colors"
                                >
                                  <RotateCcw className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                                  <span>{comp.returnedQty} {item.unit} in Quarantine</span>
                                </button>
                              );
                            })()}
                          </div>
                        </>
                      )}
                      {suggestion && (
                        <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400 mt-1">
                          {suggestion}
                        </p>
                      )}
                    </div>
                    <div><StatusBadge item={currentItem} isDark={isDark} /></div>
                  </div>

                  {/* Date badges — compact row */}
                  {(item.manufacturingDate || item.expirationDate || item.releasedDate || getItemStockComposition(currentItem).hasReturns) && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                      {item.manufacturingDate && (
                        <span className="flex items-center gap-1">
                          <span className="text-gray-400 dark:text-gray-500 font-medium">Batch</span>
                          <FreshnessBadge mfgDate={item.manufacturingDate} category={item.category} currentStock={item.currentStock} isDark={isDark} />
                        </span>
                      )}
                      {item.expirationDate && (
                        <>
                          {item.manufacturingDate && <span className="text-gray-300 dark:text-gray-700">·</span>}
                          <span className="flex items-center gap-1">
                            <span className="text-gray-400 dark:text-gray-500 font-medium">Expiry</span>
                            <ExpiryBadge expDate={item.expirationDate} currentStock={item.currentStock} isDark={isDark} />
                          </span>
                        </>
                      )}
                      {item.releasedDate && (
                        <>
                          {(item.manufacturingDate || item.expirationDate) && <span className="text-gray-300 dark:text-gray-700">·</span>}
                          <span>Rel: {item.releasedDate}</span>
                        </>
                      )}
                      {(() => {
                        const comp = getItemStockComposition(currentItem);
                        if (!comp.hasReturns) return null;
                        return (
                          <div className="w-full mt-1 flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800/50"
                            >
                              <RotateCcw className="w-2.5 h-2.5" />
                              <span>Ret: {comp.lastDate || 'Recent'} ({comp.lastCart || 'Cart'})</span>
                            </button>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${comp.returnedBadgeStyle}`}>
                              <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                              <span>Ret. Exp: {comp.returnedExpiryLabel} (FIFO 1st Out)</span>
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs text-gray-600 dark:text-gray-400">
                    <div>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500">Current</p>
                      {isEditing ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editValues.currentStock === undefined || editValues.currentStock === 0 ? "" : editValues.currentStock}
                          placeholder="0"
                          onChange={(e) => setEditValues({ ...editValues, currentStock: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="mt-1 w-full px-2 py-1.5 rounded-lg border border-orange-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium"
                        />
                      ) : (
                        <div className="mt-1">
                          <span className={`text-sm font-medium ${isLowStockItem(item) ? "text-red-600" : "text-gray-800 dark:text-white"}`}>{item.currentStock}</span>
                          <div className="mt-1 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${stockBar.color}`} style={{ width: `${stockBar.width}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500">Reorder</p>
                      {isEditing ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editValues.reorderLevel === undefined || editValues.reorderLevel === 0 ? "" : editValues.reorderLevel}
                          placeholder="0"
                          onChange={(e) => setEditValues({ ...editValues, reorderLevel: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="mt-1 w-full px-2 py-1.5 rounded-lg border border-orange-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium"
                        />
                      ) : (
                        <p className="mt-1 text-sm text-gray-800 dark:text-white">{item.reorderLevel}</p>
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500">Beg. Stock</p>
                      <p className="mt-1 text-sm text-gray-800 dark:text-white">{item.beginningStock}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500">Unit Price</p>
                      {isEditing ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editValues.price === undefined || editValues.price === 0 ? "" : editValues.price}
                          placeholder="0"
                          onChange={(e) => setEditValues({ ...editValues, price: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })}
                          className="mt-1 w-full px-2 py-1.5 rounded-lg border border-orange-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium"
                        />
                      ) : (
                        <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white">₱{item.price}/{item.unit}</p>
                      )}
                    </div>
                    {isEditing && (
                      <>
                        <div className="col-span-2">
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">Manufacturing Date</p>
                          <input type="date" value={(editValues as any).manufacturingDate || ""} max={today} onChange={(e) => setEditValues({ ...editValues, manufacturingDate: e.target.value || null } as any)} className="mt-1 w-full px-2 py-1.5 rounded-lg border border-orange-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                        </div>
                        <div className="col-span-2">
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">Expiration / Best Before</p>
                          <input type="date" value={(editValues as any).expirationDate || ""} onChange={(e) => setEditValues({ ...editValues, expirationDate: e.target.value || null } as any)} className="mt-1 w-full px-2 py-1.5 rounded-lg border border-orange-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                        </div>
                        <div className="col-span-2">
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">Released Date</p>
                          <input type="date" value={(editValues as any).releasedDate || ""} max={today} onChange={(e) => setEditValues({ ...editValues, releasedDate: e.target.value || null } as any)} className="mt-1 w-full px-2 py-1.5 rounded-lg border border-orange-300 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                        </div>
                      </>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {isAdmin ? (
                      isEditing ? (
                        <>
                          <button onClick={() => saveEdit(item.id)} className="flex-1 py-2.5 rounded-xl bg-green-100 text-green-600 hover:bg-green-200 text-xs font-medium">Save</button>
                          <button onClick={() => setEditId(null)} className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 text-xs font-medium">Cancel</button>
                        </>
                      ) : (
                        <>
                          {!isInactive && (
                            <button onClick={() => startEdit(item)} className={`flex-1 py-2.5 rounded-xl ${isDark ? "bg-slate-700 text-orange-400 hover:bg-slate-600" : "bg-orange-50 text-orange-600 hover:bg-orange-100"} text-xs font-medium`}>Edit</button>
                          )}
                          <button
                            onClick={() => toggleActive(item as InventoryItem)}
                            className={`flex-1 py-2.5 rounded-xl flex items-center justify-center gap-1 text-xs font-medium ${isInactive ? isDark ? "bg-slate-700 text-green-400 hover:bg-slate-600" : "bg-green-50 text-green-600 hover:bg-green-100" : isDark ? "bg-slate-700 text-gray-400 hover:bg-slate-600" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                          >
                            {isInactive ? <><Eye className="w-3 h-3" /> Activate</> : <><EyeOff className="w-3 h-3" /> Deactivate</>}
                          </button>
                          {!isInactive && (
                            <button onClick={() => restock(item)} className={`flex-1 py-2.5 rounded-xl ${isDark ? "bg-slate-700 text-blue-400 hover:bg-slate-600" : "bg-blue-50 text-blue-600 hover:bg-blue-100"} text-xs font-medium`}>Restock</button>
                          )}
                          {!isInactive && (
                            <button
                              onClick={() => {
                                const comp = getItemStockComposition(item);
                                const isRetExpired = comp.hasReturns && comp.returnedExpiryDays !== null && comp.returnedExpiryDays <= 0;
                                const isFreshExpired = item.expirationDate && new Date(item.expirationDate + 'T00:00:00').getTime() <= new Date(today + 'T00:00:00').getTime();
                                const defaultQty = isRetExpired ? comp.returnedQty : isFreshExpired ? Number(item.currentStock) : Math.min(10, Number(item.currentStock));
                                const defaultReason = isRetExpired
                                  ? '[Expired] Exceeded 48-hour return holding limit'
                                  : isFreshExpired
                                  ? '[Expired] Passed safe commissary shelf-life date'
                                  : '[Damaged / Spoilage] General inventory write-off';

                                setItemToDispose({
                                  item,
                                  defaultQty,
                                  reason: defaultReason,
                                  isReturnStock: isRetExpired,
                                });
                              }}
                              className={`flex-1 py-2.5 rounded-xl text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
                                (item.expirationDate && new Date(item.expirationDate + 'T00:00:00').getTime() <= new Date(today + 'T00:00:00').getTime()) ||
                                (getItemStockComposition(item).hasReturns && getItemStockComposition(item).returnedExpiryDays !== null && getItemStockComposition(item).returnedExpiryDays! <= 0)
                                  ? "bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
                                  : isDark ? "bg-slate-700 text-rose-400 hover:bg-slate-600" : "bg-rose-50 text-rose-600 hover:bg-rose-100"
                              }`}
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Dispose</span>
                            </button>
                          )}
                        </>
                      )
                    ) : (
                      <span className="text-xs text-gray-400 dark:text-gray-500 italic">Read only</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Desktop table */}
        <div className={`${mobileView === "table" ? "block" : "hidden"} md:block overflow-x-auto relative`}>
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50/90 dark:bg-slate-950">
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[180px]">Item Name</th>
                <th className="text-left px-2.5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[105px]">Category</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[65px]">Beg.</th>
                <th className="text-left px-2.5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[85px]">Stock</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[65px]">Reorder</th>
                <th className="text-left px-2.5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[75px]">Price</th>
                <th className="text-center px-2.5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[105px]" title="Commissary batch production date or 12-hour cart shift holding status">Batch / Prep</th>
                <th className="text-center px-2.5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[105px]" title="Safe commissary storage shelf life expiration">Shelf Expiry</th>
                <th className="text-center px-2 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[80px]">Released</th>
                <th className="text-center px-2.5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap min-w-[95px]">Status</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap sticky right-0 z-20 bg-gray-50 dark:bg-slate-950 border-l border-gray-200 dark:border-slate-800 shadow-[-6px_0_8px_-3px_rgba(0,0,0,0.06)] dark:shadow-[-6px_0_8px_-3px_rgba(0,0,0,0.3)] min-w-[115px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
              {filtered.map((item) => {
                const isEditing = editId === item.id;
                const suggestion = getSuggestion(item);
                const currentItem = isEditing ? { ...item, ...editValues } as InventoryItem : item;
                const stockBar = getStockBarMeta(currentItem);
                const isInactive = (item as InventoryItem).isActive === false;
                const returnedMeta = returnedStockMap.get(item.name.trim().toLowerCase());

                return (
                  <tr key={item.id} className={`group hover:bg-gray-50/80 dark:hover:bg-slate-800/60 transition-colors ${isInactive ? 'opacity-50 dark:bg-slate-950' : isLowStockItem(item) ? isDark ? "bg-slate-800/30 dark:bg-slate-800/30" : "bg-red-50/20" : "dark:bg-slate-950"}`}>
                    <td className="px-3 py-2.5 align-middle">
                      <div className="flex items-start gap-2">
                        <div className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 mt-0.5 border border-orange-200/60 dark:border-orange-900/50">
                          <Package className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          {isEditing ? (
                            <input
                              type="text"
                              value={editValues.name ?? item.name}
                              onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
                              className="px-2 py-1 rounded-lg border border-orange-400 bg-white dark:bg-slate-900 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-orange-400 min-w-[130px]"
                            />
                          ) : (
                            <>
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-semibold text-gray-900 dark:text-white whitespace-nowrap">{item.name}</span>
                                {isInactive && <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${isDark ? 'bg-slate-700 text-gray-400' : 'bg-gray-200 text-gray-500'}`}>Inactive</span>}
                                {(() => {
                                  const comp = getItemStockComposition(currentItem);
                                  return (
                                    <>
                                      {comp.hasReturns && (
                                        <button
                                          type="button"
                                          onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60 whitespace-nowrap shrink-0 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer"
                                          title={`Returned from cart shift: ${comp.returnedQty} ${item.unit}${comp.lastCart ? ` from ${comp.lastCart}` : ''}${comp.lastDate ? ` on ${comp.lastDate}` : ''}. Click to inspect returned shelf life & expiry.`}
                                        >
                                          <RotateCcw className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                                          <span>{comp.returnedQty} {item.unit} ret.</span>
                                        </button>
                                      )}
                                      {comp.hasReturns && comp.freshQty > 0 && (
                                        <span
                                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 whitespace-nowrap shrink-0"
                                          title={`Fresh newly made inventory: ${comp.freshQty} ${item.unit} kitchen production.`}
                                        >
                                          <Sparkles className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                                          <span>{comp.freshQty} fresh</span>
                                        </span>
                                      )}
                                    </>
                                  );
                                })()}
                              </div>
                              {suggestion && (
                                <p className="text-[10px] font-medium text-amber-600 dark:text-amber-400 mt-0.5 whitespace-nowrap">
                                  {suggestion}
                                </p>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-middle whitespace-nowrap">
                      {isEditing ? (
                        <select
                          value={editValues.category ?? item.category}
                          onChange={(e) => setEditValues({ ...editValues, category: e.target.value })}
                          className="text-xs px-2 py-1 rounded-lg border border-orange-300 bg-white dark:bg-slate-900"
                        >
                          {INVENTORY_CATEGORIES.map((cat) => (
                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                          ))}
                        </select>
                      ) : (
                        <div className="inline-flex items-center gap-1 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium capitalize ${getCategoryColors(item.category, isDark)}`}>{item.category}</span>
                          {item.category === "siomai" && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-900/50">
                              3-for-₱20
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 align-middle text-xs text-gray-600 dark:text-gray-400 font-mono text-center">{item.beginningStock}</td>
                    <td className="px-2.5 py-2.5 align-middle">
                      {isEditing ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editValues.currentStock === undefined || editValues.currentStock === 0 ? "" : editValues.currentStock}
                          placeholder="0"
                          onChange={(e) => setEditValues({ ...editValues, currentStock: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-16 px-1.5 py-1 rounded-lg border border-orange-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium"
                        />
                      ) : (
                        <div className="flex flex-col items-start min-w-[65px]">
                          <span className={`text-xs font-semibold font-mono ${isLowStockItem(item) ? "text-red-600 dark:text-red-400" : "text-gray-800 dark:text-white"}`}>{item.currentStock}</span>
                          <div className="mt-1 w-12 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${stockBar.color}`} style={{ width: `${stockBar.width}%` }} />
                          </div>
                          {(() => {
                            const comp = getItemStockComposition(currentItem);
                            if (!comp.hasReturns || comp.freshQty <= 0) return null;
                            return (
                              <span className="text-[9px] text-gray-400 dark:text-gray-500 font-mono tracking-tight mt-0.5 whitespace-nowrap" title={`${comp.returnedQty} returned from cart + ${comp.freshQty} fresh kitchen stock`}>
                                {comp.returnedQty}r · {comp.freshQty}f
                              </span>
                            );
                          })()}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 align-middle text-center">
                      {isEditing ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editValues.reorderLevel === undefined || editValues.reorderLevel === 0 ? "" : editValues.reorderLevel}
                          placeholder="0"
                          onChange={(e) => setEditValues({ ...editValues, reorderLevel: Number(e.target.value.replace(/[^0-9]/g, '')) || 0 })}
                          className="w-14 px-1.5 py-1 rounded-lg border border-orange-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium text-center"
                        />
                      ) : (
                        <span className="text-xs text-gray-600 dark:text-gray-400 font-mono">{item.reorderLevel}</span>
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 align-middle whitespace-nowrap">
                      {isEditing ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={editValues.price === undefined || editValues.price === 0 ? "" : editValues.price}
                          placeholder="0"
                          onChange={(e) => setEditValues({ ...editValues, price: Number(e.target.value.replace(/[^0-9.]/g, '')) || 0 })}
                          className="w-16 px-1.5 py-1 rounded-lg border border-orange-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium"
                        />
                      ) : (
                        <span className="text-xs text-gray-700 dark:text-gray-300 font-medium">₱{item.price}/{item.unit}</span>
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 align-middle whitespace-nowrap">
                      {isEditing ? (
                        <input type="date" value={(editValues as any).manufacturingDate || ""} max={today} onChange={(e) => setEditValues({ ...editValues, manufacturingDate: e.target.value || null } as any)} className="w-32 px-1.5 py-1 rounded-lg border border-orange-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400" />
                      ) : (
                        <div className="flex flex-col items-center min-w-[100px]">
                          {item.manufacturingDate ? (
                            <FreshnessBadge mfgDate={item.manufacturingDate} category={item.category} currentStock={item.currentStock} isDark={isDark} />
                          ) : (
                            <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>—</span>
                          )}
                          {item.manufacturingDate && <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 w-full text-center font-mono tracking-tight">{item.manufacturingDate}</p>}
                          {(() => {
                            const comp = getItemStockComposition(currentItem);
                            if (!comp.hasReturns) return null;
                            return (
                              <button
                                type="button"
                                onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                                className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium bg-indigo-50/80 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer"
                                title={`Returned on ${comp.lastDate || 'Recent'} from ${comp.lastCart || 'Cart'}. Click to inspect return details.`}
                              >
                                <RotateCcw className="w-2.5 h-2.5 text-indigo-500 shrink-0" />
                                <span className="truncate max-w-[110px]">Ret: {comp.lastDate ? comp.lastDate.slice(5) : 'Cart'}</span>
                              </button>
                            );
                          })()}
                        </div>
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 align-middle whitespace-nowrap">
                      {isEditing ? (
                        <input type="date" value={(editValues as any).expirationDate || ""} onChange={(e) => setEditValues({ ...editValues, expirationDate: e.target.value || null } as any)} className="w-32 px-1.5 py-1 rounded-lg border border-orange-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400" />
                      ) : (
                        <div className="flex flex-col items-center min-w-[100px]">
                          {item.expirationDate ? (
                            <ExpiryBadge expDate={item.expirationDate} currentStock={item.currentStock} isDark={isDark} />
                          ) : (
                            <span className={`text-xs ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>—</span>
                          )}
                          {item.expirationDate && <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 w-full text-center font-mono tracking-tight">{item.expirationDate}</p>}
                          {(() => {
                            const comp = getItemStockComposition(currentItem);
                            if (!comp.hasReturns) return null;
                            return (
                              <button
                                type="button"
                                onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                                className={`mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold ${comp.returnedBadgeStyle} hover:opacity-90 transition-opacity cursor-pointer`}
                                title={`Returned Stock Expiry: ${comp.returnedExpiryDate || 'N/A'} (${comp.returnedExpiryLabel}). 48h safe holding limit post-shift.`}
                              >
                                <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                <span>Ret: {comp.returnedExpiryLabel || '48h limit'}</span>
                              </button>
                            );
                          })()}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2.5 align-middle text-center whitespace-nowrap">
                      {isEditing ? (
                        <input type="date" value={(editValues as any).releasedDate || ""} max={today} onChange={(e) => setEditValues({ ...editValues, releasedDate: e.target.value || null } as any)} className="w-32 px-1.5 py-1 rounded-lg border border-orange-300 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400" />
                      ) : (
                        <span className={`text-[11px] font-mono ${item.releasedDate ? 'text-gray-600 dark:text-gray-400' : isDark ? 'text-gray-600' : 'text-gray-400'}`}>{item.releasedDate || '—'}</span>
                      )}
                    </td>
                    <td className="px-2.5 py-2.5 align-middle text-center whitespace-nowrap">
                      <div className="flex flex-col items-center gap-1">
                        <StatusBadge item={currentItem} isDark={isDark} />
                        {(() => {
                          const comp = getItemStockComposition(currentItem);
                          if (!comp.hasReturns) return null;
                          return (
                            <button
                              type="button"
                              onClick={() => setInspectReturnItem({ item: currentItem, comp })}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/60 shadow-xs hover:bg-amber-200 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
                              title="Returned inventory has priority for next cart dispatch under FIFO safety guidelines."
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              <span>FIFO 1st Out ({comp.returnedQty})</span>
                            </button>
                          );
                        })()}
                      </div>
                    </td>
                    <td className={`px-3 py-2.5 align-middle text-right whitespace-nowrap sticky right-0 z-10 border-l border-gray-200/80 dark:border-slate-800 shadow-[-6px_0_8px_-3px_rgba(0,0,0,0.06)] dark:shadow-[-6px_0_8px_-3px_rgba(0,0,0,0.3)] transition-colors ${
                      isInactive
                        ? (isDark ? "bg-slate-950" : "bg-gray-50")
                        : isLowStockItem(item)
                        ? (isDark ? "bg-slate-900 group-hover:bg-slate-800" : "bg-red-50/60 group-hover:bg-red-50")
                        : (isDark ? "bg-slate-900 group-hover:bg-slate-800" : "bg-white group-hover:bg-gray-50")
                    }`}>
                      <div className="flex items-center justify-end gap-1">
                        {isAdmin ? (
                          isEditing ? (
                            <>
                              <button onClick={() => saveEdit(item.id)} className={`p-1.5 rounded-lg ${isDark ? "bg-slate-700 text-green-400 hover:bg-slate-600" : "bg-green-100 text-green-600 hover:bg-green-200"} transition-colors`} title="Save"><Check className="w-3.5 h-3.5" /></button>
                              <button onClick={() => setEditId(null)} className={`p-1.5 rounded-lg ${isDark ? "bg-slate-700 text-gray-300 hover:bg-slate-600" : "bg-gray-100 text-gray-600 hover:bg-gray-200"} transition-colors`} title="Cancel"><X className="w-3.5 h-3.5" /></button>
                            </>
                          ) : (
                            <>
                              {!isInactive && (
                                <>
                                  <button onClick={() => startEdit(item)} className={`p-1.5 rounded-lg ${isDark ? "bg-slate-700 text-orange-400 hover:bg-slate-600" : "bg-orange-50 text-orange-500 hover:bg-orange-100"} transition-colors`} title="Edit Item"><Edit2 className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => restock(item)} className={`p-1.5 rounded-lg ${isDark ? "bg-slate-700 text-blue-400 hover:bg-slate-600" : "bg-blue-50 text-blue-500 hover:bg-blue-100"} transition-colors`} title="Restock / Add Fresh Batch"><RefreshCw className="w-3.5 h-3.5" /></button>
                                  <button
                                    onClick={() => {
                                      const comp = getItemStockComposition(item);
                                      const isRetExpired = comp.hasReturns && comp.returnedExpiryDays !== null && comp.returnedExpiryDays <= 0;
                                      const isFreshExpired = item.expirationDate && new Date(item.expirationDate + 'T00:00:00').getTime() <= new Date(today + 'T00:00:00').getTime();
                                      const defaultQty = isRetExpired ? comp.returnedQty : isFreshExpired ? Number(item.currentStock) : Math.min(10, Number(item.currentStock));
                                      const defaultReason = isRetExpired
                                        ? '[Expired] Exceeded 48-hour return holding limit'
                                        : isFreshExpired
                                        ? '[Expired] Passed safe commissary shelf-life date'
                                        : '[Damaged / Spoilage] General inventory write-off';

                                      setItemToDispose({
                                        item,
                                        defaultQty,
                                        reason: defaultReason,
                                        isReturnStock: isRetExpired,
                                      });
                                    }}
                                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                      (item.expirationDate && new Date(item.expirationDate + 'T00:00:00').getTime() <= new Date(today + 'T00:00:00').getTime()) ||
                                      (getItemStockComposition(item).hasReturns && getItemStockComposition(item).returnedExpiryDays !== null && getItemStockComposition(item).returnedExpiryDays! <= 0)
                                        ? "bg-rose-100 text-rose-700 hover:bg-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:hover:bg-rose-900 border border-rose-300 dark:border-rose-800"
                                        : isDark ? "bg-slate-700 text-rose-400 hover:bg-slate-600" : "bg-rose-50 text-rose-500 hover:bg-rose-100"
                                    }`}
                                    title="Dispose / Write Off Expired or Damaged Stock"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                              <button
                                onClick={() => toggleActive(item as InventoryItem)}
                                className={`p-1.5 rounded-lg transition-colors ${isInactive ? isDark ? "bg-slate-700 text-green-400 hover:bg-slate-600" : "bg-green-50 text-green-500 hover:bg-green-100" : isDark ? "bg-slate-700 text-gray-400 hover:bg-slate-600" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
                                title={isInactive ? "Activate Item (Show to Vendors)" : "Deactivate Item (Hide from Vendors)"}
                              >
                                {isInactive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                              </button>
                            </>
                          )
                        ) : (
                          <span className="text-xs text-gray-300 italic">Read only</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p className="text-xs text-gray-400 dark:text-gray-500">Showing {filtered.length} of {displayInventory.length} items</p>
          {!isVendor && lowStockItems.length > 0 && (
            <span className="text-xs text-red-500 font-medium flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {lowStockItems.length} items need restocking
            </span>
          )}
        </div>
      </div>

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 w-full max-w-md border border-gray-200 dark:border-slate-800 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Add New Item</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"><X className="w-4 h-4" /></button>
            </div>

            {addError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <p className="font-bold text-[13px]">Item Already Existing</p>
                  <p className="font-normal mt-0.5">{addError}</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {[
                { label: "Item Name", key: "name", type: "text", placeholder: "e.g. Pork Siomai" },
                { label: "Unit", key: "unit", type: "text", placeholder: "e.g. pcs, packs" },
                { label: "Beginning Stock", key: "beginningStock", type: "numeric", placeholder: "e.g. 200" },
                { label: "Current Stock", key: "currentStock", type: "numeric", placeholder: "e.g. 180" },
                { label: "Reorder Level", key: "reorderLevel", type: "numeric", placeholder: "e.g. 20" },
                { label: "Unit Price (₱)", key: "price", type: "numeric", placeholder: "e.g. 8" },
              ].map((field) => {
                const isNameField = field.key === "name";
                const isDuplicate = isNameField && !!newItem.name && inventory.some(i => i.name.trim().toLowerCase() === String(newItem.name).trim().toLowerCase());

                return (
                  <div key={field.key}>
                    <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">{field.label}</label>
                    <input
                      type="text"
                      inputMode={field.type === "numeric" ? "numeric" : undefined}
                      placeholder={field.placeholder}
                      value={newItem[field.key] ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (isNameField && addError) setAddError(null);
                        if (field.type === "numeric") {
                          const clean = field.key === "price" ? val.replace(/[^0-9.]/g, '') : val.replace(/[^0-9]/g, '');
                          setNewItem({ ...newItem, [field.key]: clean });
                        } else {
                          setNewItem({ ...newItem, [field.key]: val });
                        }
                      }}
                      className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-gray-900 dark:text-white transition-colors ${
                        isDuplicate 
                          ? "border-amber-400 bg-amber-50/50 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200 focus:ring-amber-400" 
                          : "border-gray-200 dark:border-slate-700 focus:ring-orange-500"
                      }`}
                    />
                    {isDuplicate && (
                      <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Notice: An item with this name already exists in the catalog.
                      </p>
                    )}
                  </div>
                );
              })}

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">Category</label>
                <select
                  value={newItem.category || "siomai"}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  {INVENTORY_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Promo Rule Applicability (TC-0050) */}
              <div className={`p-3 rounded-lg border ${newItem.category === "siomai" ? "bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-900/50" : "bg-gray-50 dark:bg-slate-900 border-gray-200 dark:border-slate-800"}`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="promoEligibleCheckbox"
                      checked={newItem.category === "siomai"}
                      readOnly
                      disabled
                      className="w-4 h-4 text-orange-600 rounded border-gray-300 focus:ring-orange-500 cursor-not-allowed"
                    />
                    <label htmlFor="promoEligibleCheckbox" className="text-xs font-semibold text-gray-900 dark:text-white">
                      3-for-₱20 Bundle Promo
                    </label>
                  </div>
                  <span className={`text-[11px] px-2 py-0.5 rounded font-semibold border ${newItem.category === "siomai" ? "bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800" : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-slate-700"}`}>
                    {newItem.category === "siomai" ? "Eligible" : "Not Applicable"}
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                  {newItem.category === "siomai" 
                    ? "Promo rule is active: customer orders will automatically bundle 3 pieces for ₱20." 
                    : "Promo bundling is restricted strictly to food items under the Siomai category."}
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAddModal(false)} className="flex-1 py-2 rounded-lg border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
              <button
                onClick={addItem}
                disabled={!String(newItem.name || '').trim() || isSubmitting}
                className="flex-1 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-medium transition-colors"
              >
                {isSubmitting ? "Adding..." : "Add Item"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Restock Modal (TC-0049) */}
      {itemToRestock && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 w-full max-w-md border border-gray-200 dark:border-slate-800 shadow-lg">
            <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">Quick Restock</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{itemToRestock.name}</p>
                </div>
              </div>
              <button onClick={() => setItemToRestock(null)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700 text-xs">
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">Current Stock</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{itemToRestock.currentStock} {itemToRestock.unit}</p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-xs">Reorder Threshold</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{itemToRestock.reorderLevel} {itemToRestock.unit}</p>
                </div>
              </div>

              {(() => {
                const comp = getItemStockComposition(itemToRestock);
                if (!comp.hasReturns) return null;
                return (
                  <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 text-xs text-indigo-700 dark:text-indigo-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-medium">
                      <RotateCcw className="w-3.5 h-3.5 text-indigo-500" />
                      Returned Stock on Hold:
                    </span>
                    <span className="font-bold">{comp.returnedQty} {itemToRestock.unit} (Ret. Exp: {comp.returnedExpiryLabel})</span>
                  </div>
                );
              })()}

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                  Added Quantity ({itemToRestock.unit})
                </label>
                <input
                  type="number"
                  min={1}
                  value={restockQty}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setRestockQty(Math.max(1, parseInt(e.target.value) || 0))}
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Fresh Batch & Expiration Controls */}
              <div className="pt-2 border-t border-gray-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-800 dark:text-gray-200">
                    <input
                      type="checkbox"
                      checked={updateFreshBatch}
                      onChange={(e) => setUpdateFreshBatch(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                    <span>Update to Fresh Batch (Today)</span>
                  </label>
                  <span className="text-[10px] text-gray-400">Sets new shelf life</span>
                </div>

                {updateFreshBatch && (
                  <div className="grid grid-cols-2 gap-2 p-2.5 bg-blue-50/60 dark:bg-blue-950/20 rounded-lg border border-blue-200/60 dark:border-blue-900/40 animate-in fade-in">
                    <div>
                      <label className="text-[11px] font-medium text-gray-600 dark:text-gray-300 block mb-1">
                        Batch / Prep Date
                      </label>
                      <input
                        type="date"
                        max={today}
                        value={restockBatchDate}
                        onChange={(e) => setRestockBatchDate(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-gray-600 dark:text-gray-300 block mb-1">
                        Shelf Expiry Date
                      </label>
                      <input
                        type="date"
                        min={restockBatchDate || today}
                        value={restockExpiryDate}
                        onChange={(e) => setRestockExpiryDate(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 text-xs flex items-center justify-between">
                <span className="text-blue-700 dark:text-blue-300 font-medium">New Stock Balance:</span>
                <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
                  {Number(itemToRestock.currentStock || 0) + Number(restockQty || 0)} {itemToRestock.unit}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setItemToRestock(null)}
                disabled={isRestocking}
                className="flex-1 py-2 rounded-lg border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRestock}
                disabled={isRestocking}
                className="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
              >
                {isRestocking ? "Updating..." : "Confirm Restock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Returned Stock Audit & Expiry Breakdown Modal */}
      {inspectReturnItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 animate-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-200/60 dark:border-indigo-800/60 shrink-0">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 flex-wrap">
                    <span>{inspectReturnItem.item.name}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300">
                      Total: {inspectReturnItem.item.currentStock} {inspectReturnItem.item.unit}
                    </span>
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Stock composition breakdown: returned inventory holding & shelf life vs. commissary production
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectReturnItem(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Split Stock Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Returned Stock (Quarantine / FIFO) */}
              <div className="p-4 rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/30 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/80 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700">
                      <RotateCcw className="w-3 h-3" /> Returned Stock
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${inspectReturnItem.comp.returnedBadgeStyle}`}>
                      {inspectReturnItem.comp.returnedExpiryLabel || '48h Holding Limit'}
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-2xl font-extrabold text-indigo-900 dark:text-indigo-100 font-mono">
                      {inspectReturnItem.comp.returnedQty} <span className="text-sm font-normal text-indigo-600 dark:text-indigo-400 font-sans">{inspectReturnItem.item.unit}</span>
                    </div>
                    <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-0.5">
                      Shift Return from <span className="font-semibold">{inspectReturnItem.comp.lastCart || 'Cart'}</span>
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-indigo-200/60 dark:border-indigo-800/40 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Return Date:</span>
                      <span className="font-mono font-medium text-gray-800 dark:text-gray-200">{inspectReturnItem.comp.lastDate || 'Recent'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Safe Expiry Date:</span>
                      <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">{inspectReturnItem.comp.returnedExpiryDate || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Holding Policy:</span>
                      <span className="font-medium text-indigo-700 dark:text-indigo-300">48-Hr Safe Limit</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Dispatch Priority:</span>
                      <span className="font-bold text-amber-700 dark:text-amber-300">FIFO 1st Out</span>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-indigo-100/70 dark:bg-indigo-900/50 text-[11px] text-indigo-800 dark:text-indigo-200 flex items-start gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400" />
                  <span>
                    Heated cart stock must be dispatched to the next active cart before newly thawed or frozen batches are assigned.
                  </span>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const isPastHolding = inspectReturnItem.comp.returnedExpiryDays !== null && inspectReturnItem.comp.returnedExpiryDays <= 0;
                      setItemToDispose({
                        item: inspectReturnItem.item,
                        defaultQty: inspectReturnItem.comp.returnedQty,
                        reason: isPastHolding ? '[Expired] Exceeded 48-hour return holding limit' : '[Expired] Safe holding quality degradation',
                        isReturnStock: true,
                      });
                      setInspectReturnItem(null);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>Dispose / Discard {inspectReturnItem.comp.returnedQty} {inspectReturnItem.item.unit} Returned Stock</span>
                  </button>
                </div>
              </div>

              {/* Card 2: Fresh Commissary Kitchen Stock */}
              <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/30 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                      <Sparkles className="w-3 h-3" /> Fresh / New Batch
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200">
                      Standard Shelf Life
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-100 font-mono">
                      {inspectReturnItem.comp.freshQty} <span className="text-sm font-normal text-emerald-600 dark:text-emerald-400 font-sans">{inspectReturnItem.item.unit}</span>
                    </div>
                    <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                      Commissary Kitchen Production
                    </p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-emerald-200/60 dark:border-emerald-800/40 space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Batch / Prep Date:</span>
                      <span className="font-mono font-medium text-gray-800 dark:text-gray-200">{inspectReturnItem.item.manufacturingDate || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Shelf Expiration:</span>
                      <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">{inspectReturnItem.item.expirationDate || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Storage Environment:</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">-18°C Commissary Freezer</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">Dispatch Priority:</span>
                      <span className="font-medium text-gray-600 dark:text-gray-400">Second in Queue (After Returns)</span>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-emerald-100/70 dark:bg-emerald-900/50 text-[11px] text-emerald-800 dark:text-emerald-200 flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    New commissary batches maintain standard freezer longevity until assigned to an active street cart.
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setInspectReturnItem(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setInspectReturnItem(null);
                  navigate("/dispatches");
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Go to Cart Dispatch</span>
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dispose Expired / Damaged Stock Modal */}
      {itemToDispose && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-gray-200 dark:border-slate-800 shadow-2xl space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">Dispose / Write-Off Stock</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{itemToDispose.item.name}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setItemToDispose(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {/* Stock Info Bar */}
              <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-700 text-xs">
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-[11px] block">Current Available</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white font-mono">{itemToDispose.item.currentStock} {itemToDispose.item.unit}</p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400 text-[11px] block">Item Unit Price</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white font-mono">₱{itemToDispose.item.price} / {itemToDispose.item.unit}</p>
                </div>
              </div>

              {/* Target Batch Selector & Live Remaining Preview */}
              {(() => {
                const comp = getItemStockComposition(itemToDispose.item);
                if (!comp.hasReturns) return null;
                const isTargetingReturn = itemToDispose.isReturnStock;
                const remReturn = isTargetingReturn ? Math.max(0, comp.returnedQty - Number(disposeQty || 0)) : comp.returnedQty;
                const remFresh = !isTargetingReturn ? Math.max(0, comp.freshQty - Number(disposeQty || 0)) : comp.freshQty;
                return (
                  <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/40 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-blue-900 dark:text-blue-200 flex-wrap gap-1">
                      <span>Target Batch to Discard:</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setItemToDispose({ ...itemToDispose, isReturnStock: true, defaultQty: comp.returnedQty });
                            setDisposeQty(comp.returnedQty);
                            setDisposeReason('[Expired] Exceeded 48-hour return holding limit');
                          }}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                            itemToDispose.isReturnStock ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700'
                          }`}
                        >
                          Returned Stock ({comp.returnedQty})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setItemToDispose({ ...itemToDispose, isReturnStock: false, defaultQty: comp.freshQty });
                            setDisposeQty(Math.min(10, comp.freshQty));
                            setDisposeReason('[Expired] Passed safe commissary shelf-life date');
                          }}
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                            !itemToDispose.isReturnStock ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700'
                          }`}
                        >
                          Fresh Stock ({comp.freshQty})
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-blue-200/60 dark:border-blue-900/40">
                      <div>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 block">Fresh Stock After Disposal:</span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">{remFresh} {itemToDispose.item.unit} (Preserved ✨)</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 block">Returned Stock After Disposal:</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{remReturn} {itemToDispose.item.unit}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Quantity to Dispose */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                    Disposal Quantity ({itemToDispose.item.unit})
                  </label>
                  <div className="flex items-center gap-1.5">
                    {itemToDispose.defaultQty > 0 && itemToDispose.defaultQty < Number(itemToDispose.item.currentStock) && (
                      <button
                        type="button"
                        onClick={() => setDisposeQty(itemToDispose.defaultQty)}
                        className="text-[10px] text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
                      >
                        Expired ({itemToDispose.defaultQty})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDisposeQty(Number(itemToDispose.item.currentStock || 0))}
                      className="text-[10px] text-gray-500 dark:text-gray-400 hover:underline cursor-pointer"
                    >
                      All ({itemToDispose.item.currentStock})
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  min={1}
                  max={Number(itemToDispose.item.currentStock || 1)}
                  value={disposeQty}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setDisposeQty(Math.max(1, Math.min(Number(itemToDispose.item.currentStock || 1), parseInt(e.target.value) || 0)))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm font-bold focus:ring-2 focus:ring-rose-500 font-mono"
                />
              </div>

              {/* Reason Selector */}
              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block mb-1">
                  Reason for Disposal / Write-Off
                </label>
                <select
                  value={disposeReason}
                  onChange={(e) => setDisposeReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500"
                >
                  <option value="[Expired] Exceeded 48-hour return holding limit">[Expired] Exceeded 48-hour return holding limit</option>
                  <option value="[Expired] Passed safe commissary shelf-life date">[Expired] Passed safe commissary shelf-life date</option>
                  <option value="[Steamer Overcooked] Quality degradation">[Steamer Overcooked] Quality degradation</option>
                  <option value="[Dropped / Mishandled] Physical contamination or thawing damage">[Dropped / Mishandled] Physical contamination or thawing damage</option>
                  <option value="[Customer Return] Returned defective or spoiled">[Customer Return] Returned defective or spoiled</option>
                </select>
              </div>

              {/* Financial Loss Preview & Checkbox */}
              <div className="p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 space-y-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recordLossExpense}
                    onChange={(e) => setRecordLossExpense(e.target.checked)}
                    className="w-4 h-4 mt-0.5 text-rose-600 rounded border-gray-300 focus:ring-rose-500 cursor-pointer"
                  />
                  <div className="text-xs">
                    <span className="font-semibold text-rose-900 dark:text-rose-200 block">Record in Financial Spoilage Reports</span>
                    <span className="text-[11px] text-rose-700 dark:text-rose-300">
                      Logs ₱{(Number(disposeQty || 0) * Number(itemToDispose.item.price || 0)).toLocaleString()} as Damaged Goods Loss in periodic net profit accounting.
                    </span>
                  </div>
                </label>
              </div>

              {/* New Balance Preview */}
              <div className="p-2.5 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Remaining Inventory Stock:</span>
                <span className="font-bold text-gray-900 dark:text-white font-mono">
                  {Math.max(0, Number(itemToDispose.item.currentStock || 0) - Number(disposeQty || 0))} {itemToDispose.item.unit}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setItemToDispose(null)}
                disabled={isDisposing}
                className="flex-1 py-2 rounded-xl border border-gray-200 dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDisposal}
                disabled={isDisposing}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDisposing ? "Writing off..." : "Confirm Disposal"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
