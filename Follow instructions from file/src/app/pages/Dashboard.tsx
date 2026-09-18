import { useState, useEffect, useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  ShoppingBag, Receipt, TrendingUp, AlertTriangle,
  ArrowUp, ArrowDown, Clock, ShoppingCart, Zap, MapPin, Eye, EyeOff,
  WifiOff, Package,
} from "lucide-react";
import CartRouteModal from "../components/CartRouteModal";
import { useNavigate } from "react-router";
import { useApp } from "../context/AppContext";
import { isCartOnline, formatCartLastSeen } from "../data/cartStatus";
import { getStockBarMeta } from "../utils/inventory";

const StatCard = ({
  title, value, subtitle, icon: Icon, color, trend, onClick, isDark,
}: {
  title: string; value: string; subtitle: string; icon: React.ElementType;
  color: string; trend?: { value: string; up: boolean }; onClick?: () => void; isDark?: boolean;
}) => (
  <div
    onClick={onClick}
    className={`bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-slate-800 flex flex-col justify-between h-full min-h-[148px] ${onClick ? "cursor-pointer hover:border-gray-300 dark:hover:border-slate-700 transition-colors" : ""}`}
  >
    <div className="flex items-center justify-between mb-2.5 min-h-[36px]">
      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center ${color} flex-shrink-0`}>
        <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
      </div>
      {trend ? (
        <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border whitespace-nowrap ${trend.up ? isDark ? "bg-emerald-950/60 text-emerald-400 border-emerald-800/60" : "bg-emerald-50 text-emerald-700 border-emerald-200" : isDark ? "bg-rose-950/60 text-rose-400 border-rose-800/60" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
          {trend.up ? <ArrowUp className="w-3 h-3 flex-shrink-0" /> : <ArrowDown className="w-3 h-3 flex-shrink-0" />}
          {trend.value}
        </span>
      ) : (
        <span className="h-6" />
      )}
    </div>
    <div>
      <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mt-1 leading-tight tracking-tight">{value}</p>
      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mt-0.5">{title}</p>
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{subtitle}</p>
    </div>
  </div>
);

const SkeletonCard = () => (
  <div className="bg-white dark:bg-slate-900 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-slate-800 animate-pulse h-full min-h-[148px] flex flex-col justify-between">
    <div className="flex items-center justify-between mb-2.5 min-h-[36px]">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gray-200 dark:bg-slate-800" />
      <div className="w-14 h-5 rounded bg-gray-200 dark:bg-slate-800" />
    </div>
    <div>
      <div className="h-7 w-24 bg-gray-200 dark:bg-slate-800 rounded mt-1" />
      <div className="h-4 w-28 bg-gray-100 dark:bg-slate-800/60 rounded mt-2" />
      <div className="h-3 w-20 bg-gray-100 dark:bg-slate-800/60 rounded mt-1.5" />
    </div>
  </div>
);

export function Dashboard() {
  const { todaySales, todayExpenses, todayTransactions, lowStockItems, activeLocation, sales, expenses, isAdmin, isVendor, currentUser, carts, notifications, dataReady } = useApp();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(false);
  const [showAnalyticsFormulas, setShowAnalyticsFormulas] = useState(false);

  // Performance toggles for heavy visual charts
  const [showSkuPie, setShowSkuPie] = useState<boolean>(() => {
    try {
      return localStorage.getItem("dashboard_show_sku_pie") !== "false";
    } catch {
      return true;
    }
  });
  const [showSalesTrend, setShowSalesTrend] = useState<boolean>(() => {
    try {
      return localStorage.getItem("dashboard_show_sales_trend") !== "false";
    } catch {
      return true;
    }
  });
  const [showBestSelling, setShowBestSelling] = useState<boolean>(() => {
    try {
      return localStorage.getItem("dashboard_show_best_selling") !== "false";
    } catch {
      return true;
    }
  });

  const toggleSkuPie = () => {
    setShowSkuPie((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dashboard_show_sku_pie", String(next));
      } catch {}
      return next;
    });
  };

  const toggleSalesTrend = () => {
    setShowSalesTrend((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dashboard_show_sales_trend", String(next));
      } catch {}
      return next;
    });
  };

  const toggleBestSelling = () => {
    setShowBestSelling((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dashboard_show_best_selling", String(next));
      } catch {}
      return next;
    });
  };

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(darkMode);
    const handleDarkModeChange = (e: any) => {
      setIsDark(e.detail.isDark);
    };
    window.addEventListener('darkModeChange', handleDarkModeChange);
    return () => window.removeEventListener('darkModeChange', handleDarkModeChange);
  }, []);

  const dateOnly = (value?: string) => (value || "").split("T")[0];
  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => formatDateKey(today), [today]);

  const netProfit = todaySales - todayExpenses;
  const yesterdayStr = useMemo(() => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return formatDateKey(yesterday);
  }, []);

  const yesterdaySales = useMemo(() => {
    return sales
      .filter((s) => dateOnly(s.date) === yesterdayStr)
      .reduce((sum, s) => sum + s.total, 0);
  }, [sales, yesterdayStr]);

  const salesTrendPercent = yesterdaySales > 0 ? Math.round(((todaySales - yesterdaySales) / yesterdaySales) * 100) : 0;
  const salesTrend = Math.abs(salesTrendPercent);
  const isSalesUp = salesTrendPercent >= 0;

  // Prefer app-wide notifications (socket-driven) for Recent Activity. Fallback to local aggregation.
  const recentActivity = useMemo(() => {
    if (notifications && notifications.length > 0) {
      return notifications.slice(0, 8).map((n) => {
        const lowerText = String(n.text || "").toLowerCase();
        const isOffline = lowerText.includes("offline");
        let activityType = "info";

        if (isOffline) {
          activityType = "offline";
        } else if (n.type === "location") {
          activityType = "location";
        } else if (n.type === "danger" || (n.type === "inventory" && lowerText.includes("low"))) {
          activityType = "alert";
        } else if (n.type === "inventory") {
          activityType = "inventory";
        } else if (n.type === "sales") {
          activityType = "sale";
        }

        return {
          id: n.id,
          type: activityType,
          text: n.text,
          amount: "",
          time: n.time ? new Date(n.time).toLocaleString() : "Now",
          positive: n.type === "sales",
        };
      });
    }
    return [
      ...todayTransactions.slice(0, 5).map((t) => ({
        id: `sale-${t.id}`,
        type: "sale" as const,
        text: `${t.product} — ${t.quantity} pcs sold`,
        amount: `+₱${t.total}`,
        time: "Today",
        positive: true,
      })),
      ...lowStockItems.slice(0, 3).map((item) => ({
        id: `stock-${item.id}`,
        type: "alert" as const,
        text: `${item.name} is running low`,
        amount: `${item.currentStock} left`,
        time: "Alert",
        positive: false,
      })),
    ].slice(0, 8);
  }, [notifications, todayTransactions, lowStockItems]);

  const { salesAgg, liveChartData } = useMemo(() => {
    const agg: Record<string, number> = {};
    for (let i = 0; i < sales.length; i++) {
      const day = dateOnly(sales[i].date);
      if (day) {
        agg[day] = (agg[day] || 0) + sales[i].total;
      }
    }
    const curDate = new Date();
    const lastDates = Array.from({ length: 10 }).map((_, i) => {
      const d = new Date(curDate);
      d.setDate(curDate.getDate() - (9 - i));
      return formatDateKey(d);
    });
    const chart = lastDates.map((d) => ({
      date: new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      sales: agg[d] || 0,
    }));
    return { salesAgg: agg, liveChartData: chart };
  }, [sales]);

  const { productSales, liveBestSelling, productPieData } = useMemo(() => {
    const pSales: Record<string, number> = {};
    for (let i = 0; i < sales.length; i++) {
      const p = sales[i].product;
      if (p) {
        pSales[p] = (pSales[p] || 0) + sales[i].quantity;
      }
    }
    const bestSelling = Object.entries(pSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([product, sold]) => ({ product, sold }));

    const totalProductQty = Object.values(pSales).reduce((sum, q) => sum + q, 0) || 1;
    const productPalette = ["#f97316", "#ef4444", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b"];
    const pie = Object.entries(pSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, value], idx) => {
        const percentage = ((value / totalProductQty) * 100).toFixed(1);
        return {
          name,
          value,
          percentage: `${percentage}%`,
          color: productPalette[idx % productPalette.length],
        };
      });

    return { productSales: pSales, liveBestSelling: bestSelling, productPieData: pie };
  }, [sales]);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCart, setSelectedCart] = useState<any | null>(null);
  const [pieView, setPieView] = useState<"sku" | "expenses">("sku");
  const [dateRange, setDateRange] = useState<"today" | "7days" | "30days" | "custom">("today");
  const [customStartDate, setCustomStartDate] = useState<string>("");
  const [customEndDate, setCustomEndDate] = useState<string>("");

  const getDaysAgoStr = (days: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - 1));
    return formatDateKey(d);
  };
  const sevenDaysAgoStr = getDaysAgoStr(7);
  const thirtyDaysAgoStr = getDaysAgoStr(30);

  const filteredSalesTxns = useMemo(() => {
    return sales.filter((s) => {
      const d = dateOnly(s.date);
      if (!d) return false;
      if (dateRange === "today") return d === todayStr;
      if (dateRange === "7days") return d >= sevenDaysAgoStr && d <= todayStr;
      if (dateRange === "30days") return d >= thirtyDaysAgoStr && d <= todayStr;
      if (dateRange === "custom") {
        const matchFrom = !customStartDate || d >= customStartDate;
        const matchTo = !customEndDate || d <= customEndDate;
        return matchFrom && matchTo;
      }
      return true;
    });
  }, [sales, dateRange, todayStr, sevenDaysAgoStr, thirtyDaysAgoStr, customStartDate, customEndDate]);

  const filteredExpensesTxns = useMemo(() => {
    return expenses.filter((e) => {
      const d = dateOnly(e.date);
      if (!d) return false;
      if (dateRange === "today") return d === todayStr;
      if (dateRange === "7days") return d >= sevenDaysAgoStr && d <= todayStr;
      if (dateRange === "30days") return d >= thirtyDaysAgoStr && d <= todayStr;
      if (dateRange === "custom") {
        const matchFrom = !customStartDate || d >= customStartDate;
        const matchTo = !customEndDate || d <= customEndDate;
        return matchFrom && matchTo;
      }
      return true;
    });
  }, [expenses, dateRange, todayStr, sevenDaysAgoStr, thirtyDaysAgoStr, customStartDate, customEndDate]);

  const periodSales = filteredSalesTxns.reduce((sum, s) => sum + s.total, 0);
  const periodExpenses = filteredExpensesTxns.reduce((sum, e) => sum + e.amount, 0);
  const periodDamagedGoodsLoss = useMemo(() => {
    return filteredExpensesTxns
      .filter((e) => e.category === "Damaged / Expired Goods" || e.description?.toLowerCase().includes("expired") || e.description?.toLowerCase().includes("damage"))
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
  }, [filteredExpensesTxns]);
  const periodNetProfit = periodSales - periodExpenses;

  const expensePieData = useMemo(() => {
    const expensesByCategory: Record<string, number> = {};
    const currentMonthKey = formatDateKey(new Date()).slice(0, 7);
    expenses
      .filter((e) => dateOnly(e.date).startsWith(currentMonthKey))
      .forEach((e) => { expensesByCategory[e.category] = (expensesByCategory[e.category] || 0) + e.amount; });
    const colorPalette = ["#f97316", "#ef4444", "#10b981", "#3b82f6", "#a78bfa"];
    return Object.entries(expensesByCategory).map(([name, value], idx) => ({
      name,
      value,
      percentage: `₱${value.toLocaleString()}`,
      color: colorPalette[idx % colorPalette.length],
    }));
  }, [expenses]);
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Dashboard</h2>
          <p className="text-sm text-gray-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} · {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'}, {currentUser?.name ? currentUser.name.split(" ")[0] : "User"}!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <>
              {/* Date Range Filter Switching (TC-0071) */}
              <div className="flex items-center p-0.5 rounded-lg border border-gray-200 dark:border-slate-800 bg-gray-100 dark:bg-slate-800/80 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setDateRange("today")}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    dateRange === "today"
                      ? isDark ? "bg-slate-900 text-orange-400 font-semibold" : "bg-white text-orange-600 font-semibold"
                      : isDark ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setDateRange("7days")}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    dateRange === "7days"
                      ? isDark ? "bg-slate-900 text-orange-400 font-semibold" : "bg-white text-orange-600 font-semibold"
                      : isDark ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  onClick={() => setDateRange("30days")}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    dateRange === "30days"
                      ? isDark ? "bg-slate-900 text-orange-400 font-semibold" : "bg-white text-orange-600 font-semibold"
                      : isDark ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  30 Days
                </button>
                <button
                  type="button"
                  onClick={() => setDateRange("custom")}
                  className={`px-3 py-1.5 rounded-md transition-colors ${
                    dateRange === "custom"
                      ? isDark ? "bg-slate-900 text-orange-400 font-semibold" : "bg-white text-orange-600 font-semibold"
                      : isDark ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  Custom
                </button>
              </div>

              {dateRange === "custom" && (
                <div className="flex items-center gap-2 p-1 rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs shadow-xs">
                  <span className="text-gray-400 pl-1 font-medium">From:</span>
                  <input
                    type="date"
                    value={customStartDate}
                    onChange={(e) => setCustomStartDate(e.target.value)}
                    className="bg-transparent border border-gray-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-gray-700 dark:text-gray-200"
                  />
                  <span className="text-gray-400 font-medium">To:</span>
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    className="bg-transparent border border-gray-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-xs text-gray-700 dark:text-gray-200"
                  />
                </div>
              )}

              <div className={`flex items-center gap-2 px-3 py-1.5 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-emerald-50 border-emerald-200'} border rounded-lg`}>
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span className={`text-xs font-medium ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>Live Data Active</span>
              </div>
            </>
          )}
          {isVendor && (
            <div className={`flex items-center gap-2 px-3 py-1.5 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-blue-50 border-blue-200'} border rounded-lg`}>
              <ShoppingBag className={`w-3.5 h-3.5 ${isDark ? 'text-blue-400' : 'text-blue-500'}`} />
              <span className={`text-xs font-medium ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>Vendor View</span>
            </div>
          )}
        </div>
      </div>

      {isVendor && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'} rounded-xl p-4 sm:p-5 border`}>
              <div className={`w-9 h-9 sm:w-10 sm:h-10 ${isDark ? 'bg-blue-600' : 'bg-blue-500'} rounded-lg flex items-center justify-center mb-3`}>
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <p className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>₱{todaySales.toLocaleString()}</p>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'} mt-0.5`}>Today's Sales</p>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>{todayTransactions.length} transactions recorded</p>
            </div>
            <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'} rounded-xl p-4 sm:p-5 border`}>
              <div className={`w-9 h-9 sm:w-10 sm:h-10 ${isDark ? 'bg-orange-600' : 'bg-orange-500'} rounded-lg flex items-center justify-center mb-3`}>
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <p className={`text-xl sm:text-2xl font-bold ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>{todayTransactions.length}</p>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'} mt-0.5`}>Transactions</p>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>Served today</p>
            </div>
            <div className={`${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'} rounded-xl p-4 sm:p-5 border`}>
              <div className={`w-9 h-9 sm:w-10 sm:h-10 ${isDark ? 'bg-purple-600' : 'bg-purple-500'} rounded-lg flex items-center justify-center mb-3`}>
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
              <p className={`text-sm font-bold truncate ${isDark ? 'text-purple-400' : 'text-purple-700'} mt-1 leading-tight`} title={activeLocation?.location ?? "Not set"}>{activeLocation?.location ?? "Not set"}</p>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'} mt-0.5`}>Current Location</p>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>Tap to update</p>
            </div>
          </div>

          {/* Vendor Recent Transactions */}
          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">Today's Transactions</h3>
              <button onClick={() => navigate("/sales")} className="text-xs text-blue-500 hover:text-blue-600 font-medium">
                Record Sale →
              </button>
            </div>
            {todayTransactions.length === 0 ? (
              <div className="text-center py-10">
                <ShoppingCart className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No sales recorded yet today</p>
                <button onClick={() => navigate("/sales")} className="mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
                  + New Transaction
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTransactions.slice(0, 8).map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className={`w-8 h-8 flex-shrink-0 ${isDark ? 'bg-slate-800' : 'bg-blue-50'} rounded-lg flex items-center justify-center`}>
                        <ShoppingCart className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{t.product}</p>
                        <p className="text-xs text-gray-400">{t.quantity} pcs · {t.paymentType}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-green-600 flex-shrink-0">+₱{t.total}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-slate-800">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Total</span>
                  <span className="text-sm font-bold text-blue-600">₱{todaySales.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

        </>
      )}

      {/* ===== ADMIN VIEW ===== */}
      {isAdmin && (
        <>
          <div className="flex flex-col lg:flex-row gap-5 items-stretch">
            {/* Summary Cards */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4">
              {dataReady ? (
                <>
                  <StatCard
                    title={dateRange === "custom" ? "Custom Range Sales" : dateRange === "today" ? "Today's Sales" : dateRange === "7days" ? "7-Day Sales" : "30-Day Sales"}
                    value={`₱${periodSales.toLocaleString()}`}
                    subtitle={`${filteredSalesTxns.length} transactions`}
                    icon={ShoppingBag}
                    color="bg-orange-500"
                    trend={salesTrend > 0 ? { value: `${salesTrend}%`, up: todaySales >= yesterdaySales } : undefined}
                    onClick={() => navigate("/sales")}
                    isDark={isDark}
                  />
                  <StatCard
                    title={dateRange === "custom" ? "Custom Range Expenses" : dateRange === "today" ? "Total Expenses" : dateRange === "7days" ? "7-Day Expenses" : "30-Day Expenses"}
                    value={`₱${periodExpenses.toLocaleString()}`}
                    subtitle={periodDamagedGoodsLoss > 0 ? `Includes ₱${periodDamagedGoodsLoss.toLocaleString()} damage loss` : `${filteredExpensesTxns.length} expense records`}
                    icon={Receipt}
                    color="bg-red-500"
                    onClick={() => navigate("/expenses")}
                    isDark={isDark}
                  />
                  <StatCard
                    title={dateRange === "custom" ? "Custom Net Profit" : "Net Profit"}
                    value={`${periodNetProfit >= 0 ? "+" : ""}₱${periodNetProfit.toLocaleString()}`}
                    subtitle={periodDamagedGoodsLoss > 0 ? `Sales - Costs (₱${periodDamagedGoodsLoss.toLocaleString()} damaged)` : "Sales - Expenses"}
                    icon={TrendingUp}
                    color={periodNetProfit >= 0 ? "bg-green-500" : "bg-red-500"}
                    trend={periodNetProfit >= 0 ? { value: dateRange === "custom" ? "Net Gain" : dateRange === "today" ? "Today" : dateRange === "7days" ? "7 Days" : "30 Days", up: true } : { value: "Loss", up: false }}
                    isDark={isDark}
                  />
                  <StatCard
                    title="Low Stock Items"
                    value={`${lowStockItems.length}`}
                    subtitle={lowStockItems.length > 0 ? "Need restocking" : "All good!"}
                    icon={AlertTriangle}
                    color={lowStockItems.length > 0 ? "bg-yellow-500" : "bg-green-500"}
                    onClick={() => navigate("/inventory")}
                    isDark={isDark}
                  />
                </>
              ) : (
                <><SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard /></>
              )}
            </div>

            {/* Cart tracker summary instead of local admin GPS */}
            <div className="w-full lg:w-[340px] bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200 dark:border-slate-800 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-white">Cart Tracker</h3>
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 rounded-full">
                    {(carts || []).length} carts
                  </span>
                </div>
                <button
                  onClick={() => navigate("/location")}
                  className="text-xs text-orange-600 dark:text-orange-400 hover:underline font-medium"
                >
                  Live Map →
                </button>
              </div>
              <div className="space-y-2.5 h-[230px] overflow-y-auto pr-1">
                { (carts && carts.length > 0) ? (
                  carts.map((c: any) => {
                    const isOnline = isCartOnline(c);
                    const locationLabel = c.lastLocation?.location && c.lastLocation.location !== "Offline" 
                      ? c.lastLocation.location 
                      : (isOnline ? "Active on Route" : "Depot / Offline");

                    return (
                      <div key={c.vendorId} className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/80 dark:bg-slate-950/60 p-3 flex flex-col justify-between gap-1.5 hover:border-orange-200 dark:hover:border-orange-900/50 transition-colors">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800 dark:text-white truncate" title={c.vendorName}>
                            {c.vendorName}
                          </p>
                          <span
                            className={`inline-flex items-center justify-center gap-1.5 w-[72px] px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap text-center ${
                              isOnline 
                                ? isDark ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/60" : "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                                : isDark ? "bg-slate-800 text-gray-400 border border-slate-700" : "bg-gray-100 text-gray-500 border border-gray-200"
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? "bg-emerald-500 animate-pulse" : "bg-gray-400"}`} />
                            {isOnline ? "Online" : "Offline"}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 gap-2">
                          <span className="truncate max-w-[170px]" title={locationLabel}>
                            {locationLabel}
                          </span>
                          <span className="font-mono text-[11px] whitespace-nowrap">
                            { (c.path || []).length } pts
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-gray-100 dark:border-slate-800/80 mt-0.5">
                          <p className="text-[10px] text-gray-400 truncate max-w-[155px]" title={c.lastLocation?.updatedAt ? `Last seen: ${formatCartLastSeen(c.lastLocation.updatedAt)}` : '—'}>
                            {c.lastLocation?.updatedAt ? `Last seen: ${formatCartLastSeen(c.lastLocation.updatedAt)}` : 'No GPS update'}
                          </p>
                          <div className="flex gap-1.5 items-center whitespace-nowrap">
                            <button 
                              onClick={() => { setSelectedCart(c); setModalOpen(true); }} 
                              className="px-2 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 hover:bg-orange-100 dark:hover:bg-orange-900/40 border border-orange-200 dark:border-orange-800/60 rounded-md transition-colors"
                            >
                              Route
                            </button>
                            <button 
                              onClick={() => { setSelectedCart(c); setModalOpen(true); }} 
                              className="px-2 py-0.5 text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-800/60 rounded-md transition-colors"
                            >
                              Txns
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-gray-400">No carts registered</p>
                )}
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Daily Sales Trend */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Daily Sales Trend</h3>
                  <p className="text-xs text-gray-400">Last 10 calendar days</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-orange-500 font-medium bg-orange-50 dark:bg-orange-950/40 px-2.5 py-1 rounded-full border border-orange-200/60 dark:border-orange-900/50">
                    <Zap className="w-3 h-3" />
                    Live
                  </div>
                  <button
                    type="button"
                    onClick={toggleSalesTrend}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                    title={showSalesTrend ? "Hide chart to reduce system lag" : "View chart"}
                  >
                    {showSalesTrend ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showSalesTrend ? "Hide" : "View"}</span>
                  </button>
                </div>
              </div>
              {!showSalesTrend ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50/80 dark:bg-slate-950/60 border border-gray-100 dark:border-slate-800 text-xs">
                  <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium truncate">
                    Sales trend line chart hidden ({sales.length} records in memory)
                  </span>
                  <button
                    type="button"
                    onClick={toggleSalesTrend}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline shrink-0 ml-2"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Show</span>
                  </button>
                </div>
              ) : liveChartData.length === 0 ? (
                <div className="flex items-center justify-center h-[200px] text-gray-400 text-sm">
                  No sales data yet. Record sales to see trends.
                </div>
              ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={liveChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${v}`} />
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                    formatter={(val) => [`₱${Number(val).toLocaleString()}`, "Sales"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#f97316"
                    strokeWidth={2.5}
                    dot={{ fill: "#f97316", r: 4 }}
                    activeDot={{ r: 6, fill: "#ea580c" }}
                  />
                </LineChart>
              </ResponsiveContainer>
              )}
            </div>

            {/* Product Popularity & Expense Breakdown Pie Chart (TC-0070) */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base">
                    {pieView === "sku" ? "Product SKU Share" : "Expense Breakdown"}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {pieView === "sku" ? "Volume share (% per SKU)" : "Current month costs"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="flex items-center bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setPieView("sku")}
                      className={`px-2 py-1 rounded-md font-medium whitespace-nowrap text-xs transition-all ${
                        pieView === "sku"
                          ? "bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs"
                          : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                      }`}
                    >
                      SKU
                    </button>
                    <button
                      type="button"
                      onClick={() => setPieView("expenses")}
                      className={`px-2 py-1 rounded-md font-medium whitespace-nowrap text-xs transition-all ${
                        pieView === "expenses"
                          ? "bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs"
                          : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
                      }`}
                    >
                      Expenses
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={toggleSkuPie}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-slate-800 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap"
                    title={showSkuPie ? "Hide chart" : "View chart"}
                  >
                    {showSkuPie ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showSkuPie ? "Hide" : "View"}</span>
                  </button>
                </div>
              </div>

              {!showSkuPie ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50/80 dark:bg-slate-950/60 border border-gray-100 dark:border-slate-800 text-xs mt-1">
                  <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium truncate">
                    Chart hidden ({pieView === "sku" ? `${productPieData.length} SKUs` : `${expensePieData.length} categories`} tracked)
                  </span>
                  <button
                    type="button"
                    onClick={toggleSkuPie}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline shrink-0 ml-2"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Show</span>
                  </button>
                </div>
              ) : ((pieView === "sku" ? productPieData : expensePieData).length === 0) ? (
                <div className="flex items-center justify-center h-[200px] text-gray-400 text-sm">
                  No data recorded yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={pieView === "sku" ? productPieData : expensePieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {(pieView === "sku" ? productPieData : expensePieData).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                        fontSize: 12,
                        backgroundColor: isDark ? "#1e293b" : "#ffffff",
                        color: isDark ? "#f1f5f9" : "#1f2937",
                      }}
                      formatter={(val, _name, item: any) => [
                        pieView === "sku"
                          ? `${val} pcs (${item?.payload?.percentage || ''})`
                          : `₱${Number(val).toLocaleString()}`,
                        pieView === "sku" ? "Volume Share" : "Amount",
                      ]}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Best-selling Products */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Best-Selling Products</h3>
                  <p className="text-xs text-gray-400">All-time units sold</p>
                </div>
                <button
                  type="button"
                  onClick={toggleBestSelling}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                  title={showBestSelling ? "Hide chart to reduce system lag" : "View chart"}
                >
                  {showBestSelling ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showBestSelling ? "Hide" : "View"}</span>
                </button>
              </div>
              {!showBestSelling ? (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50/80 dark:bg-slate-950/60 border border-gray-100 dark:border-slate-800 text-xs">
                  <span className="text-[11px] text-gray-500 dark:text-gray-400 font-medium truncate">
                    Best-selling product bar chart hidden ({liveBestSelling.length} items ranked)
                  </span>
                  <button
                    type="button"
                    onClick={toggleBestSelling}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-600 dark:text-orange-400 hover:underline shrink-0 ml-2"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Show</span>
                  </button>
                </div>
              ) : liveBestSelling.length === 0 ? (
                <div className="flex items-center justify-center h-[180px] text-gray-400 text-sm">
                  No product sales yet.
                </div>
              ) : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={liveBestSelling} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                  <YAxis dataKey="product" type="category" tick={{ fontSize: 10, fill: "#9ca3af" }} width={80} />
                  <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12 }}
                    formatter={(val) => [`${val} pcs`, "Sold"]}
                  />
                  <Bar dataKey="sold" fill="#f97316" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
              )}
            </div>

            {/* Activity Feed */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-800 dark:text-white">Recent Activity</h3>
                  <p className="text-xs text-gray-400">Latest transactions & alerts</p>
                </div>
              </div>
              {recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                  <p className="text-sm text-gray-400">No activity today yet</p>
                  <button
                    onClick={() => navigate("/sales")}
                    className="mt-2 text-xs text-orange-500 hover:text-orange-600 font-medium"
                  >
                    Record a sale →
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {recentActivity.map((a) => {
                    let containerClass = "bg-gray-50 dark:bg-slate-950";
                    let iconBgClass = "bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300";
                    let IconComponent = Clock;

                    if (a.type === "location") {
                      containerClass = "bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100/60 dark:border-blue-900/30";
                      iconBgClass = "bg-blue-100 dark:bg-blue-900/60 text-blue-600 dark:text-blue-400";
                      IconComponent = MapPin;
                    } else if (a.type === "offline") {
                      containerClass = "bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40";
                      iconBgClass = "bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400";
                      IconComponent = WifiOff;
                    } else if (a.type === "alert") {
                      containerClass = "bg-red-50/70 dark:bg-red-950/20 border border-red-200/60 dark:border-red-900/40";
                      iconBgClass = "bg-red-100 dark:bg-red-900/60 text-red-500 dark:text-red-400";
                      IconComponent = AlertTriangle;
                    } else if (a.type === "sale") {
                      containerClass = "bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100/50 dark:border-emerald-900/30";
                      iconBgClass = "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400";
                      IconComponent = ShoppingCart;
                    } else if (a.type === "inventory") {
                      containerClass = "bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30";
                      iconBgClass = "bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400";
                      IconComponent = Package;
                    }

                    return (
                      <div key={a.id} className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${containerClass}`}>
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${iconBgClass}`}>
                          <IconComponent className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate">{a.text}</p>
                          <p className="text-[11px] text-gray-400 dark:text-gray-500">{a.time}</p>
                        </div>
                        {a.amount ? (
                          <span className={`text-xs font-semibold flex-shrink-0 ${a.positive ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}>
                            {a.amount}
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className={`${isDark ? 'bg-rose-950/40 border-rose-900/60' : 'bg-rose-50/70 border-rose-200'} border rounded-xl p-4`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <AlertTriangle className={`w-4 h-4 ${isDark ? 'text-red-400' : 'text-red-500'}`} />
                  <h3 className={`font-semibold ${isDark ? 'text-red-300' : 'text-red-700'} text-sm`}>Low Stock Alert — Immediate Restocking Needed</h3>
                </div>
                <button
                  onClick={() => navigate("/inventory")}
                  className={`text-xs ${isDark ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'} font-medium`}
                >
                  Manage Inventory →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                {lowStockItems.map((item) => (
                  <div key={item.id} className={`${isDark ? 'bg-slate-800 border-red-900' : 'bg-white border-red-100'} rounded-xl px-3 py-2.5 border`}>
                    <p className={`text-sm font-medium truncate ${isDark ? 'text-gray-200' : 'text-gray-700'}`} title={item.name}>{item.name}</p>
                    <div className={`mt-1.5 h-1.5 ${isDark ? 'bg-slate-700' : 'bg-gray-100'} rounded-full overflow-hidden`}>
                      {(() => {
                        const bar = getStockBarMeta(item);
                        return (
                          <div
                            className={`h-full rounded-full transition-all ${bar.color}`}
                            style={{ width: `${bar.width}%` }}
                          />
                        );
                      })()}
                    </div>
                    <p className={`text-xs ${isDark ? 'text-red-400' : 'text-red-500'} mt-1`}>{item.currentStock} / {item.beginningStock} {item.unit}</p>
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-400'}`}>Reorder at {item.reorderLevel}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-gray-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-white">Analytics Calculation Reference</h3>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Dashboard metric formulas</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAnalyticsFormulas((prev) => !prev)}
                className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-xs font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                {showAnalyticsFormulas ? "Hide" : "Show"}
              </button>
            </div>
            {showAnalyticsFormulas && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                {[
                  { title: "Today's Sales", formula: "todaySales = sum(s.total where saleDate = today)" },
                  { title: "Today's Expenses", formula: "todayExpenses = sum(e.amount where expenseDate = today)" },
                  { title: "Net Profit", formula: "netProfit = todaySales - todayExpenses" },
                  { title: "Sales Trend (%)", formula: "((todaySales - yesterdaySales) / yesterdaySales) * 100" },
                  { title: "Low Stock Count", formula: "count(items where currentStock <= max(reorderLevel, beginningStock * 15%))" },
                  { title: "Daily Sales Trend Chart", formula: "perDaySales[d] = sum(s.total where saleDate = d), last 10 days" },
                  { title: "Best-Selling Products", formula: "unitsSold[product] = sum(s.quantity), sorted descending" },
                  { title: "Expense Breakdown", formula: "categoryTotal[c] = sum(e.amount where expenseMonth = currentMonth and e.category = c)" },
                ].map((row) => (
                  <div key={row.title} className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 p-3">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white">{row.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-mono break-all">{row.formula}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedCart && (
            <CartRouteModal open={modalOpen} onClose={() => { setModalOpen(false); setSelectedCart(null); }} cart={selectedCart} sales={sales} />
          )}
        </>
      )}
    </div>
  );
}
