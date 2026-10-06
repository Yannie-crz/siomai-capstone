import { useState, useMemo, useEffect } from "react";
import {
  Factory, Snowflake, AlertTriangle, Clock, Plus, Printer,
  QrCode, Barcode, CheckCircle2, Calendar, Search, Copy, Check,
  X, Trash2, Layers, Box, Sparkles, RefreshCw,
  Archive, ShieldCheck, Thermometer, ShieldAlert
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { ProductionBatch, StorageLocation } from "../context/AppContext";

const STORAGE_LOCATIONS: StorageLocation[] = [
  "Freezer 1 (Main Commissary)",
  "Freezer 2 (Buffer Storage)",
  "Chiller 1 (Active Prep Holding)",
  "Quarantine / Spoilage Bin",
];

const DEFAULT_SHELF_LIFE_DAYS: Record<string, number> = {
  siomai: 14,
  dimsum: 14,
  sauce: 30,
  garlic: 30,
  beverage: 2,
  gulaman: 2,
  default: 14,
};

function getShelfLifeDefault(category?: string): number {
  if (!category) return DEFAULT_SHELF_LIFE_DAYS.default;
  const cat = category.toLowerCase();
  for (const [key, days] of Object.entries(DEFAULT_SHELF_LIFE_DAYS)) {
    if (cat.includes(key)) return days;
  }
  return DEFAULT_SHELF_LIFE_DAYS.default;
}

function calculateExpiryDate(producedDate: string, days: number): string {
  try {
    const d = new Date(producedDate);
    if (isNaN(d.getTime())) return producedDate;
    d.setDate(d.getDate() + Number(days || 14));
    return d.toISOString().split("T")[0];
  } catch (_) {
    return producedDate;
  }
}

function getDaysRemaining(expiryDate: string): number {
  try {
    const now = new Date();
    const exp = new Date(expiryDate);
    const diff = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  } catch (_) {
    return 0;
  }
}

export function Production() {
  const {
    productionBatches,
    loadingProductionBatches,
    refreshProductionBatches,
    createProductionBatch,
    updateProductionBatch,
    deleteProductionBatch,
    inventory,
    currentUser,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isNewBatchOpen, setIsNewBatchOpen] = useState(false);
  const [selectedLabelBatch, setSelectedLabelBatch] = useState<ProductionBatch | null>(null);
  const [copiedBatchId, setCopiedBatchId] = useState<string | null>(null);
  const [relocatingBatch, setRelocatingBatch] = useState<ProductionBatch | null>(null);
  const [targetLocation, setTargetLocation] = useState<StorageLocation>("Freezer 1 (Main Commissary)");

  // Form State for New Batch
  const [formProductId, setFormProductId] = useState<string>("");
  const [formQty, setFormQty] = useState<number>(500);
  const [formProdDate, setFormProdDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [formProdTime, setFormProdTime] = useState<string>(() => new Date().toTimeString().slice(0, 5));
  const [formShelfLife, setFormShelfLife] = useState<number>(14);
  const [formLocation, setFormLocation] = useState<StorageLocation>("Freezer 1 (Main Commissary)");
  const [formNotes, setFormNotes] = useState<string>("");
  const [formAutoSync, setFormAutoSync] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Available commissary products from inventory
  const commissaryProducts = useMemo(() => {
    return inventory.filter((item) => item.isActive !== false);
  }, [inventory]);

  // Selected product metadata in form
  const selectedProduct = useMemo(() => {
    if (!formProductId) return commissaryProducts[0] || null;
    return commissaryProducts.find((p) => String(p.id) === String(formProductId)) || null;
  }, [commissaryProducts, formProductId]);

  // When product changes, adjust default shelf life
  useEffect(() => {
    if (selectedProduct) {
      const defaultDays = getShelfLifeDefault(selectedProduct.category || selectedProduct.name);
      setFormShelfLife(defaultDays);
    }
  }, [selectedProduct]);

  // Auto-calculated sequential batch code preview
  const previewBatchNumber = useMemo(() => {
    const d = formProdDate ? new Date(formProdDate) : new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const dateKey = `${yyyy}${mm}${dd}`;
    const prefix = `BATCH-${dateKey}-`;

    const sameDay = productionBatches.filter(
      (b) => b.batchNumber && b.batchNumber.startsWith(prefix)
    );
    let maxSeq = 0;
    for (const b of sameDay) {
      const parts = b.batchNumber.split("-");
      const seq = parseInt(parts[parts.length - 1], 10);
      if (!isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
    const nextSeq = String(maxSeq + 1).padStart(3, "0");
    return `${prefix}${nextSeq}`;
  }, [formProdDate, productionBatches]);

  // Dynamic preview expiry
  const previewExpiryDate = useMemo(() => {
    return calculateExpiryDate(formProdDate, formShelfLife);
  }, [formProdDate, formShelfLife]);

  // KPI Calculations
  const kpis = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayBatches = productionBatches.filter((b) => b.producedDate === todayStr);
    const todayPcs = todayBatches.reduce((acc, b) => acc + (b.quantity || 0), 0);

    const activeColdBatches = productionBatches.filter(
      (b) => b.storageLocation !== "Quarantine / Spoilage Bin" && b.status !== "Condemned"
    );
    const totalColdPcs = activeColdBatches.reduce((acc, b) => acc + (b.quantity || 0), 0);

    const nearExpiryBatches = productionBatches.filter((b) => {
      const rem = getDaysRemaining(b.expiryDate);
      return rem >= 0 && rem <= 3 && b.status !== "Condemned" && b.storageLocation !== "Quarantine / Spoilage Bin";
    });
    const nearExpiryPcs = nearExpiryBatches.reduce((acc, b) => acc + (b.quantity || 0), 0);

    // Distribution
    const f1Pcs = productionBatches
      .filter((b) => b.storageLocation === "Freezer 1 (Main Commissary)")
      .reduce((s, b) => s + b.quantity, 0);
    const f2Pcs = productionBatches
      .filter((b) => b.storageLocation === "Freezer 2 (Buffer Storage)")
      .reduce((s, b) => s + b.quantity, 0);
    const chPcs = productionBatches
      .filter((b) => b.storageLocation === "Chiller 1 (Active Prep Holding)")
      .reduce((s, b) => s + b.quantity, 0);
    const quarPcs = productionBatches
      .filter((b) => b.storageLocation === "Quarantine / Spoilage Bin" || b.status === "Condemned")
      .reduce((s, b) => s + b.quantity, 0);

    return {
      todayPcs,
      todayBatchCount: todayBatches.length,
      totalColdPcs,
      activeBatchCount: activeColdBatches.length,
      nearExpiryCount: nearExpiryBatches.length,
      nearExpiryPcs,
      f1Pcs,
      f2Pcs,
      chPcs,
      quarPcs,
    };
  }, [productionBatches]);

  // Filtered batches
  const filteredBatches = useMemo(() => {
    return productionBatches.filter((b) => {
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        b.batchNumber.toLowerCase().includes(q) ||
        b.productName.toLowerCase().includes(q) ||
        b.preparedBy.toLowerCase().includes(q) ||
        (b.notes && b.notes.toLowerCase().includes(q));

      const matchLocation =
        locationFilter === "all" || b.storageLocation === locationFilter;

      const rem = getDaysRemaining(b.expiryDate);
      let matchStatus = true;
      if (statusFilter === "good") matchStatus = rem > 3 && b.status !== "Condemned";
      else if (statusFilter === "near_expiry") matchStatus = rem >= 0 && rem <= 3 && b.status !== "Condemned";
      else if (statusFilter === "expired") matchStatus = rem < 0 || b.status === "Expired";
      else if (statusFilter === "quarantine") matchStatus = b.storageLocation === "Quarantine / Spoilage Bin" || b.status === "Condemned";

      return matchQuery && matchLocation && matchStatus;
    });
  }, [productionBatches, searchQuery, locationFilter, statusFilter]);

  const handleCopyBatch = (batchNumber: string) => {
    navigator.clipboard.writeText(batchNumber);
    setCopiedBatchId(batchNumber);
    setTimeout(() => setCopiedBatchId(null), 2000);
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formQty || formQty <= 0) {
      setFormError("Please enter a valid quantity greater than zero.");
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      const prod = selectedProduct || commissaryProducts[0];
      await createProductionBatch({
        productId: prod ? prod.id : null,
        productName: prod ? prod.name : "Pork Siomai",
        category: prod ? prod.category : "siomai",
        quantity: Number(formQty),
        unit: prod ? prod.unit : "pcs",
        producedDate: formProdDate,
        producedTime: formProdTime,
        shelfLifeDays: Number(formShelfLife),
        storageLocation: formLocation,
        notes: formNotes,
        autoSyncInventory: formAutoSync,
      });
      setIsNewBatchOpen(false);
      setFormNotes("");
    } catch (err: any) {
      setFormError(err.message || "Failed to create batch");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRelocateSubmit = async () => {
    if (!relocatingBatch) return;
    try {
      await updateProductionBatch(relocatingBatch.id, {
        storageLocation: targetLocation,
      });
      setRelocatingBatch(null);
    } catch (err) {
      console.error("Relocation error:", err);
    }
  };

  const handleCondemn = async (batch: ProductionBatch) => {
    if (!window.confirm(`Move batch ${batch.batchNumber} (${batch.quantity} pcs) to Quarantine / Spoilage Bin?`)) return;
    try {
      await updateProductionBatch(batch.id, {
        storageLocation: "Quarantine / Spoilage Bin",
        status: "Condemned",
      });
    } catch (err) {
      console.error("Condemn error:", err);
    }
  };

  const handleDelete = async (batch: ProductionBatch) => {
    if (!window.confirm(`Delete batch record ${batch.batchNumber}? This cannot be undone.`)) return;
    try {
      await deleteProductionBatch(batch.id);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handlePrintLabel = () => {
    window.print();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Factory className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                Commissary Production & Batch Tracking
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                Manage commissary batch runs, auto-generate sequential batch codes, track freezer shelf life, and print thermal labels.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refreshProductionBatches()}
            disabled={loadingProductionBatches}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-xs"
            title="Refresh batches from server"
          >
            <RefreshCw className={`w-4 h-4 ${loadingProductionBatches ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={() => setIsNewBatchOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" />
            <span>Log Production Batch</span>
          </button>
        </div>
      </div>

      {/* Top Commissary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Today's Output */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Today's Production
            </span>
            <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              {kpis.todayPcs.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">pcs</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
            {kpis.todayBatchCount} batch{kpis.todayBatchCount === 1 ? "" : "es"} completed today
          </p>
        </div>

        {/* KPI 2: Active Cold Storage */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Cold Chain Holding
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
              <Snowflake className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              {kpis.totalColdPcs.toLocaleString()}
            </span>
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">pcs</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {kpis.activeBatchCount} active batches in Freezers & Chiller
          </p>
        </div>

        {/* KPI 3: Shelf-Life Alert */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Near Expiry (&le; 3 Days)
            </span>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              kpis.nearExpiryCount > 0
                ? "bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400"
                : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400"
            }`}>
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl sm:text-3xl font-extrabold ${
              kpis.nearExpiryCount > 0 ? "text-amber-600 dark:text-amber-400" : "text-gray-900 dark:text-white"
            }`}>
              {kpis.nearExpiryCount}
            </span>
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
              {kpis.nearExpiryCount === 1 ? "batch" : "batches"} ({kpis.nearExpiryPcs} pcs)
            </span>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            {kpis.nearExpiryCount > 0 ? "Priority dispatch recommendation" : "All batches in safe shelf window"}
          </p>
        </div>

        {/* KPI 4: Storage Bin Breakdown */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Storage Bin Balance
            </span>
            <Layers className="w-4 h-4 text-gray-400" />
          </div>
          <div className="mt-2 space-y-1.5 text-[11px] text-gray-600 dark:text-gray-300">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span> Freezer 1 (Main)
              </span>
              <span className="font-bold">{kpis.f1Pcs} pcs</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500"></span> Freezer 2 (Buffer)
              </span>
              <span className="font-bold">{kpis.f2Pcs} pcs</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500"></span> Chiller 1 (Prep)
              </span>
              <span className="font-bold">{kpis.chPcs} pcs</span>
            </div>
            {kpis.quarPcs > 0 && (
              <div className="flex justify-between items-center text-rose-500 font-semibold">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span> Quarantine Bin
                </span>
                <span>{kpis.quarPcs} pcs</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by batch number, product name, or chef..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm border border-gray-200 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/50 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Location Filter */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter batches by cold storage location"
            className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Storage Locations</option>
            {STORAGE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter batches by shelf-life status"
            className="px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Statuses</option>
            <option value="good">Fresh & Stored</option>
            <option value="near_expiry">Near Expiry (&le; 3 Days)</option>
            <option value="expired">Expired</option>
            <option value="quarantine">Quarantine / Condemned</option>
          </select>
        </div>
      </div>

      {/* Batch Cards / Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-gray-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Box className="w-4 h-4 text-orange-500" />
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
              Commissary Production Batches ({filteredBatches.length})
            </h2>
          </div>
          <span className="text-xs text-gray-400">
            Auto-sorted by latest production run
          </span>
        </div>

        {filteredBatches.length === 0 ? (
          <div className="py-16 text-center text-gray-400 dark:text-gray-500">
            <Factory className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-base font-semibold text-gray-700 dark:text-gray-300">No production batches found</p>
            <p className="text-xs mt-1">Try adjusting your filters or click "Log Production Batch" to register a new run.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-gray-50/70 dark:bg-slate-800/50 text-gray-500 dark:text-gray-400 text-[11px] uppercase tracking-wider font-semibold border-b border-gray-200/60 dark:border-slate-800">
                <tr>
                  <th className="py-3 px-4">Batch Number</th>
                  <th className="py-3 px-4">Product Variety</th>
                  <th className="py-3 px-4">Quantity Produced</th>
                  <th className="py-3 px-4">Production Date</th>
                  <th className="py-3 px-4">Expiry & Shelf Life</th>
                  <th className="py-3 px-4">Cold Storage Location</th>
                  <th className="py-3 px-4">Freshness Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {filteredBatches.map((batch) => {
                  const daysRem = getDaysRemaining(batch.expiryDate);
                  const isNearExp = daysRem >= 0 && daysRem <= 3 && batch.status !== "Condemned";
                  const isExp = daysRem < 0;
                  const isQuarantine =
                    batch.storageLocation === "Quarantine / Spoilage Bin" || batch.status === "Condemned";

                  return (
                    <tr
                      key={batch.id}
                      className="hover:bg-gray-50/60 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {/* Batch Code */}
                      <td className="py-3.5 px-4 font-mono font-bold text-gray-900 dark:text-white">
                        <div className="flex items-center gap-1.5">
                          <span>{batch.batchNumber}</span>
                          <button
                            onClick={() => handleCopyBatch(batch.batchNumber)}
                            title="Copy Batch ID"
                            className="text-gray-400 hover:text-orange-500 transition-colors"
                          >
                            {copiedBatchId === batch.batchNumber ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        {batch.notes && (
                          <p className="text-[10px] text-gray-400 font-sans font-normal truncate max-w-[160px]" title={batch.notes}>
                            {batch.notes}
                          </p>
                        )}
                      </td>

                      {/* Product Name */}
                      <td className="py-3.5 px-4 font-semibold text-gray-800 dark:text-gray-200">
                        {batch.productName}
                        <span className="block text-[10px] text-gray-400 font-normal">
                          Prep by: {batch.preparedBy}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900 dark:text-white">
                          {batch.quantity.toLocaleString()} {batch.unit}
                        </div>
                        <span className="text-[10px] text-gray-400">
                          {Math.floor(batch.quantity / 50)} packs × 50 pcs
                        </span>
                      </td>

                      {/* Production Date */}
                      <td className="py-3.5 px-4 text-gray-600 dark:text-gray-300">
                        <div>{batch.producedDate}</div>
                        <span className="text-[10px] text-gray-400">{batch.producedTime || "05:00 AM"}</span>
                      </td>

                      {/* Expiry & Countdown */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-800 dark:text-gray-200">
                          {batch.expiryDate}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className={`text-[10px] font-bold ${
                            isExp || isQuarantine
                              ? "text-rose-600 dark:text-rose-400"
                              : isNearExp
                              ? "text-amber-600 dark:text-amber-400"
                              : "text-emerald-600 dark:text-emerald-400"
                          }`}>
                            {isExp ? "Expired" : `${daysRem} days left`}
                          </span>
                          <span className="text-[10px] text-gray-400 font-normal">
                            ({batch.shelfLifeDays}d shelf life)
                          </span>
                        </div>
                      </td>

                      {/* Storage Location */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          {batch.storageLocation.includes("Freezer") ? (
                            <Snowflake className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          ) : batch.storageLocation.includes("Chiller") ? (
                            <Thermometer className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                          )}
                          <span className="font-medium text-xs text-gray-700 dark:text-gray-300">
                            {batch.storageLocation}
                          </span>
                        </div>
                      </td>

                      {/* Freshness Status Badge */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          isQuarantine
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-900"
                            : isNearExp
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-900"
                            : isExp
                            ? "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-900"
                            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900"
                        }`}>
                          {isQuarantine ? (
                            <>
                              <ShieldAlert className="w-3 h-3" /> Condemned / Quarantine
                            </>
                          ) : isNearExp ? (
                            <>
                              <Clock className="w-3 h-3" /> Near Expiry
                            </>
                          ) : isExp ? (
                            <>
                              <AlertTriangle className="w-3 h-3" /> Expired
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Stored (Good)
                            </>
                          )}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Print Packaging Label */}
                          <button
                            onClick={() => setSelectedLabelBatch(batch)}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-slate-800 transition-colors"
                            title="Print Packaging Batch Label"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Relocate Storage Bin */}
                          <button
                            onClick={() => {
                              setRelocatingBatch(batch);
                              setTargetLocation(batch.storageLocation);
                            }}
                            className="p-1.5 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
                            title="Transfer Cold Storage Location"
                          >
                            <Layers className="w-4 h-4" />
                          </button>

                          {/* Condemn to Quarantine Bin */}
                          {!isQuarantine && (
                            <button
                              onClick={() => handleCondemn(batch)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
                              title="Condemn to Quarantine Bin"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          )}

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(batch)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
                            title="Delete Batch Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL 1: Log New Production Batch */}
      {isNewBatchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full p-6 border border-gray-200 dark:border-slate-800 shadow-2xl relative my-8">
            <button
              onClick={() => setIsNewBatchOpen(false)}
              className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                <Factory className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Log Commissary Production Batch
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Register new kitchen steam run, allocate to cold storage, and sync warehouse stock.
                </p>
              </div>
            </div>

            {formError && (
              <div className="p-3 mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateBatch} className="space-y-4 text-xs sm:text-sm">
              {/* Product SKU Selector */}
              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Product Item / Variety
                </label>
                <select
                  value={formProductId}
                  onChange={(e) => setFormProductId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                >
                  {commissaryProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.currentStock} {p.unit} currently in inventory)
                    </option>
                  ))}
                </select>
              </div>

              {/* Auto-generated Batch Code Preview */}
              <div className="p-3 rounded-xl bg-orange-50/70 dark:bg-slate-800/60 border border-orange-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 block">
                    Auto-Generated Sequential Batch ID
                  </span>
                  <span className="font-mono font-extrabold text-sm text-orange-600 dark:text-orange-400">
                    {previewBatchNumber}
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300">
                  Format: BATCH-YYYYMMDD-###
                </span>
              </div>

              {/* Quantity Produced */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Quantity Produced (Pieces)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={formQty}
                    onChange={(e) => setFormQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-gray-400 block mt-1">
                    = {Math.floor(formQty / 50)} packs of 50 pcs
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Shelf-Life Window (Days)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={365}
                    value={formShelfLife}
                    onChange={(e) => setFormShelfLife(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                  <span className="text-[10px] text-gray-400 block mt-1">
                    Dimsum standard: 14 days (-18°C)
                  </span>
                </div>
              </div>

              {/* Production Date & Calculated Expiry */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Production Date
                  </label>
                  <input
                    type="date"
                    value={formProdDate}
                    onChange={(e) => setFormProdDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Best Before / Expiry (Auto)
                  </label>
                  <div className="px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/40 text-gray-800 dark:text-gray-200 font-semibold">
                    {previewExpiryDate}
                  </div>
                </div>
              </div>

              {/* Cold Storage Location */}
              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Initial Cold Storage Allocation
                </label>
                <select
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value as StorageLocation)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-medium focus:ring-2 focus:ring-orange-500 focus:outline-none"
                >
                  {STORAGE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Kitchen Notes */}
              <div>
                <label className="block font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Batch Notes / Steam Run Details (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Standard morning steam run. Heavy garlic seasoning."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:outline-none"
                />
              </div>

              {/* Auto Sync Toggle */}
              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="auto-sync-inv"
                  checked={formAutoSync}
                  onChange={(e) => setFormAutoSync(e.target.checked)}
                  className="w-4 h-4 rounded text-orange-600 focus:ring-orange-500 border-gray-300"
                />
                <label htmlFor="auto-sync-inv" className="text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                  Atomically increment Central Warehouse Inventory (+{formQty} pcs)
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setIsNewBatchOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-sm disabled:opacity-50"
                >
                  {submitting ? "Logging Batch..." : "Confirm & Save Batch"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Relocate Storage Location */}
      {relocatingBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-gray-200 dark:border-slate-800 shadow-2xl relative">
            <button
              onClick={() => setRelocatingBatch(null)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4 text-orange-500" />
              Transfer Cold Storage Bin
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Move batch <strong className="font-mono text-gray-900 dark:text-white">{relocatingBatch.batchNumber}</strong> ({relocatingBatch.quantity} pcs) to another cold chain facility.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                  Destination Storage Bin
                </label>
                <select
                  value={targetLocation}
                  onChange={(e) => setTargetLocation(e.target.value as StorageLocation)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-gray-900 dark:text-white font-medium text-xs sm:text-sm focus:ring-2 focus:ring-orange-500"
                >
                  {STORAGE_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {targetLocation === "Quarantine / Spoilage Bin" && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                  ⚠️ Moving this batch to Quarantine will mark its status as <strong>Condemned</strong> and exclude it from active dispatchable stock.
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRelocatingBatch(null)}
                  className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-slate-800 text-xs font-semibold text-gray-600 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRelocateSubmit}
                  className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold"
                >
                  Update Storage Bin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Printable Batch Packaging Thermal Sticker Label */}
      {selectedLabelBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 border border-gray-200 dark:border-slate-800 shadow-2xl relative my-6">
            <button
              onClick={() => setSelectedLabelBatch(null)}
              className="absolute right-5 top-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 no-print"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4 no-print">
              <Printer className="w-5 h-5 text-orange-500" />
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Packaging Batch Label Preview
              </h3>
            </div>

            {/* THE THERMAL STICKER (TARGETED FOR PRINT) */}
            <div
              id="printable-batch-label"
              className="p-5 rounded-2xl border-2 border-dashed border-gray-300 dark:border-slate-700 bg-white text-black font-sans shadow-sm space-y-3"
            >
              {/* Sticker Header */}
              <div className="border-b-2 border-black pb-2.5 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black tracking-tight uppercase flex items-center gap-1.5">
                    <span>🥢 BCD SIOMAI COMMISSARY</span>
                  </h4>
                  <p className="text-[10px] text-gray-600 uppercase font-semibold">
                    Quality Assurance & Cold Chain Packaging Label
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-black text-white">
                    FROZEN -18°C
                  </span>
                </div>
              </div>

              {/* Batch Code Box */}
              <div className="bg-gray-100 p-2 rounded-lg border border-gray-300 text-center">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  BATCH TRACKING CODE
                </span>
                <span className="text-lg font-mono font-black tracking-wider text-black">
                  {selectedLabelBatch.batchNumber}
                </span>
              </div>

              {/* Product Info Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-gray-500 font-bold block uppercase">Product SKU</span>
                  <span className="font-extrabold text-sm text-black block">{selectedLabelBatch.productName}</span>
                  <span className="text-[10px] text-gray-600 uppercase">{selectedLabelBatch.category} category</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-gray-500 font-bold block uppercase">Net Batch Quantity</span>
                  <span className="font-extrabold text-sm text-black block">
                    {selectedLabelBatch.quantity.toLocaleString()} {selectedLabelBatch.unit}
                  </span>
                  <span className="text-[10px] text-gray-600">
                    {Math.floor(selectedLabelBatch.quantity / 50)} packs × 50 pcs
                  </span>
                </div>
              </div>

              {/* Dates & Temperatures */}
              <div className="grid grid-cols-2 gap-2 p-2 rounded-lg bg-gray-50 border border-gray-200 text-[11px]">
                <div>
                  <span className="text-[9px] text-gray-500 font-bold uppercase block">Manufacture Date & Time</span>
                  <span className="font-bold text-black">
                    {selectedLabelBatch.producedDate} • {selectedLabelBatch.producedTime || "05:00 AM"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 font-bold uppercase block">Best Before / Expiry</span>
                  <span className="font-bold text-rose-700">
                    {selectedLabelBatch.expiryDate} ({selectedLabelBatch.shelfLifeDays} Days)
                  </span>
                </div>
              </div>

              {/* Storage & Inspector */}
              <div className="flex items-center justify-between text-[10px] border-t border-gray-200 pt-2 font-medium">
                <div>
                  <span className="text-gray-500">Storage Facility:</span>{" "}
                  <strong className="text-black font-bold">{selectedLabelBatch.storageLocation}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Inspected By:</span>{" "}
                  <strong className="text-black font-bold">{selectedLabelBatch.preparedBy}</strong>
                </div>
              </div>

              {/* Visual Simulated Barcode & QR Code */}
              <div className="pt-2 border-t border-gray-300 flex items-center justify-between">
                {/* SVG Code-128 Barcode Simulation */}
                <div className="flex flex-col items-center">
                  <svg className="w-44 h-8" viewBox="0 0 160 30" xmlns="http://www.w3.org/2000/svg">
                    <rect x="0" y="0" width="3" height="25" fill="#000" />
                    <rect x="5" y="0" width="2" height="25" fill="#000" />
                    <rect x="9" y="0" width="4" height="25" fill="#000" />
                    <rect x="15" y="0" width="1" height="25" fill="#000" />
                    <rect x="18" y="0" width="5" height="25" fill="#000" />
                    <rect x="25" y="0" width="2" height="25" fill="#000" />
                    <rect x="29" y="0" width="4" height="25" fill="#000" />
                    <rect x="35" y="0" width="3" height="25" fill="#000" />
                    <rect x="40" y="0" width="1" height="25" fill="#000" />
                    <rect x="43" y="0" width="4" height="25" fill="#000" />
                    <rect x="49" y="0" width="2" height="25" fill="#000" />
                    <rect x="53" y="0" width="5" height="25" fill="#000" />
                    <rect x="60" y="0" width="2" height="25" fill="#000" />
                    <rect x="64" y="0" width="3" height="25" fill="#000" />
                    <rect x="69" y="0" width="1" height="25" fill="#000" />
                    <rect x="72" y="0" width="4" height="25" fill="#000" />
                    <rect x="78" y="0" width="3" height="25" fill="#000" />
                    <rect x="83" y="0" width="2" height="25" fill="#000" />
                    <rect x="87" y="0" width="5" height="25" fill="#000" />
                    <rect x="94" y="0" width="2" height="25" fill="#000" />
                    <rect x="98" y="0" width="3" height="25" fill="#000" />
                    <rect x="103" y="0" width="1" height="25" fill="#000" />
                    <rect x="106" y="0" width="4" height="25" fill="#000" />
                    <rect x="112" y="0" width="2" height="25" fill="#000" />
                    <rect x="116" y="0" width="5" height="25" fill="#000" />
                    <rect x="123" y="0" width="2" height="25" fill="#000" />
                    <rect x="127" y="0" width="4" height="25" fill="#000" />
                    <rect x="133" y="0" width="3" height="25" fill="#000" />
                    <rect x="138" y="0" width="2" height="25" fill="#000" />
                    <rect x="142" y="0" width="4" height="25" fill="#000" />
                    <rect x="148" y="0" width="2" height="25" fill="#000" />
                    <rect x="152" y="0" width="5" height="25" fill="#000" />
                  </svg>
                  <span className="text-[9px] font-mono font-bold text-gray-500">
                    *{selectedLabelBatch.batchNumber}*
                  </span>
                </div>

                {/* SVG Simulated QR Code */}
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-white p-1 border border-gray-300 rounded flex items-center justify-center">
                    <QrCode className="w-10 h-10 text-black" />
                  </div>
                  <span className="text-[8px] font-bold text-gray-400 uppercase mt-0.5">VERIFIED</span>
                </div>
              </div>
            </div>

            {/* Print and Close Actions */}
            <div className="flex items-center justify-end gap-3 mt-5 no-print">
              <button
                type="button"
                onClick={() => setSelectedLabelBatch(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold transition-colors"
              >
                Close Preview
              </button>
              <button
                type="button"
                onClick={handlePrintLabel}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs sm:text-sm shadow-sm transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print Thermal Sticker</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print CSS Stylesheet */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-batch-label, #printable-batch-label * {
            visibility: visible !important;
          }
          #printable-batch-label {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: 380px !important;
            margin: 0 !important;
            padding: 16px !important;
            border: 2px solid #000 !important;
            border-radius: 8px !important;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
export default Production;
