import { createContext, useContext, useEffect, useState, useRef, useCallback, ReactNode, Dispatch, SetStateAction } from "react";
// mockData removed — using backend APIs
import { io } from "socket.io-client";
import { isLowStockItem } from "../utils/inventory";

// ---- Auth Types ----
export type UserRole = "admin" | "vendor";

export type AppUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  title: string;
  phone?: string;
};

// Backend base URL (adjust when deploying)
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

// ---- Permission helpers ----
export const ADMIN_ONLY_PAGES = ["/reports", "/forecasting", "/production"];

export const PAGE_PERMISSIONS: Record<string, UserRole[]> = {
  "/dashboard": ["admin", "vendor"],
  "/inventory": ["admin", "vendor"],
  "/production": ["admin"],
  "/sales": ["admin", "vendor"],
  "/expenses": ["admin", "vendor"],
  "/location": ["admin", "vendor"],
  "/locations": ["admin", "vendor"],
  "/dispatch": ["admin", "vendor"],
  "/dispatches": ["admin", "vendor"],
  "/settings": ["admin", "vendor"],
  "/forecasting": ["admin"],
  "/reports": ["admin"],
};

export function canAccess(path: string, role: UserRole): boolean {
  const allowed = PAGE_PERMISSIONS[path];
  return allowed ? allowed.includes(role) : true;
}

// ---- Data Types ----
export type InventoryItem = {
  id: number;
  name: string;
  category: string;
  beginningStock: number;
  currentStock: number;
  reorderLevel: number;
  unit: string;
  price: number;
  manufacturingDate?: string | null;
  expirationDate?: string | null;
  releasedDate?: string | null;
  isActive?: boolean;
};

export type SaleTransaction = {
  id: number;
  date: string;
  product: string;
  quantity: number;
  unitPrice: number;
  total: number;
  paymentType: string;
  userId?: number | null;
  cartId?: number | null;
  cartName?: string | null;
  isCurrentCart?: boolean;
  inventoryId?: number | null;
  transactionId?: string | null;
  productCategory?: string | null;
  lat?: number | null;
  lng?: number | null;
  coordinates?: string | null;
  location?: string | null;
  vendorName?: string | null;
  vendorEmail?: string | null;
  userName?: string | null;
};

export type ExpenseRecord = {
  id: number;
  date: string;
  category: string;
  description: string;
  amount: number;
};

export type LocationRecord = {
  id: number | string;
  userId?: number | null;
  lat?: number;
  lng?: number;
  date: string;
  location: string;
  coordinates: string;
  sales: number;
  status: string;
  quadrantKey?: string;
  updatedAt?: string;
  vendorName?: string | null;
  vendorEmail?: string | null;
  cartName?: string | null;
  recordType?: "location" | "sale";
};

// Dispatch types for cart load-out system
export type DispatchItem = {
  id: number;
  inventoryId?: number | null;
  itemName: string;
  itemCategory: string;
  quantityOut: number;
  quantityReturned?: number | null;
  quantityDamaged?: number | null;
  damageReason?: string | null;
  quantitySold?: number | null;
  quantityUsed?: number | null;
  unit: string;
  unitPrice: number;
  expectedRevenue: number;
  actualRevenue?: number | null;
  discrepancy?: number | null;
};

export type ShiftType = "Morning Shift (6AM - 1PM)" | "Afternoon Shift (2PM - 9PM)" | "Full Day";

export type LeftoverDestination =
  | "Return to Central Commissary Freezer (FIFO 1st-Out)"
  | "Rollover Handover to Evening Split-Shift Cart"
  | "Condemn to Spoilage / Quarantine Bin";

export type CartDispatch = {
  id: number;
  cartId?: number | null;
  cartName?: string | null;
  vendorId: number;
  vendorName?: string;
  vendorEmail?: string;
  dispatchDate: string;
  dispatchTime: string;
  returnTime?: string | null;
  status: 'dispatched' | 'returned' | 'reconciled' | 'archived';
  notes?: string;
  shift?: ShiftType | string;
  leftoverData?: {
    destination: LeftoverDestination | string;
    notes?: string;
    recordedAt?: string;
  } | null;
  dispatchedBy?: string;
  items: DispatchItem[];
  createdAt: string;
};

// ---- Context ----
type AppContextType = {
  // Auth
  currentUser: AppUser | null;
  login: (email: string, password: string) => Promise<AppUser | null>;
  logout: () => void;
  updateUserProfile: (profileData: { name?: string; email?: string; phone?: string }) => Promise<AppUser>;
  isAdmin: boolean;
  isVendor: boolean;
  // Data
  carts: any[];
  inventory: InventoryItem[];
  setInventory: Dispatch<SetStateAction<InventoryItem[]>>;
  sales: SaleTransaction[];
  addSales: (txns: SaleTransaction[]) => Promise<{ success: number; failed: number; errors: string[] }>;
  deleteSales: (id: number) => void;
  expenses: ExpenseRecord[];
  addExpense: (exp: ExpenseRecord) => void;
  deleteExpense: (id: number) => void;
  locationHistory: LocationRecord[];
  addLocation: (loc: LocationRecord) => Promise<boolean>;
  dataReady: boolean;
  // inventory actions
  addInventory: (item: any) => Promise<InventoryItem | null>;
  updateInventory: (id: number, item: any) => Promise<InventoryItem | null>;
  deleteInventory: (id: number) => Promise<boolean>;
  toggleInventoryActive: (id: number) => Promise<InventoryItem | null>;
  // Computed
  todaySales: number;
  todayExpenses: number;
  todayTransactions: SaleTransaction[];
  lowStockItems: InventoryItem[];
  activeLocation: LocationRecord | undefined;
  notifications: Array<{ id: string; type: string; text: string; time?: string; readAt?: string }>;
  addNotification: (n: { id: string; type: string; text: string }) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;
  dismissNotification: (id: string) => void;
  notificationPreferences: NotificationPreferences;
  updateNotificationPreferences: (prefs: Partial<NotificationPreferences>) => Promise<boolean>;
  passwordResetRequests: Array<{ id: string; userId: number; userName: string; userEmail: string; phone?: string; requestedAt: string; status: string }>;
  refreshPasswordResetRequests: () => void;
  maintenanceCartIds: Set<number>;
  toggleCartMaintenance: (cartId: number, cartName?: string) => Promise<void>;
  isCartInMaintenance: (cartId: number | null | undefined) => boolean;
  expenseCategories: string[];
  updateExpenseCategories: (categories: string[]) => Promise<boolean>;
  promoSettings: PromoSettings;
  updatePromoSettings: (settings: Partial<PromoSettings>) => Promise<boolean>;
  productionBatches: ProductionBatch[];
  loadingProductionBatches: boolean;
  refreshProductionBatches: () => Promise<void>;
  createProductionBatch: (batchData: any) => Promise<ProductionBatch>;
  updateProductionBatch: (id: string, updates: Partial<ProductionBatch>) => Promise<ProductionBatch>;
  deleteProductionBatch: (id: string) => Promise<boolean>;
};

export const DEFAULT_EXPENSE_CATEGORIES = [
  "Ingredients",
  "LPG & Fuel",
  "Transportation",
  "Ice & Utilities",
  "Packaging",
  "Space / Rent",
  "Salaries",
  "Damaged / Dropped Goods",
  "Other",
];

export type NotificationPreferences = {
  lowStock: boolean;
  dailySummary: boolean;
  salesTarget: boolean;
  expenseReminder: boolean;
  weeklyReport: boolean;
  soundEnabled: boolean;
};

export const defaultNotificationPreferences: NotificationPreferences = {
  lowStock: true,
  dailySummary: true,
  salesTarget: true,
  expenseReminder: true,
  weeklyReport: true,
  soundEnabled: true,
};

export type PromoSettings = {
  enabled: boolean;
  bundleQty: number;
  bundlePrice: number;
  promoName: string;
  eligibleCategory: string;
};

export const DEFAULT_PROMO_SETTINGS: PromoSettings = {
  enabled: true,
  bundleQty: 3,
  bundlePrice: 20,
  promoName: "3 for ₱20 Promo",
  eligibleCategory: "siomai",
};

export type StorageLocation =
  | "Freezer 1 (Main Commissary)"
  | "Freezer 2 (Buffer Storage)"
  | "Chiller 1 (Active Prep Holding)"
  | "Quarantine / Spoilage Bin";

export type ProductionStatus = "Stored (Good)" | "Near Expiry" | "Expired" | "Dispatched" | "Condemned";

export type ProductionBatch = {
  id: string;
  batchNumber: string;
  productId: number | null;
  productName: string;
  category: string;
  quantity: number;
  unit: string;
  producedDate: string;
  producedTime: string;
  shelfLifeDays: number;
  expiryDate: string;
  storageLocation: StorageLocation;
  status: ProductionStatus;
  preparedBy: string;
  notes?: string;
  createdAt: string;
};

export const DEFAULT_PRODUCTION_BATCHES: ProductionBatch[] = [
  {
    id: "batch-demo-1",
    batchNumber: "BATCH-20261006-001",
    productId: 1,
    productName: "Pork Siomai",
    category: "siomai",
    quantity: 600,
    unit: "pcs",
    producedDate: "2026-10-06",
    producedTime: "05:00",
    shelfLifeDays: 14,
    expiryDate: "2026-10-20",
    storageLocation: "Freezer 1 (Main Commissary)",
    status: "Stored (Good)",
    preparedBy: "Alexander",
    notes: "Morning commissary dimsum steam run. High-density vacuum sealed.",
    createdAt: "2026-10-06T05:00:00.000Z"
  },
  {
    id: "batch-demo-2",
    batchNumber: "BATCH-20261006-002",
    productId: 2,
    productName: "Beef Siomai",
    category: "siomai",
    quantity: 400,
    unit: "pcs",
    producedDate: "2026-10-06",
    producedTime: "06:15",
    shelfLifeDays: 14,
    expiryDate: "2026-10-20",
    storageLocation: "Freezer 1 (Main Commissary)",
    status: "Stored (Good)",
    preparedBy: "Alexander",
    notes: "Prime beef commissary batch for downtown carts.",
    createdAt: "2026-10-06T06:15:00.000Z"
  },
  {
    id: "batch-demo-3",
    batchNumber: "BATCH-20261005-001",
    productId: 3,
    productName: "Shrimp Siomai",
    category: "siomai",
    quantity: 300,
    unit: "pcs",
    producedDate: "2026-10-05",
    producedTime: "06:00",
    shelfLifeDays: 10,
    expiryDate: "2026-10-15",
    storageLocation: "Freezer 2 (Buffer Storage)",
    status: "Stored (Good)",
    preparedBy: "Alexander",
    notes: "Shrimp blend buffer stock reserved for weekend demand.",
    createdAt: "2026-10-05T06:00:00.000Z"
  },
  {
    id: "batch-demo-4",
    batchNumber: "BATCH-20260925-001",
    productId: 1,
    productName: "Pork Siomai",
    category: "siomai",
    quantity: 60,
    unit: "pcs",
    producedDate: "2026-09-25",
    producedTime: "05:00",
    shelfLifeDays: 14,
    expiryDate: "2026-10-09",
    storageLocation: "Chiller 1 (Active Prep Holding)",
    status: "Near Expiry",
    preparedBy: "Alexander",
    notes: "Thawed prep for immediate cart dispatch. Dispatch priority #1.",
    createdAt: "2026-09-25T05:00:00.000Z"
  }
];

const AppContext = createContext<AppContextType | null>(null);

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDateOnly(value?: string) {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  if (isNaN(d.getTime())) return (value || '').split('T')[0].split(' ')[0] || '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  // Restore session from localStorage on mount
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const stored = localStorage.getItem('sc_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [dataReady, setDataReady] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [sales, setSales] = useState<SaleTransaction[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [locationHistory, setLocationHistory] = useState<LocationRecord[]>([]);
  const [carts, setCarts] = useState<any[]>([]);
  const [maintenanceCartIds, setMaintenanceCartIds] = useState<Set<number>>(() => {
    try {
      const saved = localStorage.getItem("bcd_cart_maintenance_ids");
      if (saved) return new Set(JSON.parse(saved).map(Number));
    } catch (_) {}
    return new Set<number>();
  });
  const [promoSettings, setPromoSettings] = useState<PromoSettings>(() => {
    try {
      const saved = localStorage.getItem("bcd_promo_settings");
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return DEFAULT_PROMO_SETTINGS;
  });
  const [productionBatches, setProductionBatches] = useState<ProductionBatch[]>(() => {
    try {
      const saved = localStorage.getItem("bcd_production_batches");
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return DEFAULT_PRODUCTION_BATCHES;
  });
  const [loadingProductionBatches, setLoadingProductionBatches] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: string; type: string; text: string; time?: string; readAt?: string }>>(() => {
    try {
      const saved = localStorage.getItem("sc_notifications_v2");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.slice(0, 50);
      }
    } catch (_) {}
    return [];
  });
  const [passwordResetRequests, setPasswordResetRequests] = useState<any[]>([]);

  const refreshPasswordResetRequests = () => {
    if (currentUser?.role === 'admin') {
      fetch(`${API_BASE}/api/password-reset-requests`, { credentials: 'include' })
        .then((r) => r.ok ? r.json() : [])
        .then((data) => {
          if (Array.isArray(data)) {
            setPasswordResetRequests(data);
          }
        })
        .catch(() => {});
    }
  };

  const authHeaders = useCallback((customHeaders?: HeadersInit): HeadersInit => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('sc_token') : null;
    return {
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(customHeaders || {}),
    };
  }, []);

  const isLoggingOutRef = useRef(false);
  const socketRef = useRef<any>(null);

  const handleUnauthorized = useCallback(() => {
    if (!currentUser || isLoggingOutRef.current) return;
    console.warn('[AppContext] Session token expired or unauthorized (401). Clearing expired session.');
    setCurrentUser(null);
    localStorage.removeItem('sc_user');
    localStorage.removeItem('sc_token');
    localStorage.removeItem('sc_last_active');
    if (typeof window !== "undefined") {
      sessionStorage.setItem('session_expired', 'true');
      if (window.location.pathname !== '/' && !window.location.pathname.startsWith('/login')) {
        window.location.href = '/?expired=true';
      }
    }
  }, [currentUser]);

  // Track recently updated location IDs to avoid duplicate updates from socket
  const recentLocationUpdates = useRef<Set<string>>(new Set());
  const locationUpdateTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Notification Preferences (persisted in localStorage and synced to backend)
  const [notificationPreferences, setNotificationPreferences] = useState<NotificationPreferences>(() => {
    try {
      const cached = localStorage.getItem("bcd_notification_prefs");
      if (cached) return { ...defaultNotificationPreferences, ...JSON.parse(cached) };
    } catch (_) {}
    return defaultNotificationPreferences;
  });

  useEffect(() => {
    if (!currentUser) return;
    fetch(`${API_BASE}/api/notification-preferences`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data && typeof data === 'object') {
          setNotificationPreferences((prev) => {
            const merged = { ...prev, ...data };
            try {
              localStorage.setItem("bcd_notification_prefs", JSON.stringify(merged));
            } catch (_) {}
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [currentUser?.id]);

  const updateNotificationPreferences = useCallback(async (newPrefs: Partial<NotificationPreferences>) => {
    const updated = { ...notificationPreferences, ...newPrefs };
    setNotificationPreferences(updated);
    try {
      localStorage.setItem("bcd_notification_prefs", JSON.stringify(updated));
    } catch (_) {}

    try {
      const res = await fetch(`${API_BASE}/api/notification-preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updated),
      });
      return res.ok;
    } catch (err) {
      console.warn('[AppContext] Failed to sync notification preferences to server:', err);
      return false;
    }
  }, [notificationPreferences]);

  // Shared Expense Categories (persisted in localStorage and synced to backend)
  const [expenseCategories, setExpenseCategories] = useState<string[]>(() => {
    try {
      const cached = localStorage.getItem("bcd_expense_categories");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return DEFAULT_EXPENSE_CATEGORIES;
  });

  useEffect(() => {
    if (!currentUser) return;
    fetch(`${API_BASE}/api/expense-categories`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setExpenseCategories(data);
          try {
            localStorage.setItem("bcd_expense_categories", JSON.stringify(data));
          } catch (_) {}
        }
      })
      .catch(() => {});
  }, [currentUser?.id]);

  const updateExpenseCategories = useCallback(async (newCategories: string[]) => {
    setExpenseCategories(newCategories);
    try {
      localStorage.setItem("bcd_expense_categories", JSON.stringify(newCategories));
    } catch (_) {}

    try {
      const res = await fetch(`${API_BASE}/api/expense-categories`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ categories: newCategories }),
      });
      return res.ok;
    } catch (err) {
      console.warn('[AppContext] Failed to sync expense categories to server:', err);
      return false;
    }
  }, []);

  const updatePromoSettings = useCallback(async (newSettings: Partial<PromoSettings>): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/api/promo-settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify(newSettings),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to update promo settings');
      }
      const data = await res.json();
      const updated = data.settings || { ...promoSettings, ...newSettings };
      setPromoSettings(updated);
      try {
        localStorage.setItem("bcd_promo_settings", JSON.stringify(updated));
      } catch (_) {}
      return true;
    } catch (err) {
      console.warn('[AppContext] Failed to update promo settings:', err);
      throw err;
    }
  }, [authHeaders, promoSettings]);

  const refreshProductionBatches = useCallback(async () => {
    if (!currentUser) return;
    setLoadingProductionBatches(true);
    try {
      const res = await fetch(`${API_BASE}/api/production-batches`, {
        headers: authHeaders(),
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setProductionBatches(data);
          try {
            localStorage.setItem("bcd_production_batches", JSON.stringify(data));
          } catch (_) {}
        }
      }
    } catch (err) {
      console.warn('[AppContext] Failed to load production batches:', err);
    } finally {
      setLoadingProductionBatches(false);
    }
  }, [authHeaders, currentUser]);

  const createProductionBatch = useCallback(async (batchData: any): Promise<ProductionBatch> => {
    try {
      const res = await fetch(`${API_BASE}/api/production-batches`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify(batchData),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to create production batch');
      }
      const data = await res.json();
      const created: ProductionBatch = data.batch;
      setProductionBatches((prev) => {
        const next = [created, ...prev.filter(b => b.id !== created.id && b.batchNumber !== created.batchNumber)];
        try {
          localStorage.setItem("bcd_production_batches", JSON.stringify(next));
        } catch (_) {}
        return next;
      });
      return created;
    } catch (err) {
      console.error('[AppContext] Error creating production batch:', err);
      throw err;
    }
  }, [authHeaders]);

  const updateProductionBatch = useCallback(async (id: string, updates: Partial<ProductionBatch>): Promise<ProductionBatch> => {
    try {
      const res = await fetch(`${API_BASE}/api/production-batches/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        credentials: 'include',
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to update production batch');
      }
      const data = await res.json();
      const updated: ProductionBatch = data.batch;
      setProductionBatches((prev) => {
        const next = prev.map(b => (b.id === id || b.batchNumber === id) ? updated : b);
        try {
          localStorage.setItem("bcd_production_batches", JSON.stringify(next));
        } catch (_) {}
        return next;
      });
      return updated;
    } catch (err) {
      console.error('[AppContext] Error updating production batch:', err);
      throw err;
    }
  }, [authHeaders]);

  const deleteProductionBatch = useCallback(async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API_BASE}/api/production-batches/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: authHeaders(),
        credentials: 'include',
      });
      if (!res.ok) return false;
      setProductionBatches((prev) => {
        const next = prev.filter(b => b.id !== id && b.batchNumber !== id);
        try {
          localStorage.setItem("bcd_production_batches", JSON.stringify(next));
        } catch (_) {}
        return next;
      });
      return true;
    } catch (err) {
      console.error('[AppContext] Error deleting production batch:', err);
      return false;
    }
  }, [authHeaders]);

  const playDing = () => {
    // Respect sound alert option
    if (notificationPreferences.soundEnabled === false) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(660, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch (_) { /* audio not available */ }
  };

  // Track which low-stock items we've already notified about to avoid repeat alerts across logins
  const lowStockNotifiedRef = useRef<Set<number>>((() => {
    try {
      const stored = localStorage.getItem("sc_low_stock_notified_v2");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return new Set(parsed.map(Number));
      }
    } catch (_) {}
    return new Set<number>();
  })());

  const addNotification = useCallback((n: { id: string; type: string; text: string; time?: string }) => {
    setNotifications((prev) => {
      // 1. Deduplicate by identical ID
      if (prev.some((item) => item.id === n.id)) {
        return prev;
      }
      // 2. Deduplicate identical text or same core cart action within 6 seconds
      const isRecentDuplicate = prev.some((item) => {
        if (!item.time) return true;
        const diffMs = Math.abs(Date.now() - new Date(item.time).getTime());
        if (diffMs > 6000) return false;
        if (item.text === n.text) return true;
        // Catch close variants like "Cart X marked UNDER MAINTENANCE..."
        const itemCore = item.text.replace(/by .*$/, '').trim();
        const nCore = n.text.replace(/by .*$/, '').trim();
        return itemCore === nCore;
      });
      if (isRecentDuplicate) {
        return prev;
      }
      playDing();
      const updated = [{ ...n, time: n.time || new Date().toISOString() }, ...prev].slice(0, 50);
      try {
        localStorage.setItem("sc_notifications_v2", JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  }, [notificationPreferences.soundEnabled]);

  const markAllNotificationsRead = useCallback(() => {
    const now = new Date().toISOString();
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.readAt ? n : { ...n, readAt: now }));
      try {
        localStorage.setItem("sc_notifications_v2", JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    const now = new Date().toISOString();
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, readAt: n.readAt || now } : n));
      try {
        localStorage.setItem("sc_notifications_v2", JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
    try {
      localStorage.removeItem("sc_notifications_v2");
    } catch (_) {}
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => {
      const updated = prev.filter((n) => n.id !== id);
      try {
        localStorage.setItem("sc_notifications_v2", JSON.stringify(updated));
      } catch (_) {}
      return updated;
    });
  }, []);

  const isCartInMaintenance = useCallback((cartId: number | null | undefined) => {
    if (!cartId) return false;
    return maintenanceCartIds.has(Number(cartId));
  }, [maintenanceCartIds]);

  const toggleCartMaintenance = useCallback(async (cartId: number, cartName?: string) => {
    const numId = Number(cartId);
    if (!Number.isFinite(numId)) return;

    const resolvedName = cartName || `Cart ${numId}`;

    setMaintenanceCartIds((prev) => {
      const next = new Set(prev);
      if (next.has(numId)) next.delete(numId);
      else next.add(numId);
      try {
        localStorage.setItem("bcd_cart_maintenance_ids", JSON.stringify([...next]));
      } catch (_) {}
      return next;
    });

    try {
      await fetch(`${API_BASE}/api/cart-maintenance/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ cartId: numId, cartName: resolvedName }),
      });
    } catch (err) {
      console.warn('[AppContext] Failed to sync cart maintenance to server:', err);
    }
  }, []);

  useEffect(() => {
    try {
      // Only admins get warehouse low stock notifications
      if (currentUser?.role !== "admin") {
        return;
      }

      // Respect lowStock option!
      if (!notificationPreferences.lowStock) {
        return;
      }

      const lowItems = inventory.filter(isLowStockItem);
      const lowIds = new Set(lowItems.map((i) => Number(i.id)));

      // Notify for new low-stock items
      let changedNotified = false;
      lowItems.forEach((item) => {
        if (!lowStockNotifiedRef.current.has(Number(item.id))) {
          addNotification({ id: `lowstock-${item.id}`, type: 'danger', text: `${item.name} is low: ${item.currentStock} ${item.unit}` });
          lowStockNotifiedRef.current.add(Number(item.id));
          changedNotified = true;
        }
      });

      // Clear notifications tracking for items that are no longer low
      Array.from(lowStockNotifiedRef.current).forEach((id) => {
        if (!lowIds.has(id)) {
          lowStockNotifiedRef.current.delete(id);
          changedNotified = true;
        }
      });

      if (changedNotified) {
        try {
          localStorage.setItem("sc_low_stock_notified_v2", JSON.stringify(Array.from(lowStockNotifiedRef.current)));
        } catch (_) {}
      }
    } catch (e) {
      // noop
    }
  }, [inventory, currentUser?.role, addNotification, notificationPreferences.lowStock]);

  const mapLocationRecord = (l: any): LocationRecord => ({
    id: Number.isFinite(Number(l.id)) ? Number(l.id) : String(l.id || `location-${Date.now()}`),
    userId: l.userId ?? null,
    lat: Number.isFinite(Number(l.lat)) ? Number(l.lat) : undefined,
    lng: Number.isFinite(Number(l.lng)) ? Number(l.lng) : undefined,
    date: l.updatedAt || l.date || new Date().toISOString(),
    location: String(l.location || "Unknown location"),
    coordinates: String(l.coordinates || ""),
    sales: Number(l.sales || 0),
    status: String(l.status || "inactive"),
    quadrantKey: l.quadrantKey,
    updatedAt: l.updatedAt,
    vendorName: l.vendorName ?? null,
    vendorEmail: l.vendorEmail ?? null,
    cartName: l.cartName ?? null,
    recordType: l.recordType === "sale" ? "sale" : "location",
  });

  // Normalize inventory rows from the backend (Supabase may return numeric fields as strings)
  const normalizeInventoryItem = (it: any): InventoryItem => ({
    id: Number(it.id),
    name: it.name,
    category: it.category,

    beginningStock: Number(it.beginningStock ?? it.beginning_stock ?? 0),
    currentStock: Number(it.currentStock ?? it.current_stock ?? 0),
    reorderLevel: Number(it.reorderLevel ?? it.reorder_level ?? 0),
    unit: it.unit ?? 'pcs',
    price: Number(it.price ?? 0),
    manufacturingDate: it.manufacturingDate ?? it.manufacturing_date ?? null,
    expirationDate: it.expirationDate ?? it.expiration_date ?? null,
    releasedDate: it.releasedDate ?? it.released_date ?? null,
    isActive: it.isActive !== undefined
      ? Boolean(it.isActive)
      : it.is_active !== false && !['lpg', 'engine oil', 'cooking oil', 'gas tank'].some((kw) => String(it.name || '').toLowerCase().includes(kw)),
  });

  const normalizeSaleItem = (row: any): SaleTransaction | null => {
    const id = Number(row?.id);
    const date = String(row?.date || row?.createdAt || "");
    const product = String(row?.product || "").trim();
    const quantity = Number(row?.quantity ?? 0);
    const unitPrice = Number(row?.unitPrice ?? row?.unit_price ?? 0);
    const total = Number(row?.total ?? quantity * unitPrice);
    const rawLat = Number(row?.lat);
    const rawLng = Number(row?.lng);
    const hasLat = Number.isFinite(rawLat);
    const hasLng = Number.isFinite(rawLng);
    let resolvedLat: number | null = hasLat ? rawLat : null;
    let resolvedLng: number | null = hasLng ? rawLng : null;
    let resolvedCoords: string | null = row?.coordinates || (hasLat && hasLng ? `${rawLat},${rawLng}` : null);

    if ((!hasLat || !hasLng) && typeof row?.coordinates === "string") {
      const parts = row.coordinates.split(",");
      const pLat = Number(parts[0]);
      const pLng = Number(parts[1]);
      if (Number.isFinite(pLat) && Number.isFinite(pLng)) {
        resolvedLat = pLat;
        resolvedLng = pLng;
      }
    }

    return {
      id,
      date,
      product,
      quantity: Number.isFinite(quantity) ? quantity : 0,
      unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
      total,
      paymentType: String(row?.paymentType || row?.payment_type || "cash"),
      userId: row?.userId ?? row?.user_id ?? null,
      cartId: row?.cartId ?? row?.cart_id ?? null,
      cartName: row?.cartName ?? row?.cart_name ?? null,
      isCurrentCart: Boolean(row?.isCurrentCart),
      inventoryId: row?.inventoryId ?? row?.inventory_id ?? null,
      transactionId: row?.transactionId ?? row?.transaction_id ?? null,
      productCategory: row?.productCategory ?? row?.product_category ?? null,
      lat: resolvedLat,
      lng: resolvedLng,
      coordinates: resolvedCoords,
      location: row?.location ?? null,
      vendorName: row?.vendorName ?? row?.vendor_name ?? row?.userName ?? row?.user_name ?? null,
      vendorEmail: row?.vendorEmail ?? row?.vendor_email ?? null,
      userName: row?.vendorName ?? row?.vendor_name ?? row?.userName ?? row?.user_name ?? null,
    };
  };

  const normalizeExpenseItem = (row: any): ExpenseRecord | null => {
    const id = Number(row?.id);
    const date = String(row?.date || row?.createdAt || "");
    const amount = Number(row?.amount ?? 0);
    if (!Number.isFinite(id) || !Number.isFinite(new Date(date).getTime()) || !Number.isFinite(amount) || amount < 0) return null;
    return {
      id,
      date,
      category: String(row?.category || "other"),
      description: String(row?.description || ""),
      amount,
    };
  };

  const sanitizeLocationRows = (rows: any[]): LocationRecord[] => {
    const byId = new Map<number | string, LocationRecord>();
    (Array.isArray(rows) ? rows : []).forEach((row) => {
      const mapped = mapLocationRecord(row);
      const current = byId.get(mapped.id);
      if (!current) {
        byId.set(mapped.id, mapped);
        return;
      }
      const mappedAt = new Date(mapped.updatedAt || mapped.date || 0).getTime();
      const currentAt = new Date(current.updatedAt || current.date || 0).getTime();
      byId.set(mapped.id, mappedAt >= currentAt ? mapped : current);
    });
    return Array.from(byId.values());
  };

  const logLocationSummary = (source: string, locations: any[]) => {
    const rows = Array.isArray(locations) ? locations : [];
    console.log(`[AppContext] ${source}:`, rows.map((l: any) => ({
      id: l?.id,
      userId: l?.userId ?? null,
      status: l?.status ?? null,
      quadrantKey: l?.quadrantKey ?? null,
      updatedAt: l?.updatedAt ?? null,
    })));
  };

  useEffect(() => {
    if (!currentUser) return;

    // connect socket and fetch initial locations (send cookies + auth token)
    const token = typeof window !== 'undefined' ? localStorage.getItem('sc_token') : null;
    const socket = io(API_BASE, { withCredentials: true, auth: token ? { token } : undefined });
    socketRef.current = socket;

    let refreshCartsTimer: any = null;
    const debouncedRefreshCarts = (delay = 2000) => {
      if (refreshCartsTimer) clearTimeout(refreshCartsTimer);
      refreshCartsTimer = setTimeout(() => {
        refreshCarts();
        refreshCartsTimer = null;
      }, delay);
    };

    const refreshCarts = () => {
      fetch(`${API_BASE}/api/carts`, { headers: authHeaders(), credentials: 'include' })
        .then((r) => {
          if (r.status === 401) {
            handleUnauthorized();
            return [];
          }
          return r.ok ? r.json() : [];
        })
        .then((data) => setCarts(data))
        .catch(() => {});
    };

    fetch(`${API_BASE}/api/locations`, { headers: authHeaders(), credentials: 'include' }).then((r) => {
      if (r.status === 401) {
        handleUnauthorized();
        return [];
      }
      return r.ok ? r.json() : [];
    }).then((data) => {
      console.log('[AppContext] Fetched locations:', data);
      logLocationSummary('Initial fetch raw locations', data);
      // adapt DB rows to LocationRecord shape expected by app
      const mapped = sanitizeLocationRows(Array.isArray(data) ? data : []);
      logLocationSummary('Initial fetch mapped locations', mapped);
      setLocationHistory(mapped);
    }).catch((err) => console.error('[AppContext] Fetch locations error:', err));

    // fetch carts (vendors + path history)
    refreshCarts();

    socket.on("location:update", (loc) => {
      if (!loc?.id) return;

      // Skip if this update was already handled by the HTTP response
      const updateKey = `${loc.id}-${loc.updatedAt}`;
      if (recentLocationUpdates.current.has(updateKey)) {
        return; // Already handled by addLocation
      }

      // Deduplicate rapid identical broadcasts (same coordinates, status, and sales within 3s)
      const dedupKey = `loc-${loc.id}-${loc.lat}-${loc.lng}-${loc.status}-${loc.sales}`;
      if (recentLocationUpdates.current.has(dedupKey)) {
        return;
      }
      recentLocationUpdates.current.add(dedupKey);
      setTimeout(() => recentLocationUpdates.current.delete(dedupKey), 3000);

      const mapped: LocationRecord = mapLocationRecord(loc);
      // Update or insert the location, avoiding identical re-renders
      setLocationHistory((prev) => {
        const existingIdx = prev.findIndex((p) => p.id === mapped.id);
        if (existingIdx >= 0) {
          const existing = prev[existingIdx];
          if (
            existing.lat === mapped.lat &&
            existing.lng === mapped.lng &&
            existing.status === mapped.status &&
            existing.sales === mapped.sales &&
            existing.quadrantKey === mapped.quadrantKey
          ) {
            return prev;
          }
          const next = [...prev];
          next[existingIdx] = mapped;
          return next;
        }
        return [mapped, ...prev];
      });
      // Debounce refresh carts list so rapid location updates don't spam network or cause render loops
      debouncedRefreshCarts(2500);
    });

    socket.on("location:sale", (loc) => {
      const mapped: LocationRecord = mapLocationRecord({ ...loc, recordType: "sale" });
      setLocationHistory((prev) => {
        const exists = prev.some((p) => p.id === mapped.id);
        if (exists) return prev;
        return [mapped, ...prev].slice(0, 250);
      });
      // Routine sale location pings update map history silently without spamming admin notifications
    });

    socket.on('dispatch:created', refreshCarts);
    socket.on('dispatch:updated', refreshCarts);
    socket.on('dispatch:returned', refreshCarts);
    socket.on('dispatch:reconciled', refreshCarts);
    socket.on('dispatch:deleted', refreshCarts);
    socket.on('dispatch:archived', refreshCarts);
    socket.on('user:deleted', ({ id }: { id: number }) => {
      setLocationHistory((prev) => prev.filter((loc) => Number(loc.userId) !== Number(id)));
      refreshCarts();
    });
    socket.on('location:deleted', ({ userId }: { userId: number }) => {
      setLocationHistory((prev) => prev.filter((loc) => Number(loc.userId) !== Number(userId)));
      refreshCarts();
    });

    // inventory events (admins only) - normalize numeric fields to ensure correct comparisons
    socket.on('inventory:created', (row) => {
      if (currentUser?.role !== 'admin') return;
      setInventory((prev) => [normalizeInventoryItem(row), ...prev]);
      addNotification({ id: `inv-created-${row.id}`, type: 'inventory', text: `New item added: ${row.name}` });
    });
    socket.on('inventory:updated', (row) => {
      if (currentUser?.role !== 'admin') return;
      setInventory((prev) => prev.map((p) => (p.id === Number(row.id) ? { ...p, ...normalizeInventoryItem({ ...p, ...row }) } : p)));
      addNotification({ id: `inv-updated-${row.id}`, type: 'inventory', text: `Item updated: ${row.name || 'Stock balance'}` });
    });
    socket.on('inventory:deleted', ({ id }) => {
      if (currentUser?.role !== 'admin') return;
      setInventory((prev) => prev.filter((p) => p.id !== id));
      addNotification({ id: `inv-deleted-${id}`, type: 'inventory', text: `Item deleted (id:${id})` });
    });
    socket.on('inventory:bulk', (rows) => {
      if (currentUser?.role !== 'admin') return;
      setInventory(Array.isArray(rows) ? rows.map(normalizeInventoryItem) : []);
    });

    // sales (real-time live dashboard sync without notification bell flooding)
    socket.on('sales:created', (row) => {
      const normalized = normalizeSaleItem(row);
      if (!normalized) return;
      setSales((prev) => [normalized, ...prev]);
    });
    socket.on('sales:deleted', ({ id }) => {
      setSales((prev) => prev.filter((s) => s.id !== id));
    });

    // expenses
    socket.on('expenses:created', (row) => {
      const normalized = normalizeExpenseItem(row);
      if (!normalized) return;
      setExpenses((prev) => {
        const exists = prev.some((e) => e.id === normalized.id);
        return exists ? prev.map((e) => e.id === normalized.id ? normalized : e) : [normalized, ...prev];
      });
      addNotification({ id: `exp-${normalized.id}`, type: 'expenses', text: `Expense added: ${normalized.category} ₱${normalized.amount}` });
    });
    socket.on('expenses:deleted', ({ id }) => {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      addNotification({ id: `exp-deleted-${id}`, type: 'expenses', text: `Expense removed (id:${id})` });
    });

    // Shared expense categories synced in real-time across all devices
    socket.on('expense-categories:updated', (newCats: string[]) => {
      if (Array.isArray(newCats) && newCats.length > 0) {
        setExpenseCategories(newCats);
        try {
          localStorage.setItem("bcd_expense_categories", JSON.stringify(newCats));
        } catch (_) {}
      }
    });

    // Real-time promo settings sync across all vendor POS carts
    socket.on('promo_settings_updated', (updated: PromoSettings) => {
      if (updated && typeof updated === 'object') {
        setPromoSettings(updated);
        try {
          localStorage.setItem("bcd_promo_settings", JSON.stringify(updated));
        } catch (_) {}
      }
    });

    // Initial fetch of promo settings
    fetch(`${API_BASE}/api/promo-settings`, { headers: authHeaders(), credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data && typeof data === 'object') {
          setPromoSettings((prev) => {
            const next = { ...prev, ...data };
            try {
              localStorage.setItem("bcd_promo_settings", JSON.stringify(next));
            } catch (_) {}
            return next;
          });
        }
      })
      .catch(() => {});

    // Production Batches Socket Listeners
    socket.on('production_batch_created', (newBatch: ProductionBatch) => {
      setProductionBatches((prev) => {
        if (prev.some(b => b.id === newBatch.id || b.batchNumber === newBatch.batchNumber)) return prev;
        const next = [newBatch, ...prev];
        try {
          localStorage.setItem("bcd_production_batches", JSON.stringify(next));
        } catch (_) {}
        return next;
      });
      if (currentUser?.role === 'admin') {
        addNotification({
          id: `prod-${newBatch.batchNumber}-${Date.now()}`,
          type: 'success',
          text: `Commissary batch ${newBatch.batchNumber} logged (${newBatch.quantity} ${newBatch.unit} ${newBatch.productName}) in ${newBatch.storageLocation}`,
        });
      }
    });

    socket.on('production_batch_updated', (updatedBatch: ProductionBatch) => {
      setProductionBatches((prev) => {
        const next = prev.map(b => (b.id === updatedBatch.id || b.batchNumber === updatedBatch.batchNumber) ? updatedBatch : b);
        try {
          localStorage.setItem("bcd_production_batches", JSON.stringify(next));
        } catch (_) {}
        return next;
      });
    });

    socket.on('production_batch_deleted', ({ id }: { id: string }) => {
      setProductionBatches((prev) => {
        const next = prev.filter(b => b.id !== id && b.batchNumber !== id);
        try {
          localStorage.setItem("bcd_production_batches", JSON.stringify(next));
        } catch (_) {}
        return next;
      });
    });

    // Password reset request alerts (admin only)
    socket.on('password_reset_request', (req) => {
      if (currentUser?.role === 'admin') {
        setPasswordResetRequests((prev) => {
          const filtered = prev.filter((r) => r.userId !== req.userId);
          return [req, ...filtered];
        });
        addNotification({
          id: req.id,
          type: 'warning',
          text: `${req.userName} has requested to update forgotten password.`,
          time: req.requestedAt,
        });
      }
    });

    socket.on('password_reset_resolved', ({ userId }) => {
      if (currentUser?.role === 'admin') {
        setPasswordResetRequests((prev) => prev.filter((r) => r.userId !== userId));
      }
    });

    socket.on('notification', (notif) => {
      // Ignore redundant password reset alerts already handled by password_reset_request event
      if (notif?.action === 'reset_password' || notif?.text?.includes('requested to update forgotten password')) {
        return;
      }
      if (notif && notif.text && currentUser?.role === 'admin') {
        addNotification({
          id: notif.id || `notif-${Date.now()}`,
          type: notif.type || 'warning',
          text: notif.text,
          time: notif.time || new Date().toISOString(),
        });
      }
    });

    // Fetch initial cart maintenance state
    fetch(`${API_BASE}/api/cart-maintenance`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data && Array.isArray(data.maintenanceCartIds)) {
          setMaintenanceCartIds(new Set(data.maintenanceCartIds.map(Number)));
          try {
            localStorage.setItem("bcd_cart_maintenance_ids", JSON.stringify(data.maintenanceCartIds.map(Number)));
          } catch (_) {}
        }
      })
      .catch(() => {});

    socket.on("cart:maintenance_updated", (payload: any) => {
      if (payload && Array.isArray(payload.maintenanceCartIds)) {
        setMaintenanceCartIds(new Set(payload.maintenanceCartIds.map(Number)));
        try {
          localStorage.setItem("bcd_cart_maintenance_ids", JSON.stringify(payload.maintenanceCartIds.map(Number)));
        } catch (_) {}

        if (payload.cartId) {
          if (payload.inMaintenance) {
            addNotification({
              id: `maint-remote-${payload.cartId}-${Date.now()}`,
              type: 'danger',
              text: `${payload.cartName || `Cart ${payload.cartId}`} marked UNDER MAINTENANCE by ${payload.updatedBy || 'Central Admin'}`,
            });
          } else {
            addNotification({
              id: `service-remote-${payload.cartId}-${Date.now()}`,
              type: 'success',
              text: `${payload.cartName || `Cart ${payload.cartId}`} marked REPAIRED & READY for service`,
            });
          }
        }
      }
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      if (locationUpdateTimeoutRef.current) clearTimeout(locationUpdateTimeoutRef.current);
    };
  }, [currentUser?.id, currentUser?.role]);

  // Primary data fetch on user login / account switch
  useEffect(() => {
    if (!currentUser) return;
    setDataReady(false);

    const fetchPromises = [
      fetch(`${API_BASE}/api/inventory`, { headers: authHeaders(), credentials: 'include' })
        .then((r) => {
          if (r.status === 401) handleUnauthorized();
          return r.ok ? r.json() : [];
        })
        .then((data) => setInventory(Array.isArray(data) ? data.map(normalizeInventoryItem) : []))
        .catch(() => {}),
      fetch(`${API_BASE}/api/sales`, { headers: authHeaders(), credentials: 'include' })
        .then((r) => {
          if (r.status === 401) handleUnauthorized();
          return r.ok ? r.json() : [];
        })
        .then((data) => setSales((Array.isArray(data) ? data : []).map(normalizeSaleItem).filter(Boolean) as SaleTransaction[]))
        .catch(() => {}),
    ];

    fetchPromises.push(
      fetch(`${API_BASE}/api/expenses`, { headers: authHeaders(), credentials: 'include' })
        .then((r) => {
          if (r.status === 401) handleUnauthorized();
          return r.ok ? r.json() : [];
        })
        .then((data) => setExpenses((Array.isArray(data) ? data : []).map(normalizeExpenseItem).filter(Boolean) as ExpenseRecord[]))
        .catch(() => {})
    );

    Promise.all(fetchPromises).finally(() => setDataReady(true));
  }, [currentUser?.id, currentUser?.role, authHeaders, handleUnauthorized]);

  const login = async (email: string, password: string): Promise<AppUser | null> => {
    isLoggingOutRef.current = false;
    if (typeof window !== "undefined") {
      sessionStorage.removeItem('session_expired');
    }
    try {
      const res = await fetch(`${API_BASE}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        const err: any = new Error(body?.error || "Invalid email or password. Please check your credentials and try again.");
        err.status = res.status;
        err.retryAfter = body?.retryAfter;
        err.locked = body?.locked;
        err.attemptsRemaining = body?.attemptsRemaining;
        throw err;
      }
      const body = await res.json();
      const user = body.user || body;

      // Persist auth tokens BEFORE updating state so dependent effects have fresh credentials
      if (body.token) {
        localStorage.setItem('sc_token', body.token);
      }
      localStorage.setItem('sc_user', JSON.stringify(user));
      if (user.role === 'admin') {
        localStorage.setItem('sc_last_active', String(Date.now()));
      } else {
        localStorage.removeItem('sc_last_active');
      }

      setCurrentUser(user);
      return user;
    } catch (e) {
      throw e;
    }
  };

  const logout = async () => {
    isLoggingOutRef.current = true;
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (socketRef.current) {
      try {
        socketRef.current.disconnect();
      } catch (_) {}
      socketRef.current = null;
    }

    const prevUser = currentUser;
    setCurrentUser(null);
    localStorage.removeItem('sc_user');
    localStorage.removeItem('sc_token');
    localStorage.removeItem('sc_last_active');
    if (typeof window !== "undefined" && !isExpiringRef.current) {
      sessionStorage.removeItem('session_expired');
    }

    try {
      if (prevUser?.role === 'vendor') {
        try {
          await fetch(`${API_BASE}/api/locations`, {
            method: 'POST',
            headers: authHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify({
              userId: prevUser.id,
              status: 'inactive',
              location: 'Offline',
            }),
            credentials: 'include',
          });
        } catch (locErr) {
          console.warn('[logout] Inactive location update warning:', locErr);
        }
      }
      await fetch(`${API_BASE}/api/logout`, { method: 'POST', headers: authHeaders(), credentials: 'include' });
    } catch (e) {
      // Suppress network errors during logout
    } finally {
      setTimeout(() => {
        isLoggingOutRef.current = false;
      }, 1500);
    }
  };

  const updateUserProfile = async (profileData: { name?: string; email?: string; phone?: string }): Promise<AppUser> => {
    if (!currentUser?.id) throw new Error("No active user session");
    const res = await fetch(`${API_BASE}/api/users/${currentUser.id}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
      credentials: 'include',
    });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `Failed to update profile (${res.status})`);
    }
    const updated = await res.json();
    const mergedUser: AppUser = {
      ...currentUser,
      ...updated,
      initials: updated.initials || updated.name?.split(' ').filter(Boolean).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || currentUser.initials,
    };
    setCurrentUser(mergedUser);
    localStorage.setItem('sc_user', JSON.stringify(mergedUser));
    return mergedUser;
  };

  // ---- TC-0008: Idle Session Automatic Expiration (Set to 5 minutes of inactivity for Admin only) ----
  const IDLE_TIMEOUT_MS = 5 * 60 * 1000;
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isExpiringRef = useRef(false);

  const triggerExpiration = useCallback(async () => {
    if (isLoggingOutRef.current || isExpiringRef.current) return;
    // TC-0008: Idle Session Automatic Expiration applies strictly to Admin accounts
    const storedUser = localStorage.getItem('sc_user');
    let role = currentUser?.role;
    if (!role && storedUser) {
      try { role = JSON.parse(storedUser)?.role; } catch (_) {}
    }
    if (role !== 'admin') return;

    isExpiringRef.current = true;
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    localStorage.removeItem("sc_last_active");
    if (typeof window !== "undefined") {
      sessionStorage.setItem("session_expired", "true");
    }
    await logout();
    if (typeof window !== "undefined") {
      sessionStorage.setItem("session_expired", "true");
      try {
        window.alert("Your session has expired due to 5 minutes of inactivity. Please log in again.");
      } catch (err) {
        // Suppressed alert on mobile background
      }
      window.location.href = "/?expired=true";
    }
  }, [currentUser?.role, logout]);

  const checkAndResetTimer = useCallback(() => {
    if (!currentUser || currentUser.role !== "admin") return;

    const now = Date.now();
    const storedLastActive = localStorage.getItem("sc_last_active");
    const lastActive = storedLastActive ? parseInt(storedLastActive, 10) : now;

    // If more than 5 minutes have elapsed in real wall-clock time (e.g., phone screen locked or tab inactive)
    if (now - lastActive >= IDLE_TIMEOUT_MS) {
      triggerExpiration();
      return;
    }

    // Still within active window: update timestamp
    localStorage.setItem("sc_last_active", now.toString());

    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    const remainingTime = Math.max(1000, IDLE_TIMEOUT_MS - (now - lastActive));
    idleTimerRef.current = setTimeout(() => {
      triggerExpiration();
    }, remainingTime);
  }, [currentUser, triggerExpiration]);

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      localStorage.removeItem("sc_last_active");
      return;
    }

    isExpiringRef.current = false;
    const now = Date.now();
    const storedLastActive = localStorage.getItem("sc_last_active");
    if (!storedLastActive) {
      localStorage.setItem("sc_last_active", now.toString());
    }

    checkAndResetTimer();

    const activityEvents = ["mousedown", "mousemove", "keydown", "touchstart", "scroll"];
    const handleActivity = () => checkAndResetTimer();
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        checkAndResetTimer();
      }
    };
    const handleFocus = () => checkAndResetTimer();

    // Heartbeat check every 10s to catch elapsed time even if background timers throttled
    const heartbeatInterval = setInterval(() => {
      const stored = localStorage.getItem("sc_last_active");
      if (stored && Date.now() - parseInt(stored, 10) >= IDLE_TIMEOUT_MS) {
        triggerExpiration();
      }
    }, 10000);

    activityEvents.forEach((ev) => window.addEventListener(ev, handleActivity, { passive: true }));
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      clearInterval(heartbeatInterval);
      activityEvents.forEach((ev) => window.removeEventListener(ev, handleActivity));
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, [currentUser, checkAndResetTimer, triggerExpiration]);

  const addSales = async (txns: SaleTransaction[]) => {
    const errors: string[] = [];
    let success = 0;
    const fallbackBatchTxnId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

    for (const txn of txns) {
      try {
        const resolvedTxnId = txn.transactionId || fallbackBatchTxnId;
        const res = await fetch(`${API_BASE}/api/sales`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...txn, userId: currentUser?.id, cartId: txn.cartId, transactionId: resolvedTxnId }),
          credentials: 'include',
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          errors.push(body?.error || `Failed to record sale for ${txn.product}`);
          continue;
        }
        const saved = await res.json().catch(() => null);
        const normalized = normalizeSaleItem(saved) || normalizeSaleItem({
          ...txn,
          id: Date.now() + Math.floor(Math.random() * 1000),
          userId: currentUser?.id,
          cartId: txn.cartId,
          transactionId: resolvedTxnId,
        });
        if (normalized) {
          setSales((prev) => {
            if (prev.some((s) => s.id === normalized.id)) return prev;
            return [normalized, ...prev];
          });
        }
        success += 1;
      } catch (e) {
        errors.push(`Network error while recording sale for ${txn.product}`);
      }
    }

    return { success, failed: errors.length, errors };
  };

  const addInventory = async (item: any) => {
    const res = await fetch(`${API_BASE}/api/inventory`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(item), credentials: 'include' });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `HTTP ${res.status}: Failed to add item`);
    }
    const saved = await res.json();
    setInventory((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => p.id === saved.id ? saved : p) : [...prev, saved];
    });
    return saved;
  };

  const updateInventory = async (id: number, item: any) => {
    const res = await fetch(`${API_BASE}/api/inventory/${id}`, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(item), credentials: 'include' });
    if (!res.ok) {
      const errJson = await res.json().catch(() => ({}));
      throw new Error(errJson.error || `HTTP ${res.status}: Failed to update item`);
    }
    const updated = await res.json();
    setInventory((prev) => prev.map((p) => p.id === id ? { ...p, ...updated } : p));
    return updated;
  };

  const deleteInventory = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/inventory/${id}`, { method: 'DELETE', credentials: 'include' });
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${res.status}: Failed to delete item`);
      }
      setInventory((prev) => prev.filter((p) => p.id !== id));
      setNotifications((prev) => prev.filter((n) => n.id !== `lowstock-${id}` && n.id !== `inv-created-${id}` && n.id !== `inv-updated-${id}`));
      return true;
    } catch (e: any) {
      console.error('[deleteInventory] Error:', e);
      throw e;
    }
  };

  const toggleInventoryActive = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/inventory/${id}/toggle`, { method: 'PATCH', credentials: 'include' });
      if (!res.ok) return null;
      return await res.json();
    } catch (e) { return null; }
  };

  const addExpense = async (exp: ExpenseRecord) => {
    try {
      const res = await fetch(`${API_BASE}/api/expenses`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(exp), credentials: 'include' });
      if (!res.ok) {
        setExpenses((prev) => [exp, ...prev]);
        return exp;
      }
      const saved = await res.json();
      const normalized = normalizeExpenseItem(saved) || { ...exp, ...saved };
      setExpenses((prev) => {
        const exists = prev.some((e) => e.id === normalized.id);
        return exists ? prev.map((e) => e.id === normalized.id ? normalized : e) : [normalized, ...prev];
      });
      return normalized;
    } catch (e) {
      setExpenses((prev) => [exp, ...prev]);
      return exp;
    }
  };

  const deleteExpense = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/expenses/${id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        setExpenses((prev) => prev.filter((e) => e.id !== id));
      }
    } catch (e) {
      // Don't remove from state on network failure
    }
  };

  const deleteSales = async (id: number) => {
    try {
      const res = await fetch(`${API_BASE}/api/sales/${id}`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        setSales((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (e) {
      // Don't remove from state on network failure
    }
  };

  const addLocation = useCallback(async (loc: any): Promise<boolean> => {
    // send to backend which will broadcast update
    try {
      const res = await fetch(`${API_BASE}/api/locations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loc),
        credentials: 'include',
      });
      if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
          const body = await res.json();
          if (body?.error) detail += `: ${body.error}`;
        } catch (_) {
          // Ignore response parsing failure and keep generic HTTP detail.
        }
        throw new Error(detail);
      }

      const saved = await res.json();
      console.log('[AppContext] addLocation saved response:', saved);
      // Mark this update as handled so socket doesn't duplicate it
      const updateKey = `${saved.id}-${saved.updatedAt}`;
      recentLocationUpdates.current.add(updateKey);
      // Clear any previous timeout and set a new one to prevent memory leak
      if (locationUpdateTimeoutRef.current) clearTimeout(locationUpdateTimeoutRef.current);
      locationUpdateTimeoutRef.current = setTimeout(() => {
        recentLocationUpdates.current.delete(updateKey);
        locationUpdateTimeoutRef.current = null;
      }, 3000);

      // Update local state immediately so UI reflects the change
      const mapped: LocationRecord = mapLocationRecord(saved);
      console.log('[AppContext] addLocation mapped location:', {
        id: mapped.id,
        userId: mapped.userId,
        status: mapped.status,
        quadrantKey: mapped.quadrantKey,
      });
      setLocationHistory((prev) => {
        // Update existing location for this user/id, or add new
        const existingIdx = prev.findIndex((p) => p.id === mapped.id);
        if (existingIdx >= 0) {
          // Update in place
          const updated = [...prev];
          updated[existingIdx] = mapped;
          return updated;
        }
        // Add new location at the start
        return [mapped, ...prev];
      });
      return true;
    } catch (e) {
      console.error('[AppContext] addLocation failed, using local fallback:', e);
      // fallback: local update only — server GPS record was NOT updated
      const localLoc: LocationRecord = {
        ...loc,
        id: loc.id || Date.now(),
        date: new Date().toISOString(),
      };
      setLocationHistory((prev) => [localLoc, ...prev.map((h) =>
        h.userId === localLoc.userId ? { ...h, status: "inactive" } : h
      )]);
      return false;
    }
  }, []);

  const isAdmin = currentUser?.role === "admin";
  const isVendor = currentUser?.role === "vendor";

  const TODAY = getTodayDateString();

  const todaySalesAll = sales.filter((s) => getDateOnly(s.date) === TODAY).reduce((sum, s) => sum + s.total, 0);
  const todayExpensesAll = expenses.filter((e) => getDateOnly(e.date) === TODAY).reduce((sum, e) => sum + e.amount, 0);
  const todayTransactionsAll = sales.filter((s) => getDateOnly(s.date) === TODAY);
  
  const todaySalesByUser = isVendor && currentUser 
    ? sales.filter((s) => getDateOnly(s.date) === TODAY && Number(s.userId) === Number(currentUser.id)).reduce((sum, s) => sum + s.total, 0)
    : todaySalesAll;
  const todayExpensesByUser = isVendor && currentUser
    ? expenses.filter((e) => {
        if (getDateOnly(e.date) !== TODAY) return false;
        if ((e as any).userId && Number((e as any).userId) === Number(currentUser.id)) return true;
        if (currentUser.name && e.description.includes(currentUser.name)) return true;
        return false;
      }).reduce((sum, e) => sum + e.amount, 0)
    : todayExpensesAll;
  const todayTransactionsByUser = isVendor && currentUser
    ? sales.filter((s) => getDateOnly(s.date) === TODAY && Number(s.userId) === Number(currentUser.id))
    : todayTransactionsAll;
  
  const todaySales = isVendor ? todaySalesByUser : todaySalesAll;
  const todayExpenses = isVendor ? todayExpensesByUser : todayExpensesAll;
  const todayTransactions = isVendor ? todayTransactionsByUser : todayTransactionsAll;
  // Low stock: admin sees warehouse low-stock, vendors see none (dispatch-only view).
  const lowStockItems = isVendor ? [] : inventory.filter((i) => i.isActive !== false && isLowStockItem(i));
  // Prefer the current user's active location.
  // For vendors, only show their own location (no fallback)
  // For admin, show their own if available, otherwise show any active location (for banner display)
  const activeLocation = currentUser
    ? (isVendor
        ? locationHistory.find((l) => l.recordType !== "sale" && Number((l as any).userId) === Number(currentUser.id) && l.status === "active")
        : locationHistory.find((l) => l.recordType !== "sale" && Number((l as any).userId) === Number(currentUser.id) && l.status === "active")
          || locationHistory.find((l) => l.recordType !== "sale" && l.status === "active"))
    : undefined;

  return (
    <AppContext.Provider
      value={{
        currentUser, login, logout, updateUserProfile, isAdmin, isVendor,
        dataReady,
        inventory, setInventory,
        addInventory, updateInventory, deleteInventory, toggleInventoryActive,
        sales, addSales, deleteSales,
        expenses, addExpense, deleteExpense,
        locationHistory, addLocation,
        carts,
        todaySales, todayExpenses, todayTransactions, lowStockItems, activeLocation,
        notifications, addNotification, markAllNotificationsRead, markNotificationRead, clearAllNotifications, dismissNotification,
        notificationPreferences, updateNotificationPreferences,
        passwordResetRequests, refreshPasswordResetRequests,
        maintenanceCartIds, toggleCartMaintenance, isCartInMaintenance,
        expenseCategories, updateExpenseCategories,
        promoSettings, updatePromoSettings,
        productionBatches, loadingProductionBatches, refreshProductionBatches,
        createProductionBatch, updateProductionBatch, deleteProductionBatch,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
