import React, { useMemo, useState, useEffect } from "react";
import { Plus, Search, Filter, ShoppingCart, X, Trash2, TrendingUp, Clock, Edit2, Check, Eye, Receipt, MapPin, ChevronDown, ChevronRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Input } from "../components/ui/input";
import { isSellableMenuProduct, normalizeCategoryKey, normalizeProductKey } from "../utils/products";

export type AddOnItem = {
  id: number;
  name: string;
  price: number;
  inventoryId?: number | null;
};

const DEFAULT_ADDONS: AddOnItem[] = [
  { id: 1, name: "Toasted Garlic", price: 5 },
  { id: 2, name: "Chili Sauce", price: 5 },
  { id: 3, name: "Extra Soy Sauce", price: 3 },
];

type CartItem = {
  productId: number;
  inventoryId?: number | null;
  name: string;
  category?: string | null;
  qty: number;
  unitPrice: number;
  addOns: string[];
  addOnPrice: number;
  total: number;
  bundleApplied: boolean;
  bundleSummary?: string;
};

type ProductOption = {
  id: number;
  name: string;
  price: number;
  inventoryId?: number | null;
  category?: string | null;
  selectionKey: string;
  stock?: number;
};

type VendorDispatchItem = {
  id: number;
  inventoryId?: number | null;
  itemName: string;
  itemCategory?: string | null;
  unitPrice?: number | null;
  quantityOut?: number | null;
  quantitySold?: number | null;
};

const MAX_CART_ITEMS = 50;
const MAX_QTY_PER_ITEM = 200;

const BUNDLE_QTY = 3;
const BUNDLE_PRICE = 20;

const getToday = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};
const dateOnly = (value?: string) => (value || "").split("T")[0];
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const buildSelectionKey = (inventoryId?: number | null, fallbackName?: string, fallbackId?: number | string) => {
  const normalizedInvId = Number.isFinite(Number(inventoryId)) ? Number(inventoryId) : null;
  if (normalizedInvId !== null) return `inv:${normalizedInvId}`;
  const nameKey = normalizeProductKey(fallbackName);
  const fallbackKey = String(fallbackId ?? "0");
  return `name:${nameKey}:${fallbackKey}`;
};

const calculateItemTotals = (qty: number, unitPrice: number, addOnPrice: number) => {
  const safeQty = clamp(Number(qty) || 1, 1, MAX_QTY_PER_ITEM);
  const safeUnitPrice = Math.max(0, Number(unitPrice) || 0);
  const bundles = Math.floor(safeQty / BUNDLE_QTY);
  const remainder = safeQty % BUNDLE_QTY;
  const baseTotal = bundles * BUNDLE_PRICE + remainder * safeUnitPrice;
  return {
    qty: safeQty,
    unitPrice: safeUnitPrice,
    bundles,
    remainder,
    total: baseTotal + addOnPrice,
    bundleApplied: bundles > 0,
    bundleSummary: bundles > 0 ? `${bundles}x ${BUNDLE_QTY} for ₱${BUNDLE_PRICE}` : undefined,
  };
};

export function Sales() {
  const { sales: transactions, addSales, deleteSales, todaySales, isAdmin, isVendor, currentUser, inventory, carts, addLocation, activeLocation, updateInventory } = useApp();
  const TODAY = getToday();
  const [showForm, setShowForm] = useState(false);
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  const [showOnlyRecent, setShowOnlyRecent] = useState(true);
  const [showRecentTrendsOnly, setShowRecentTrendsOnly] = useState(true);
  const RECENT_TXN_LIMIT = 15;
  const RECENT_TREND_LIMIT = 7;
  const [isDark, setIsDark] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gpsInProgress, setGpsInProgress] = useState(false);
  const [activeCartId, setActiveCartId] = useState<number | null>(null);
  const [activeCartName, setActiveCartName] = useState<string | null>(null);
  const [vendorDispatchItems, setVendorDispatchItems] = useState<VendorDispatchItem[]>([]);

  // Add-ons state with local storage persistence and inventory synchronization
  const [addOnList, setAddOnList] = useState<AddOnItem[]>(() => {
    try {
      const saved = localStorage.getItem("bcd_sales_addons");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return DEFAULT_ADDONS;
  });

  useEffect(() => {
    if (!inventory || inventory.length === 0) return;
    setAddOnList((prev) => {
      const updated = prev.map((addon) => {
        const matching = inventory.find((inv) =>
          inv.name.trim().toLowerCase() === addon.name.trim().toLowerCase() ||
          (addon.inventoryId && inv.id === addon.inventoryId)
        );
        if (matching) {
          return {
            ...addon,
            name: matching.name,
            price: Number(matching.price ?? addon.price),
            inventoryId: matching.id,
          };
        }
        return addon;
      });
      return updated;
    });
  }, [inventory]);

  const [showEditAddOnsModal, setShowEditAddOnsModal] = useState(false);
  const [editingAddOns, setEditingAddOns] = useState<AddOnItem[]>([]);
  const [isSavingAddOns, setIsSavingAddOns] = useState(false);

  const openEditAddOnsModal = () => {
    setEditingAddOns(JSON.parse(JSON.stringify(addOnList)));
    setShowEditAddOnsModal(true);
  };

  const handleAddCustomAddOn = () => {
    setEditingAddOns((prev) => [
      ...prev,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: "",
        price: 5,
        inventoryId: null,
      },
    ]);
  };

  const handleAddFromInventory = (invItem: any) => {
    setEditingAddOns((prev) => [
      ...prev,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        name: invItem.name,
        price: Number(invItem.price) || 5,
        inventoryId: invItem.id,
      },
    ]);
  };

  const handleDeleteEditingAddOn = (index: number) => {
    setEditingAddOns((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSaveAddOns = async () => {
    setIsSavingAddOns(true);
    try {
      const sanitized = editingAddOns
        .map((item) => ({
          ...item,
          name: item.name.trim(),
          price: Math.max(0, Number(item.price) || 0),
        }))
        .filter((item) => item.name.length > 0);

      for (const item of sanitized) {
        if (item.inventoryId && updateInventory) {
          try {
            await updateInventory(item.inventoryId, {
              name: item.name,
              price: item.price,
            });
          } catch (e) {
            console.warn("Could not sync addon to inventory:", item.name, e);
          }
        }
      }
      setAddOnList(sanitized);
      localStorage.setItem("bcd_sales_addons", JSON.stringify(sanitized));
      // Deselect any add-ons that were removed
      setSelectedAddOns((prev) => prev.filter((id) => sanitized.some((s) => s.id === id)));
      setShowEditAddOnsModal(false);
      setSaleSuccessToast({ message: "Add-ons & sauces updated successfully!" });
      setTimeout(() => setSaleSuccessToast(null), 3000);
    } finally {
      setIsSavingAddOns(false);
    }
  };

  // Helper to ensure ONLY siomai products appear in the main transaction selection grid
  const isSiomaiOnly = (category?: string | null, name?: string) => {
    const cat = normalizeCategoryKey(category);
    const n = normalizeProductKey(name);
    // Exclude sauces, add-ons, and consumables from main selection grid
    if (cat === 'add-ons' || cat === 'addons' || cat === 'sauce' || cat === 'supplies') return false;
    return cat === 'siomai' || n.includes('siomai');
  };

  const inventoryProducts = useMemo<ProductOption[]>(() => {
    const items: ProductOption[] = (inventory || [])
      .filter((i) => i.name && isSiomaiOnly(i.category, i.name))
      .map((i) => ({
        id: Number(i.id),
        name: i.name,
        price: Number(i.price || 0),
        inventoryId: Number(i.id),
        category: i.category || null,
        stock: Number(i.currentStock ?? 0),
        selectionKey: buildSelectionKey(Number(i.id), i.name, i.id),
      }))
      .filter((item) => Number.isFinite(item.id));

    const dispatchOptions: ProductOption[] = vendorDispatchItems
      .filter((item) => item.itemName && isSiomaiOnly(item.itemCategory, item.itemName))
      .map((item, idx) => {
        const invId = Number.isFinite(Number(item.inventoryId)) ? Number(item.inventoryId) : null;
        const matchingInv = (inventory || []).find((inv) => inv.id === invId || inv.name.toLowerCase() === item.itemName.toLowerCase());
        const hasDispatchStock = typeof item.quantityOut === "number";
        const remainingStock = hasDispatchStock ? Math.max(0, Number(item.quantityOut || 0) - Number(item.quantitySold || 0)) : null;
        return {
          id: invId ?? -Math.abs(Number(item.id || idx + 1)),
          name: item.itemName,
          price: Number(item.unitPrice || 0),
          inventoryId: invId,
          category: item.itemCategory || null,
          stock: remainingStock !== null ? remainingStock : (matchingInv ? Number(matchingInv.currentStock ?? 0) : 999),
          selectionKey: buildSelectionKey(invId, item.itemName, item.id || idx + 1),
        };
      });

    if (isVendor) {
      return dispatchOptions;
    }

    return items;
  }, [inventory, isVendor, vendorDispatchItems]);

  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(0);
  const [qty, setQty] = useState(1);
  const [selectedAddOns, setSelectedAddOns] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const [stockWarning, setStockWarning] = useState<string | null>(null);
  const [cashReceived, setCashReceived] = useState<string>("");
  const [saleSuccessToast, setSaleSuccessToast] = useState<{ message: string; change?: number } | null>(null);
  const [dispatchNotes, setDispatchNotes] = useState<string | null>(null);
  const [filterDate, setFilterDate] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [selectedCartFilter, setSelectedCartFilter] = useState<string>("all");
  const [selectedTxnIds, setSelectedTxnIds] = useState<Set<number>>(new Set());
  const [selectedReceiptGroup, setSelectedReceiptGroup] = useState<any[] | null>(null);
  const [mobileView, setMobileView] = useState<"cards" | "table">(() => {
    if (typeof window === "undefined") return "cards";
    return (localStorage.getItem("bcd_mobile_view") as "cards" | "table") || "cards";
  });
  const [expandedGroupKeys, setExpandedGroupKeys] = useState<Set<string>>(new Set());

  const toggleGroupExpand = (groupKey: string) => {
    setExpandedGroupKeys((prev) => {
      const next = new Set(prev);
      if (next.has(groupKey)) {
        next.delete(groupKey);
      } else {
        next.add(groupKey);
      }
      return next;
    });
  };

  const getReceiptNumber = (group: any[]): string => {
    if (!group || group.length === 0) return "OR-00000000-0000";
    if (group[0].transactionId && group[0].transactionId.startsWith("OR-")) {
      return group[0].transactionId;
    }
    const d = (dateOnly(group[0].date || "") || TODAY).replace(/-/g, "");
    return `OR-${d}-${String(group[0].id).padStart(4, "0")}`;
  };

  useEffect(() => {
    localStorage.setItem("bcd_mobile_view", mobileView);
  }, [mobileView]);

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(darkMode);
    const handleDarkModeChange = (e: any) => {
      setIsDark(e.detail.isDark);
    };
    window.addEventListener('darkModeChange', handleDarkModeChange);
    return () => window.removeEventListener('darkModeChange', handleDarkModeChange);
  }, []);

  useEffect(() => {
    if (!isVendor) return;
    // Re-fetch vendor dispatch items when `carts` changes (AppContext updates carts on socket events)
    fetch(`${import.meta.env.VITE_API_BASE || "http://localhost:4000"}/api/dispatches/today`, { credentials: "include" })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        setActiveCartId(data?.cartId ?? null);
        setActiveCartName(data?.cartName ?? null);
        setDispatchStatus(data?.status ?? null);
        setDispatchNotes(data?.notes ?? null);
        const dispatchItems: VendorDispatchItem[] = Array.isArray(data?.items)
          ? data.items
              .map((item: any, idx: number) => ({
                id: Number(item?.id || idx + 1),
                inventoryId: Number.isFinite(Number(item?.inventoryId)) ? Number(item.inventoryId) : null,
                itemName: String(item?.itemName || '').trim(),
                itemCategory: typeof item?.itemCategory === "string" ? item.itemCategory : null,
                unitPrice: Number(item?.unitPrice || 0),
                quantityOut: Number(item?.quantityOut || 0),
                quantitySold: Number(item?.quantitySold || 0),
              }))
              .filter((item) => item.itemName)
          : [];
        setVendorDispatchItems(dispatchItems);
      })
      .catch(() => {
        setActiveCartId(null);
        setActiveCartName(null);
        setDispatchStatus(null);
        setDispatchNotes(null);
        setVendorDispatchItems([]);
      });
  }, [isVendor, carts, transactions]);

  const dispatchMeta = useMemo(() => {
    if (!dispatchNotes) return { area: null, markup: null };
    const areaMatch = dispatchNotes.match(/\[Area:\s*([^\]]+)\]/i);
    const markupMatch = dispatchNotes.match(/\[Markup:\s*([^\]]+)\]/i);
    return {
      area: areaMatch ? areaMatch[1].trim() : null,
      markup: markupMatch ? markupMatch[1].trim() : null,
    };
  }, [dispatchNotes]);

  useEffect(() => {
    if (inventoryProducts.length === 0) {
      setSelectedProductIndex(0);
      return;
    }
    if (selectedProductIndex < 0 || selectedProductIndex >= inventoryProducts.length) {
      setSelectedProductIndex(0);
    }
  }, [inventoryProducts.length, selectedProductIndex]);

  const canVendorRecordSales = !isVendor || !!activeCartId;

  const selectProductByIndex = (index: number) => {
    if (!Number.isFinite(index) || inventoryProducts.length === 0) {
      setSelectedProductIndex(0);
      return;
    }
    const safeIndex = Math.min(inventoryProducts.length - 1, Math.max(0, index));
    setSelectedProductIndex(safeIndex);
  };

  const updateCartItem = (index: number, updates: Partial<Pick<CartItem, "qty" | "unitPrice">>) => {
    const targetItem = cart[index];
    if (targetItem && typeof updates.qty === "number") {
      const matchingProduct = inventoryProducts.find(
        (p) => p.id === targetItem.productId || (targetItem.inventoryId && p.inventoryId === targetItem.inventoryId)
      );
      if (matchingProduct && typeof matchingProduct.stock === "number") {
        const otherCartQty = cart
          .filter((c, i) => i !== index && (c.productId === targetItem.productId || (targetItem.inventoryId && c.inventoryId === targetItem.inventoryId)))
          .reduce((s, c) => s + c.qty, 0);
        const availableStock = Math.max(0, matchingProduct.stock - otherCartQty);
        if (updates.qty > availableStock) {
          setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
          return;
        } else {
          setStockWarning(null);
        }
      }
    }
    setCart((prev) => prev.map((item, idx) => {
      if (idx !== index) return item;
      const nextQty = updates.qty ?? item.qty;
      const nextUnitPrice = isAdmin ? (updates.unitPrice ?? item.unitPrice) : item.unitPrice;
      const next = calculateItemTotals(
        nextQty,
        nextUnitPrice,
        item.addOnPrice
      );
      return {
        ...item,
        qty: next.qty,
        unitPrice: next.unitPrice,
        total: next.total,
        bundleApplied: next.bundleApplied,
        bundleSummary: next.bundleSummary,
      };
    }));
  };

  // Vendors see their own full transaction list for sync with admin records.
  // Filter out consumable/expense items — these belong in Expenses, not Sales.
  const CONSUMABLE_KEYWORDS = ['lpg', 'cooking oil', 'engine oil', 'fuel', 'gas tank', 'toothpick', 'charcoal', 'tissue', 'petroleum'];
  const isConsumableProduct = (t: { product: string; productCategory?: string | null }) => {
    if (t.productCategory && ['fuel', 'lpg', 'consumables', 'supplies'].includes(t.productCategory.toLowerCase())) return true;
    const lower = t.product.toLowerCase();
    return CONSUMABLE_KEYWORDS.some((kw) => lower.includes(kw));
  };
  const visibleTransactions = (isVendor
    ? transactions.filter((t) => t.userId === currentUser?.id)
    : transactions
  ).filter((t) => !isConsumableProduct(t));

  const addToCart = () => {
    if (isVendor && !activeCartId) {
      window.alert("You need an active dispatched cart before you can record sales.");
      return;
    }
    if (cart.length >= MAX_CART_ITEMS) {
      alert(`Cart limit reached (${MAX_CART_ITEMS} items). Record the sale before adding more.`);
      return;
    }
    if (inventoryProducts.length === 0) {
      window.alert("No products available right now. Please refresh and try again.");
      return;
    }
    const product = inventoryProducts[selectedProductIndex];
    if (!product) {
      window.alert("Select a valid product first.");
      return;
    }
    const inCartQty = cart
      .filter((c) => c.productId === product.id || (product.inventoryId && c.inventoryId === product.inventoryId))
      .reduce((sum, c) => sum + c.qty, 0);
    const availableStock = typeof product.stock === "number" ? Math.max(0, product.stock - inCartQty) : MAX_QTY_PER_ITEM;

    if (typeof product.stock === "number" && (qty > availableStock || inCartQty + qty > product.stock)) {
      setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
      return;
    }
    setStockWarning(null);
    const chosenAddOns = addOnList.filter((a) => selectedAddOns.includes(a.id));
    const addOnPrice = chosenAddOns.reduce((s, a) => s + a.price, 0);
    const computed = calculateItemTotals(qty, product.price, addOnPrice);
    const inventoryId = Number.isFinite(Number(product.inventoryId)) ? Number(product.inventoryId) : null;

    setCart([...cart, {
      productId: product.id,
      inventoryId,
      name: product.name,
      category: product.category ?? null,
      qty: computed.qty,
      unitPrice: computed.unitPrice,
      addOns: chosenAddOns.map((a) => a.name),
      addOnPrice,
      total: computed.total,
      bundleApplied: computed.bundleApplied,
      bundleSummary: computed.bundleSummary,
    }]);
    setQty(1);
    setSelectedAddOns([]);
  };

  const cartTotal = cart.reduce((s, i) => s + i.total, 0);

  const refreshGpsBeforeSale = async (): Promise<boolean> => {
    if (!isVendor) return true;
    if (!currentUser?.id) {
      window.alert("Please sign in again before recording a sale.");
      return false;
    }
    if (!navigator.geolocation) {
      window.alert("GPS is not available in this browser. Please use a GPS-enabled device before recording sales.");
      return false;
    }

    setGpsInProgress(true);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 10000,
          enableHighAccuracy: true,
          maximumAge: 60000,
        });
      });
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const saved = await addLocation({
        userId: currentUser.id,
        date: TODAY,
        lat,
        lng,
        location: "Live GPS",
        coordinates: `${lat},${lng}`,
        sales: activeLocation?.sales,
        status: "active",
      } as any);
      if (!saved) {
        window.alert("Could not save GPS location. Check your connection and try again.");
        return false;
      }
      return true;
    } catch (e) {
      window.alert("Please allow GPS access so this sale can be assigned to the correct area.");
      return false;
    } finally {
      setGpsInProgress(false);
    }
  };

  const submitTransaction = async () => {
    if (isSubmitting) return;
    if (cart.length === 0) return;
    if (isVendor && !activeCartId) {
      window.alert("No active dispatched cart found. Ask admin to dispatch your cart first.");
      return;
    }
    if (cart.length > MAX_CART_ITEMS) {
      alert(`Too many line items (${cart.length}). Please split into smaller sales.`);
      return;
    }
    setIsSubmitting(true);
    try {
      const hasGps = await refreshGpsBeforeSale();
      if (!hasGps) return;

      // Generate continuous sequential receipt ID: OR-YYYYMMDD-XXXX
      const dateKey = TODAY.replace(/-/g, "");
      const existingTodayTxns = (transactions || []).filter((t) => dateOnly(t.date) === TODAY);
      const nextSeq = String(existingTodayTxns.length + 1).padStart(4, "0");
      const generatedReceiptId = `OR-${dateKey}-${nextSeq}`;

      const newTxns = cart.map((item, idx) => ({
        id: transactions.length + idx + 1,
        transactionId: generatedReceiptId,
        date: TODAY,
        product: item.name,
        quantity: item.qty,
        inventoryId: item.inventoryId ?? null,
        unitPrice: item.unitPrice,
        total: item.total,
        paymentType: "cash",
        cartId: activeCartId,
        productCategory: item.category ?? null,
      }));
      const numCash = Number(cashReceived) || 0;
      const changeDue = numCash >= cartTotal ? numCash - cartTotal : 0;
      const totalRecorded = cartTotal;
      const result = await addSales(newTxns);
      if (result.failed === 0) {
        setCart([]);
        setCashReceived("");
        setShowForm(false);
        setSaleSuccessToast({
          message: `Sale recorded successfully! Total: ₱${totalRecorded}`,
          change: numCash >= totalRecorded && numCash > 0 ? changeDue : undefined,
        });
        return;
      }

      const message = result.errors[0] || "Failed to record sale";
      const displayMessage = message.toLowerCase().includes("gps")
        ? "Please refresh or allow GPS access so this sale can be assigned to the correct area."
        : message;
      if (result.success > 0) {
        setCart([]);
        setCashReceived("");
        setShowForm(false);
        setSaleSuccessToast({
          message: `Recorded ${result.success} sale line(s).`,
        });
        return;
      }

      window.alert(displayMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = visibleTransactions.filter((t) => {
    const matchSearch = t.product.toLowerCase().includes(search.toLowerCase());
    const normalizedDate = dateOnly(t.date);
    const matchFrom = !filterDate || normalizedDate >= filterDate;
    const matchTo = !filterDateTo || normalizedDate <= filterDateTo;
    const matchCart = selectedCartFilter === "all" || String(t.cartId ?? "") === selectedCartFilter;
    return matchSearch && matchFrom && matchTo && matchCart;
  });

  // Group line items that share the same transactionId into a single transaction.
  // Old rows without a transactionId each become their own solo group.
  const transactionGroups = (() => {
    const groups = new Map<string, typeof filtered>();
    for (const t of filtered) {
      const key = t.transactionId || `solo-${t.id}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(t);
    }
    return [...groups.values()];
  })();

  const handleDeleteGroup = (group: typeof filtered) => {
    if (!isAdmin) return;
    const label = group.length > 1 ? `this transaction (${group.length} items)` : 'this transaction';
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    group.forEach((t) => deleteSales(t.id));
    setSelectedTxnIds((prev) => {
      const next = new Set(prev);
      group.forEach((t) => next.delete(t.id));
      return next;
    });
  };

  const todayCashSales = visibleTransactions
    .filter((t) => dateOnly(t.date) === TODAY)
    .reduce((s, t) => s + t.total, 0);
  const todayTxnCount = visibleTransactions.filter((t) => dateOnly(t.date) === TODAY).length;

  const dailySalesHistory = Object.entries(
    transactions.reduce((acc: Record<string, { transactions: number; quantity: number; gross: number }>, txn) => {
      const day = dateOnly(txn.date);
      if (!day) return acc;
      if (!acc[day]) {
        acc[day] = { transactions: 0, quantity: 0, gross: 0 };
      }
      acc[day].transactions += 1;
      acc[day].quantity += txn.quantity;
      acc[day].gross += txn.total;
      return acc;
    }, {})
  )
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([date, summary]) => ({
      date,
      transactions: summary.transactions,
      quantity: summary.quantity,
      gross: summary.gross,
      averageSale: summary.transactions > 0 ? summary.gross / summary.transactions : 0,
    }));

  const toggleAddOn = (id: number) => {
    setSelectedAddOns((prev) => prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]);
  };

  const handleDeleteTransaction = (id: number) => {
    if (!isAdmin) return;
    const confirmed = window.confirm("Delete this transaction? This cannot be undone.");
    if (!confirmed) return;
    deleteSales(id);
    setSelectedTxnIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const toggleTxnSelection = (id: number) => {
    setSelectedTxnIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const clearSelection = () => setSelectedTxnIds(new Set());

  const handleBulkDelete = () => {
    if (!isAdmin || selectedTxnIds.size === 0) return;
    const confirmed = window.confirm(`Delete ${selectedTxnIds.size} transactions? This cannot be undone.`);
    if (!confirmed) return;
    const ids = Array.from(selectedTxnIds);
    ids.forEach((id) => deleteSales(id));
    clearSelection();
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Sales</h2>
          <p className="text-sm text-gray-400 dark:text-gray-500">Record and track daily transactions</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          disabled={!canVendorRecordSales}
          className="flex w-full sm:w-auto items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Transaction
        </button>
      </div>

      {/* Sale Success Notification */}
      {saleSuccessToast && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm font-semibold flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-1">
          <div>
            <p>{saleSuccessToast.message}</p>
            {typeof saleSuccessToast.change === "number" && (
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5 font-bold">
                Change: ₱{saleSuccessToast.change}
              </p>
            )}
          </div>
          <button onClick={() => setSaleSuccessToast(null)} className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 ml-2" aria-label="Close"><X className="w-4 h-4" /></button>
        </div>
      )}

      {isVendor && !activeCartId && (
        <div className="bg-gray-50 dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-gray-600 dark:text-gray-400">
          Sales locked until cart is dispatched by admin.
        </div>
      )}

      {isVendor && activeCartId && (dispatchMeta.area || dispatchMeta.markup) && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
            <div>
              <p className="font-bold text-gray-900 dark:text-white">
                Appointed Route: {dispatchMeta.area || "Standard Commissary Route"}
              </p>
              <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                Cart {activeCartName || `#${activeCartId}`} • {dispatchMeta.markup ? `Location Mark-Up (${dispatchMeta.markup}) included in menu prices` : "Standard Pricing"}
              </p>
            </div>
          </div>
          {dispatchMeta.markup && (
            <span className="self-start sm:self-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-200 text-amber-900 dark:bg-amber-900 dark:text-amber-100 border border-amber-300 dark:border-amber-700">
              {dispatchMeta.markup} Active
            </span>
          )}
        </div>
      )}

      {isVendor && (dispatchStatus === 'returned' || dispatchStatus === 'reconciled') && (
        <div className="rounded-xl border border-gray-200/80 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/50 p-3.5 text-xs text-gray-600 dark:text-gray-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="font-semibold text-gray-800 dark:text-gray-200">Shift Completed</p>
            <p className="mt-0.5 text-gray-500 dark:text-gray-400">
              Cart marked as returned. Today's shift transactions are finalized.
            </p>
          </div>
          <span className="self-start sm:self-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-gray-200/70 text-gray-700 dark:bg-slate-800 dark:text-gray-300">
            Shift Ended
          </span>
        </div>
      )}

      {/* Visual Low-Stock Warning Banner */}
      {(() => {
        const lowItems = inventoryProducts.filter((p) => typeof p.stock === "number" && p.stock <= 10 && p.stock >= 0);
        if (lowItems.length === 0) return null;
        return (
          <div className="p-3.5 rounded-xl border border-gray-200/80 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-900/50 text-xs text-gray-600 dark:text-gray-400 flex items-center justify-between">
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-200">Low Stock Notice</p>
              <p className="mt-0.5 text-gray-500 dark:text-gray-400">
                {lowItems.map((i) => `${i.name} (${i.stock} remaining)`).join(" • ")}
              </p>
            </div>
          </div>
        );
      })()}

      {/* Stats */}
      {(() => {
        const todaySiomaiTxns = visibleTransactions.filter((t) => dateOnly(t.date) === TODAY && (t.productCategory === 'siomai' || t.product.toLowerCase().includes('siomai')));
        const todaySiomaiUnits = todaySiomaiTxns.reduce((s, t) => s + t.quantity, 0);
        const todaySiomaiRevenue = todaySiomaiTxns.reduce((s, t) => s + t.total, 0);

        const todayOtherTxns = visibleTransactions.filter((t) => dateOnly(t.date) === TODAY && t.productCategory !== 'siomai' && !t.product.toLowerCase().includes('siomai'));
        const todayOtherUnits = todayOtherTxns.reduce((s, t) => s + t.quantity, 0);
        const todayOtherRevenue = todayOtherTxns.reduce((s, t) => s + t.total, 0);
        return (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: "Today's Revenue", value: `₱${todaySales.toLocaleString()}`, lightBg: "bg-orange-50", darkBg: isDark ? "bg-slate-800" : "", color: isDark ? "text-orange-400" : "text-orange-600" },
                { label: "Transactions Today", value: todayTxnCount, lightBg: "bg-blue-50", darkBg: isDark ? "bg-slate-800" : "", color: isDark ? "text-blue-400" : "text-blue-600" },
                { label: "Cash Sales", value: `₱${todayCashSales.toLocaleString()}`, lightBg: "bg-green-50", darkBg: isDark ? "bg-slate-800" : "", color: isDark ? "text-green-400" : "text-green-600" },
              ].map((s) => (
                <div key={s.label} className={`${isDark ? s.darkBg : s.lightBg} rounded-2xl p-4 border ${isDark ? 'border-slate-700' : 'border-gray-100'}`}>
                  <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-0.5`}>{s.label}</p>
                </div>
              ))}
            </div>
            {/* Sales Breakdown: Dimsum Food vs Drinks & Add-ons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Siomai Sales Strip */}
              <div className={`rounded-xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 ${isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-orange-50/70 border-orange-200'}`}>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>Siomai Dimsum</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{todaySiomaiUnits} pcs</span>
                  <span className={`text-sm font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{todaySiomaiRevenue.toLocaleString()}</span>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>({todaySiomaiTxns.length} txns)</span>
                </div>
              </div>

              {/* Drinks & Add-ons Strip */}
              <div className={`rounded-xl px-4 py-2.5 border flex flex-wrap items-center justify-between gap-2 ${isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-blue-50/70 border-blue-200'}`}>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold uppercase tracking-wide ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>Add-ons & Drinks</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{todayOtherUnits} pcs/servings</span>
                  <span className={`text-sm font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>₱{todayOtherRevenue.toLocaleString()}</span>
                  <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>({todayOtherTxns.length} txns)</span>
                </div>
              </div>
            </div>
          </>
        );
      })()}

      {/* Admin Sales DTR-like History */}
      {isAdmin && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">Sales History Reference (Daily Trend)</h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {showRecentTrendsOnly ? `Showing past ${Math.min(RECENT_TREND_LIMIT, dailySalesHistory.length)} days` : `Showing all ${dailySalesHistory.length} days`}
              </p>
            </div>
            {dailySalesHistory.length > RECENT_TREND_LIMIT && (
              <button
                type="button"
                onClick={() => setShowRecentTrendsOnly(!showRecentTrendsOnly)}
                className="self-start sm:self-center px-2.5 py-1 text-xs font-medium rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-600 dark:text-gray-300 transition-colors"
              >
                {showRecentTrendsOnly ? `Show All (${dailySalesHistory.length} Days)` : `Show Recent (${RECENT_TREND_LIMIT} Days)`}
              </button>
            )}
          </div>
          {dailySalesHistory.length === 0 && (
            <div className="md:hidden px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
              No sales trend data yet.
            </div>
          )}
          {dailySalesHistory.length > 0 && (
            <div className={mobileView === "cards" ? "md:hidden p-4 space-y-3" : "hidden"}>
              {(showRecentTrendsOnly ? dailySalesHistory.slice(0, RECENT_TREND_LIMIT) : dailySalesHistory).map((day) => (
                <div key={day.date} className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">{day.date}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{day.transactions} transactions</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{day.gross.toLocaleString()}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Avg ₱{Math.round(day.averageSale).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                      <p className="text-[11px]">Items Sold</p>
                      <p className="text-sm text-gray-800 dark:text-white">{day.quantity}</p>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                      <p className="text-[11px]">Gross Sales</p>
                      <p className="text-sm text-gray-800 dark:text-white">₱{day.gross.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className={`${mobileView === "table" ? "block" : "hidden"} md:block overflow-x-auto`}>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950">
                  {[
                    "Date",
                    "Transactions",
                    "Items Sold",
                    "Gross Sales",
                    "Avg Sale",
                  ].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {dailySalesHistory.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
                      No sales trend data yet.
                    </td>
                  </tr>
                ) : (
                  (showRecentTrendsOnly ? dailySalesHistory.slice(0, RECENT_TREND_LIMIT) : dailySalesHistory).map((day) => (
                    <tr key={day.date} className="hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{day.date}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{day.transactions}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{day.quantity}</td>
                      <td className={`px-4 py-3 text-sm font-semibold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{day.gross.toLocaleString()}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">₱{Math.round(day.averageSale).toLocaleString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Filters - Date filters only for Admin */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-gray-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg border border-gray-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setMobileView("cards")}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    mobileView === "cards" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white" : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  Cards
                </button>
                <button
                  type="button"
                  onClick={() => setMobileView("table")}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    mobileView === "table" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white" : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  Table
                </button>
              </div>
            )}
            <Filter className="w-4 h-4 text-gray-400 dark:text-gray-500 flex-shrink-0" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <span className="text-gray-400 dark:text-gray-500 text-sm">to</span>
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            {isAdmin && carts && carts.length > 0 && (
              <select
                value={selectedCartFilter}
                onChange={(e) => setSelectedCartFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 text-gray-700 dark:text-gray-300 font-medium"
                title="Filter transactions by individual cart unit"
              >
                <option value="all">All Carts ({carts.length})</option>
                {carts.map((cart: any) => (
                  <option key={cart.id} value={String(cart.id)}>
                    {cart.name || `Cart #${cart.id}`}
                  </option>
                ))}
              </select>
            )}
            {(filterDate || filterDateTo || search || selectedCartFilter !== "all") && (
              <button
                onClick={() => { setFilterDate(""); setFilterDateTo(""); setSearch(""); setSelectedCartFilter("all"); }}
                className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-200 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-orange-400" />
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                {isVendor ? "My Transactions" : "Transaction Records"}
              </h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                {showOnlyRecent
                  ? `Showing most recent ${Math.min(RECENT_TXN_LIMIT, transactionGroups.length)} of ${transactionGroups.length} transactions`
                  : `Showing all ${transactionGroups.length} transactions`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {transactionGroups.length > RECENT_TXN_LIMIT && (
              <button
                type="button"
                onClick={() => setShowOnlyRecent(!showOnlyRecent)}
                className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300 transition-colors"
              >
                {showOnlyRecent ? `Show All (${transactionGroups.length})` : `Show Recent (${RECENT_TXN_LIMIT})`}
              </button>
            )}
            {isAdmin && selectedTxnIds.size > 0 && (
              <button
                onClick={handleBulkDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete selected ({selectedTxnIds.size})
              </button>
            )}
          </div>
        </div>
        {filtered.length === 0 && mobileView === "cards" && (
          <div className="md:hidden px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
            No transactions found. Record your first sale!
          </div>
        )}
        {transactionGroups.length > 0 && (
          <div className={mobileView === "cards" ? "md:hidden p-4 space-y-3" : "hidden"}>
            {(showOnlyRecent ? transactionGroups.slice(0, RECENT_TXN_LIMIT) : transactionGroups).map((group) => {
              const groupTotal = group.reduce((s, t) => s + t.total, 0);
              const firstDate = dateOnly(group[0].date);
              const isToday = firstDate === TODAY;
              const groupKey = group[0].transactionId || `solo-${group[0].id}`;
              const isExpanded = expandedGroupKeys.has(groupKey);
              return (
                <div key={groupKey} className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 overflow-hidden">
                  {/* Transaction header */}
                  <div className={`flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-slate-800 ${isDark ? 'bg-slate-800' : 'bg-orange-50'}`}>
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs font-bold text-orange-700 dark:text-orange-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-orange-200 dark:border-orange-800 shadow-xs">
                          {getReceiptNumber(group)}
                        </span>
                        {isToday && <span className={`text-[10px] ${isDark ? 'bg-slate-700 text-orange-400' : 'bg-orange-100 text-orange-600'} px-1.5 py-0.5 rounded-full font-semibold`}>Today</span>}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{firstDate}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleGroupExpand(groupKey)}
                        className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-colors inline-flex items-center gap-1 ${
                          isExpanded
                            ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                            : isDark
                            ? 'bg-slate-800 text-orange-400 border-slate-700 hover:bg-slate-700'
                            : 'bg-white text-orange-700 border-orange-200 hover:bg-orange-50 shadow-2xs'
                        }`}
                        title={isExpanded ? "Hide items" : "Show what this OR bought"}
                      >
                        <span>{group.length} item{group.length !== 1 ? 's' : ''}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptGroup(group)}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-900 text-gray-600 dark:text-gray-300 hover:text-orange-600 border border-gray-200 dark:border-slate-700 shadow-xs transition-colors"
                        title="View Customer Order Details & Receipt"
                      >
                        <Eye className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                      </button>
                    </div>
                  </div>
                  {/* Collapsible Line items */}
                  {isExpanded && (
                    <>
                      <div className="divide-y divide-gray-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                        {group.map((t) => (
                          <div key={t.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-gray-800 dark:text-white truncate">{t.product}</p>
                              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">{t.quantity} pcs × ₱{t.unitPrice} = ₱{t.total}</p>
                            </div>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeleteTransaction(t.id)}
                                className={`flex-shrink-0 p-1.5 rounded-lg border ${isDark ? 'border-slate-700 text-red-400 hover:bg-slate-700' : 'border-red-200 text-red-500 hover:bg-red-50'}`}
                                title="Delete item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      {/* Dropdown total charged footer */}
                      <div className="px-4 py-2.5 bg-orange-50/60 dark:bg-slate-900/90 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="font-semibold text-gray-600 dark:text-gray-400">Total Charged ({group.length} item{group.length !== 1 ? 's' : ''}):</span>
                        <span className="font-bold text-orange-600 dark:text-orange-400 text-sm">₱{groupTotal.toLocaleString()}</span>
                      </div>
                      {/* Footer */}
                      {isAdmin && (
                        <div className={`px-4 py-2 border-t border-gray-100 dark:border-slate-800 ${isDark ? 'bg-slate-900' : 'bg-gray-50'}`}>
                          <button
                            type="button"
                            onClick={() => handleDeleteGroup(group)}
                            className="w-full inline-flex items-center justify-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {group.length > 1 ? `Delete transaction (${group.length} items)` : 'Delete transaction'}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
            <div className={`rounded-2xl border p-4 ${isDark ? 'border-slate-700 bg-slate-800' : 'border-orange-100 bg-orange-50'}`}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Total ({transactionGroups.length} transaction{transactionGroups.length !== 1 ? 's' : ''})
                </span>
                <span className={`text-sm font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                  ₱{filtered.reduce((s, t) => s + t.total, 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
        <div className={`${mobileView === "table" ? "block" : "hidden"} md:block overflow-x-auto`}>
          <table className="w-full min-w-[760px]">
            <thead>
              <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950">
                {isAdmin && (
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={filtered.length > 0 && filtered.every((t) => selectedTxnIds.has(t.id))}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTxnIds(new Set(filtered.map((t) => t.id)));
                        } else {
                          setSelectedTxnIds(new Set());
                        }
                      }}
                    />
                  </th>
                )}
                {["Receipt #", "Date", "Items Purchased", "Total Amount", "Actions"].map((h) => (
                  <th
                    key={h}
                    className={`${h === "Actions" ? "text-center w-36" : "text-left"} px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="px-4 py-10 text-center text-sm text-gray-400 dark:text-gray-500">
                    No transactions found. Record your first sale!
                  </td>
                </tr>
              ) : (
                (showOnlyRecent ? transactionGroups.slice(0, RECENT_TXN_LIMIT) : transactionGroups).map((group) => {
                  const groupTotal = group.reduce((s, t) => s + t.total, 0);
                  const firstDate = dateOnly(group[0].date);
                  const isToday = firstDate === TODAY;
                  const groupKey = group[0].transactionId || `solo-${group[0].id}`;
                  const receiptNo = getReceiptNumber(group);
                  const isExpanded = expandedGroupKeys.has(groupKey);
                  return (
                    <React.Fragment key={groupKey}>
                      {/* Official Receipt Summary Row */}
                      <tr className={`border-b transition-colors ${isExpanded ? (isDark ? 'bg-slate-800/90 border-slate-700' : 'bg-orange-50/90 border-orange-200') : (isDark ? 'hover:bg-slate-900 border-slate-800' : 'hover:bg-orange-50/40 border-gray-100')}`}>
                        {isAdmin && (
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={group.every((t) => selectedTxnIds.has(t.id))}
                              onChange={(e) => {
                                setSelectedTxnIds((prev) => {
                                  const next = new Set(prev);
                                  group.forEach((t) => e.target.checked ? next.add(t.id) : next.delete(t.id));
                                  return next;
                                });
                              }}
                            />
                          </td>
                        )}
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="font-mono text-xs font-bold text-orange-700 dark:text-orange-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded border border-orange-200 dark:border-orange-800 shadow-2xs">
                            {receiptNo}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`text-sm font-semibold ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>{firstDate}</span>
                          {isToday && <span className={`ml-1.5 text-xs ${isDark ? 'bg-slate-700 text-orange-400' : 'bg-orange-100 text-orange-600'} px-1.5 py-0.5 rounded-full font-medium`}>Today</span>}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleGroupExpand(groupKey)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                              isExpanded
                                ? 'bg-orange-600 text-white shadow-xs'
                                : isDark
                                ? 'bg-slate-800 text-gray-300 hover:bg-slate-700 border border-slate-700'
                                : 'bg-orange-50/80 hover:bg-orange-100 text-orange-700 border border-orange-200 shadow-2xs'
                            }`}
                            title={isExpanded ? "Collapse items" : "Click to view what this OR bought and prices"}
                          >
                            <span>{group.length} item{group.length !== 1 ? 's' : ''}</span>
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                          </button>
                        </td>
                        <td className={`px-4 py-3 text-sm font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'} whitespace-nowrap`}>
                          {isExpanded ? (
                            `₱${groupTotal.toLocaleString()}`
                          ) : (
                            <span className="text-xs font-normal text-gray-400 dark:text-gray-500 italic">Expand to view</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 justify-center">
                            <button
                              type="button"
                              onClick={() => setSelectedReceiptGroup(group)}
                              className="h-7 px-2.5 inline-flex items-center gap-1 text-xs font-medium rounded-lg border border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100 dark:border-slate-700 dark:bg-slate-800 dark:text-orange-400 transition-colors"
                              title="Inspect Customer Order & View Receipt"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View</span>
                            </button>
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeleteGroup(group)}
                                className={`h-7 px-2 inline-flex items-center justify-center text-xs font-medium rounded-lg border transition-colors ${isDark ? 'border-slate-600 text-red-400 hover:bg-slate-700' : 'border-red-200 text-red-600 hover:bg-red-50'}`}
                                title="Delete entire transaction"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {/* Collapsible Dropdown Details Row */}
                      {isExpanded && (
                        <tr className={`${isDark ? 'bg-slate-900/60' : 'bg-orange-50/20'} border-b border-gray-100 dark:border-slate-800`}>
                          <td colSpan={isAdmin ? 6 : 5} className="px-4 py-3 sm:px-6">
                            <div className={`rounded-xl border p-4 ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-white border-orange-200/80 shadow-xs'}`}>
                              <div className="flex items-center justify-between pb-2 mb-3 border-b border-gray-100 dark:border-slate-800 text-xs font-bold text-gray-700 dark:text-gray-300">
                                <span className="flex items-center gap-1.5">
                                  <Receipt className="w-4 h-4 text-orange-500" />
                                  <span>Items Purchased in {receiptNo} ({group.length} item{group.length !== 1 ? 's' : ''})</span>
                                </span>
                                <span className="text-orange-600 dark:text-orange-400 font-bold">
                                  Total: ₱{groupTotal.toLocaleString()}
                                </span>
                              </div>
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="text-gray-400 dark:text-gray-500 border-b border-gray-100 dark:border-slate-800 text-[11px] uppercase">
                                    <th className="text-left pb-2 font-semibold">Product</th>
                                    <th className="text-left pb-2 font-semibold">Quantity</th>
                                    <th className="text-left pb-2 font-semibold">Unit Price</th>
                                    <th className="text-right pb-2 font-semibold">Item Total</th>
                                    {isAdmin && <th className="text-center pb-2 font-semibold w-16">Action</th>}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-slate-800/60">
                                  {group.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-900/40">
                                      <td className="py-2 text-gray-900 dark:text-white font-semibold">
                                        <div className="flex items-center gap-2">
                                          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                                          <span>{t.product}</span>
                                          {t.productCategory && t.productCategory !== 'siomai' && (
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                              Add-on / Drink
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                      <td className="py-2 text-gray-600 dark:text-gray-300 font-medium">
                                        {t.quantity} pcs
                                      </td>
                                      <td className="py-2 text-gray-500 dark:text-gray-400">
                                        ₱{t.unitPrice}
                                      </td>
                                      <td className="py-2 text-right font-bold text-gray-900 dark:text-white">
                                        ₱{Number(t.total || 0).toLocaleString()}
                                      </td>
                                      {isAdmin && (
                                        <td className="py-2 text-center">
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteTransaction(t.id)}
                                            className="p-1 text-red-500 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded transition-colors"
                                            title={`Delete line item: ${t.product}`}
                                          >
                                            <Trash2 className="w-3.5 h-3.5" />
                                          </button>
                                        </td>
                                      )}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
            {transactionGroups.length > 0 && (
              <tfoot>
                <tr className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-orange-50 border-orange-100'} border-t`}>
                  <td colSpan={isAdmin ? 4 : 3} className="px-4 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Total ({transactionGroups.length} transactions)
                  </td>
                  <td className={`px-4 py-3 text-sm font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>
                    ₱{filtered.reduce((s, t) => s + t.total, 0).toLocaleString()}
                  </td>
                  {isAdmin && <td />}
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Show / Hide Full History Footer Action */}
        {transactionGroups.length > RECENT_TXN_LIMIT && (
          <div className="p-3 text-center border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setShowOnlyRecent(!showOnlyRecent)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-gray-300 transition-colors"
            >
              {showOnlyRecent
                ? `Showing ${Math.min(RECENT_TXN_LIMIT, transactionGroups.length)} of ${transactionGroups.length} transactions · Click to Show All History`
                : `Showing all ${transactionGroups.length} transactions · Click to Show Recent Only`}
            </button>
          </div>
        )}
      </div>

      {/* Transaction Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 w-full max-w-lg border border-gray-200 dark:border-slate-800 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900 dark:text-white">New Transaction</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 mb-4">
              {isVendor && (
                <div className={`border rounded-xl p-3 text-xs ${isDark ? 'bg-slate-800 border-slate-700 text-blue-400' : 'bg-blue-50 border-blue-100 text-blue-700'}`}>
                  {activeCartId
                    ? `Active Cart: ${activeCartName || `Cart ${activeCartId}`}. GPS and cart assignment are required for every sale.`
                    : "No active dispatched cart detected. You cannot record sales yet."}
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-400 block mb-1">Select Product</label>
                {inventoryProducts.length === 0 && (
                  <p className="text-xs text-amber-600 mb-2">
                    {isVendor ? "No dispatched sellable products available for this cart." : "No products available right now."}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {inventoryProducts.map((p, idx) => (
                    <button
                      key={`${p.selectionKey}-${idx}`}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        selectProductByIndex(idx);
                      }}
                      onClick={() => selectProductByIndex(idx)}
                      onTouchStart={() => selectProductByIndex(idx)}
                      aria-pressed={selectedProductIndex === idx}
                      className={`px-3 py-2.5 rounded-xl text-sm text-left transition-all border ${
                        selectedProductIndex === idx
                          ? isDark ? "border-orange-400 bg-slate-800 text-orange-400" : "border-orange-400 bg-orange-50 text-orange-700"
                          : `border-gray-200 dark:border-slate-800 ${isDark ? 'bg-slate-950 text-gray-300 hover:bg-slate-800' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'}`
                      }`}
                    >
                      <p className="font-medium">{p.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200">₱{p.price} / pc</p>
                        {dispatchMeta.markup && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                            ({dispatchMeta.markup})
                          </span>
                        )}
                      </div>
                      {typeof p.stock === "number" && p.stock <= 10 && p.stock > 0 && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                          Low Stock - {p.stock} pcs remaining
                        </span>
                      )}
                      {typeof p.stock === "number" && p.stock === 0 && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-700">
                          Out of Stock
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                {(() => {
                  const selProd = inventoryProducts[selectedProductIndex];
                  const inCartQty = selProd
                    ? cart
                        .filter((c) => c.productId === selProd.id || (selProd.inventoryId && c.inventoryId === selProd.inventoryId))
                        .reduce((sum, c) => sum + c.qty, 0)
                    : 0;
                  const availableStock = typeof selProd?.stock === "number" ? Math.max(0, selProd.stock - inCartQty) : MAX_QTY_PER_ITEM;

                  return (
                    <>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Quantity</label>
                        {typeof selProd?.stock === "number" && (
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            Available: <strong className={availableStock <= 10 ? "text-amber-600 dark:text-amber-400" : "text-gray-700 dark:text-gray-300"}>{availableStock} pcs</strong>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const nextQty = Math.max(1, (Number(qty) || 1) - 1);
                            setQty(nextQty);
                            if (typeof selProd?.stock === "number" && nextQty > availableStock) {
                              setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
                            } else {
                              setStockWarning(null);
                            }
                          }}
                          className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold text-lg transition-colors"
                        >
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={qty === 0 ? "" : qty}
                          placeholder="1"
                          onWheel={(e) => e.currentTarget.blur()}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "") {
                              setQty(0);
                              setStockWarning(null);
                            } else {
                              const num = parseInt(val, 10);
                              if (!isNaN(num)) {
                                const parsed = Math.min(MAX_QTY_PER_ITEM, Math.max(0, num));
                                setQty(parsed);
                                if (typeof selProd?.stock === "number" && parsed > availableStock) {
                                  setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
                                } else {
                                  setStockWarning(null);
                                }
                              }
                            }
                          }}
                          onBlur={() => {
                            if (!qty || Number(qty) < 1) {
                              setQty(1);
                              if (typeof selProd?.stock === "number" && 1 > availableStock) {
                                setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
                              } else {
                                setStockWarning(null);
                              }
                            } else if (typeof selProd?.stock === "number" && Number(qty) > availableStock) {
                              setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
                            }
                          }}
                          className={`flex-1 px-3 py-2.5 rounded-xl border bg-gray-50 dark:bg-slate-950 text-sm text-center font-bold text-gray-800 dark:text-white focus:outline-none focus:ring-2 ${
                            typeof selProd?.stock === "number" && (Number(qty) > availableStock || Boolean(stockWarning))
                              ? "border-red-500 focus:ring-red-400"
                              : "border-gray-200 dark:border-slate-800 focus:ring-orange-400"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const nextQty = (Number(qty) || 0) + 1;
                            setQty(nextQty);
                            if (typeof selProd?.stock === "number" && nextQty > availableStock) {
                              setStockWarning(`Insufficient Stock (Only ${availableStock} available)`);
                            } else {
                              setStockWarning(null);
                            }
                          }}
                          className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold text-lg transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Add-ons (per order)</label>
                  <button
                    type="button"
                    onClick={openEditAddOnsModal}
                    className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-orange-50 dark:hover:bg-slate-800 border border-transparent hover:border-orange-200 dark:hover:border-slate-700"
                    title="Edit Add-on Names & Prices"
                  >
                    <Edit2 className="w-3 h-3" />
                    <span>Edit Add-ons</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {addOnList.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => toggleAddOn(a.id)}
                      className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors border ${
                        selectedAddOns.includes(a.id)
                          ? "bg-orange-500 text-white border-orange-500"
                          : "bg-gray-50 dark:bg-slate-950 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-slate-800 hover:bg-gray-100 dark:hover:bg-slate-800 dark:bg-slate-800"
                      }`}
                    >
                      +{a.name} (₱{a.price})
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Preview */}
              <div className={`rounded-xl p-3 border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-orange-50 border-orange-100'}`}>
                {(() => {
                  const product = inventoryProducts[selectedProductIndex];
                  const unitPrice = product?.price ?? 0;
                  const safeQty = Math.min(MAX_QTY_PER_ITEM, Math.max(1, qty));
                  const bundles = Math.floor(safeQty / BUNDLE_QTY);
                  const remainder = safeQty % BUNDLE_QTY;
                  const baseTotal = bundles * BUNDLE_PRICE + remainder * unitPrice;
                  const addOnOnce = addOnList.filter((a) => selectedAddOns.includes(a.id)).reduce((s, a) => s + a.price, 0);
                  const total = baseTotal + addOnOnce;
                  return (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          {product?.name} × {safeQty}
                        </span>
                        <span className={`font-semibold ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>₱{total}</span>
                      </div>
                      <div className="mt-1 text-xs text-gray-400 dark:text-gray-500 space-y-0.5">
                        {bundles > 0 && (
                          <p>Bundle: {bundles}×{BUNDLE_QTY} for ₱{BUNDLE_PRICE}</p>
                        )}
                        {remainder > 0 && (
                          <p>Per piece: {remainder} × ₱{unitPrice}</p>
                        )}
                        {addOnOnce > 0 && (
                          <p>Add-ons (once): ₱{addOnOnce}</p>
                        )}
                      </div>
                      {selectedAddOns.length > 0 && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          Includes: {addOnList.filter((a) => selectedAddOns.includes(a.id)).map((a) => a.name).join(", ")}
                        </p>
                      )}
                    </>
                  );
                })()}
              </div>

              {(() => {
                const currentProduct = inventoryProducts[selectedProductIndex];
                const inCartQty = currentProduct
                  ? cart
                      .filter((c) => c.productId === currentProduct.id || (currentProduct.inventoryId && c.inventoryId === currentProduct.inventoryId))
                      .reduce((sum, c) => sum + c.qty, 0)
                  : 0;
                const availableStock = typeof currentProduct?.stock === "number" ? Math.max(0, currentProduct.stock - inCartQty) : MAX_QTY_PER_ITEM;
                const isOverStock = currentProduct && typeof currentProduct.stock === "number" && (Number(qty) > availableStock || inCartQty + Number(qty) > currentProduct.stock);
                if (!isOverStock && !stockWarning) return null;
                const warningMsg = stockWarning || `Insufficient Stock (Only ${availableStock} available)`;
                return (
                  <div
                    data-testid="insufficient-stock-banner"
                    role="alert"
                    className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center justify-between"
                  >
                    <span>{warningMsg}</span>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={addToCart}
                disabled={isVendor && inventoryProducts.length === 0}
                className="w-full py-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add to Cart
              </button>
            </div>

            {/* Cart */}
            {cart.length > 0 && (
              <div className="bg-gray-50 dark:bg-slate-950 rounded-2xl p-4 mb-4 border border-gray-200 dark:border-slate-800">
                <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Cart ({cart.length} items)</h4>
                <div className="space-y-2">
                  {cart.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-xl px-3 py-2 border border-gray-100 dark:border-slate-800">
                      <div className="min-w-0 flex-1 pr-2">
                        <p className="text-sm font-medium text-gray-800 dark:text-white">{item.name}</p>
                        {item.addOns.length > 0 && (
                          <p className="text-xs text-gray-400 dark:text-gray-500 truncate">+{item.addOns.join(", ")} (once)</p>
                        )}
                        {item.bundleApplied && (
                          <p className="text-xs text-orange-500 mt-0.5">{item.bundleSummary}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                          <label className="text-[11px] text-gray-500 dark:text-gray-400">Qty</label>
                          <Input
                            type="number"
                            min={1}
                            max={MAX_QTY_PER_ITEM}
                            value={item.qty}
                            onChange={(e) => updateCartItem(idx, { qty: Number(e.target.value) || 1 })}
                            className="h-8 w-20"
                          />
                          <label className="text-[11px] text-gray-500 dark:text-gray-400">Unit</label>
                          {isAdmin ? (
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={item.unitPrice}
                              onChange={(e) => updateCartItem(idx, { unitPrice: Number(e.target.value) || 0 })}
                              className="h-8 w-24"
                            />
                          ) : (
                            <span className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-slate-800 rounded-md px-2 py-1">
                              ₱{item.unitPrice}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`text-sm font-semibold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{item.total}</span>
                        <button onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="text-gray-300 hover:text-red-500 transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200 dark:border-slate-800">
                  <span className="font-semibold text-gray-700 dark:text-gray-300 text-sm">Total</span>
                  <span className={`font-bold text-base ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{cartTotal}</span>
                </div>

                {/* Cash Received and Change Due Calculation */}
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-gray-600 dark:text-gray-400">Cash Received (₱):</label>
                    <input
                      type="number"
                      min={0}
                      placeholder={String(cartTotal)}
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      className="w-28 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-right font-bold text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  </div>
                  
                  {/* Quick Cash Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 justify-end">
                    {[cartTotal, 50, 100, 200, 500].filter((val, idx, arr) => arr.indexOf(val) === idx && val >= cartTotal).slice(0, 4).map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashReceived(String(amt))}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                          cashReceived === String(amt)
                            ? "bg-orange-500 text-white border-orange-500"
                            : "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-transparent hover:bg-gray-200"
                        }`}
                      >
                        ₱{amt}
                      </button>
                    ))}
                  </div>

                  {/* Change Preview */}
                  {Number(cashReceived) >= cartTotal && (
                    <div className="flex items-center justify-between pt-2 border-t border-dashed border-gray-200 dark:border-slate-800">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Change Due:</span>
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        ₱{Number(cashReceived) - cartTotal}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => { setShowForm(false); setCart([]); }} disabled={isSubmitting} className="flex-1 py-2 rounded-lg border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                Cancel
              </button>
              <button
                onClick={submitTransaction}
                disabled={isSubmitting || cart.length === 0 || (isVendor && !activeCartId)}
                className="flex-1 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
              >
                {isSubmitting ? (gpsInProgress ? "Getting GPS..." : "Recording...") : `Record Sale ${cart.length > 0 ? `(₱${cartTotal})` : ""}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Add-ons & Sauces Modal */}
      {showEditAddOnsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-lg border border-gray-200 dark:border-slate-800 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between shrink-0">
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Edit2 className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  Edit Add-ons & Sauces
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Add, edit, or delete sauces and add-ons for mobile POS orders
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEditAddOnsModal(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick add from warehouse inventory sauces if available */}
            {(() => {
              const unadded = inventory
                .filter((inv) => {
                  const cat = String(inv.category || '').toLowerCase();
                  return (cat === 'sauce' || cat === 'add-ons') && inv.isActive !== false;
                })
                .filter(
                  (inv) =>
                    !editingAddOns.some(
                      (e) =>
                        e.name.trim().toLowerCase() === inv.name.trim().toLowerCase() ||
                        (e.inventoryId && e.inventoryId === inv.id)
                    )
                );
              if (unadded.length === 0) return null;
              return (
                <div className="p-2.5 rounded-lg bg-orange-50/60 dark:bg-slate-800/60 border border-orange-100 dark:border-slate-700/60 shrink-0">
                  <p className="text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Quick-add from warehouse catalog:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {unadded.map((inv) => (
                      <button
                        key={inv.id}
                        type="button"
                        onClick={() => handleAddFromInventory(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-white dark:bg-slate-900 border border-orange-200 dark:border-slate-700 text-orange-700 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{inv.name} (₱{inv.price || 0})</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* List of Add-ons / Sauces with Edit and Delete */}
            <div className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0">
              {editingAddOns.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-gray-200 dark:border-slate-800 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400">No sauces or add-ons configured.</p>
                  <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-1">Click the button below to add your first sauce.</p>
                </div>
              ) : (
                editingAddOns.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3 rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 space-y-1.5 transition-all hover:border-orange-200 dark:hover:border-slate-700"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <label className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 block mb-0.5 uppercase tracking-wide">
                          Sauce / Add-on Name
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setEditingAddOns((prev) => prev.map((a, i) => (i === idx ? { ...a, name: val } : a)));
                          }}
                          className="w-full px-3 py-1.5 rounded-md border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                          placeholder="e.g. Chili Sauce, Vinegar, Garlic"
                        />
                      </div>
                      <div className="w-24 shrink-0">
                        <label className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 block mb-0.5 uppercase tracking-wide">
                          Price (₱)
                        </label>
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={item.price}
                          onChange={(e) => {
                            const val = Math.max(0, parseFloat(e.target.value) || 0);
                            setEditingAddOns((prev) => prev.map((a, i) => (i === idx ? { ...a, price: val } : a)));
                          }}
                          className="w-full px-3 py-1.5 rounded-md border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold text-gray-900 dark:text-white text-right focus:outline-none focus:ring-2 focus:ring-orange-500"
                          placeholder="5"
                        />
                      </div>
                      <div className="pt-4 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleDeleteEditingAddOn(idx)}
                          title={`Delete ${item.name || 'item'}`}
                          aria-label={`Delete ${item.name || 'item'}`}
                          className="p-1.5 rounded-md text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 border border-transparent hover:border-red-200 dark:hover:border-red-900/40 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Custom Button */}
            <div className="pt-1 shrink-0">
              <button
                type="button"
                onClick={handleAddCustomAddOn}
                className="w-full py-2 px-3 rounded-lg border border-dashed border-gray-300 dark:border-slate-700 hover:border-orange-500 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Sauce or Add-on</span>
              </button>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => setShowEditAddOnsModal(false)}
                className="flex-1 py-2 rounded-lg border border-gray-200 dark:border-slate-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAddOns}
                disabled={isSavingAddOns}
                className="flex-1 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isSavingAddOns ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Order Receipt Inspection Modal (TC-Continuous-Receipt) */}
      {selectedReceiptGroup && selectedReceiptGroup.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-800 max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-4 bg-orange-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-white" />
                <div>
                  <h3 className="font-bold text-base leading-tight">Order Receipt Details</h3>
                  <p className="text-xs text-orange-100">BCD Siomai Food Cart Official Sale</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceiptGroup(null)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Body */}
            <div className="p-5 overflow-y-auto space-y-4 text-sm">
              {/* Receipt Metadata */}
              <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-slate-950 border border-gray-100 dark:border-slate-800 space-y-1.5 font-mono text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Receipt No:</span>
                  <span className="font-bold text-orange-600 dark:text-orange-400">{getReceiptNumber(selectedReceiptGroup)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Date & Time:</span>
                  <span className="text-gray-800 dark:text-gray-200">{selectedReceiptGroup[0].date}</span>
                </div>
                {selectedReceiptGroup[0].cartId && (
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Dispatched Cart:</span>
                    <span className="text-gray-800 dark:text-gray-200">Cart #{selectedReceiptGroup[0].cartId}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500 dark:text-gray-400">Payment Method:</span>
                  <span className="uppercase text-emerald-600 dark:text-emerald-400 font-semibold">{selectedReceiptGroup[0].paymentType || "Cash"}</span>
                </div>
              </div>

              {/* Items Table */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">Itemized Order Summary</h4>
                <div className="divide-y divide-gray-100 dark:divide-slate-800 border border-gray-100 dark:border-slate-800 rounded-xl overflow-hidden">
                  {selectedReceiptGroup.map((item, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between text-xs bg-white dark:bg-slate-900">
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-white">{item.product}</p>
                        <p className="text-gray-400 dark:text-gray-500 mt-0.5">{item.quantity} pcs @ ₱{Number(item.unitPrice || 0).toLocaleString()} each</p>
                      </div>
                      <span className="font-bold text-gray-800 dark:text-gray-100 text-sm">
                        ₱{Number(item.total || 0).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Tally */}
              <div className="pt-2 border-t border-dashed border-gray-200 dark:border-slate-800 space-y-1.5">
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Total Quantity</span>
                  <span>{selectedReceiptGroup.reduce((s, i) => s + (Number(i.quantity) || 0), 0)} pcs</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 dark:text-white pt-1">
                  <span>Total Amount Paid</span>
                  <span className="text-orange-600 dark:text-orange-400">
                    ₱{selectedReceiptGroup.reduce((s, i) => s + (Number(i.total) || 0), 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-gray-50 dark:bg-slate-950 border-t border-gray-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedReceiptGroup(null)}
                className="w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition-colors text-center shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
