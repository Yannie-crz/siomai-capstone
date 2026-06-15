import { useEffect, useRef, useState } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { FileText, Download, Calendar, TrendingUp, TrendingDown, DollarSign, Printer, ChefHat } from "lucide-react";
import { useApp } from "../context/AppContext";
import { AccessDenied } from "../components/AccessDenied";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const weeklyData = []; // will be generated dynamically

const monthlyData = []; // will be generated dynamically

type ReportType = "daily" | "weekly" | "monthly";

type ConsumablesSummary = {
  dispatchCount: number;
  recordCount: number;
  totalUsedCost: number;
  totalUsedQty: number;
};

type ConsumablesByItem = {
  itemName: string;
  itemCategory?: string;
  unit: string;
  totalOut: number;
  totalReturned: number;
  totalUsed: number;
  totalUsedCost: number;
  dispatchCount: number;
};

type ConsumablesByDay = {
  date: string;
  dispatchCount: number;
  totalUsedCost: number;
  totalUsedQty: number;
};

type ConsumablesRecord = {
  dispatchId: number;
  itemId: number;
  dispatchDate: string;
  dispatchTime?: string;
  status: string;
  vendorName?: string | null;
  cartName?: string | null;
  itemName: string;
  unit: string;
  unitPrice: number;
  quantityOut: number;
  quantityReturned: number;
  quantityUsed: number;
  usedCost: number;
};

type ConsumablesReportData = {
  summary: ConsumablesSummary;
  byItem: ConsumablesByItem[];
  byDay: ConsumablesByDay[];
  records: ConsumablesRecord[];
};

const EMPTY_CONSUMABLES_REPORT: ConsumablesReportData = {
  summary: {
    dispatchCount: 0,
    recordCount: 0,
    totalUsedCost: 0,
    totalUsedQty: 0,
  },
  byItem: [],
  byDay: [],
  records: [],
};

export function Reports() {
  const [reportType, setReportType] = useState<ReportType>("daily");
  const printRef = useRef<HTMLDivElement>(null);
  const { sales, expenses, isAdmin } = useApp();
  const [consumablesReport, setConsumablesReport] = useState<ConsumablesReportData>(EMPTY_CONSUMABLES_REPORT);
  const [consumablesLoading, setConsumablesLoading] = useState(true);
  const [consumablesError, setConsumablesError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [showReportFormulas, setShowReportFormulas] = useState(false);
  const [mobileView, setMobileView] = useState<"cards" | "table">(() => {
    if (typeof window === "undefined") return "cards";
    return (localStorage.getItem("bcd_mobile_view") as "cards" | "table") || "cards";
  });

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
    localStorage.setItem("bcd_mobile_view", mobileView);
  }, [mobileView]);

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();
    let mounted = true;

    const fetchConsumables = async () => {
      setConsumablesLoading(true);
      setConsumablesError(null);
      try {
        const res = await fetch(`${API_BASE}/api/reports/consumables`, {
          credentials: "include",
          signal: controller.signal,
        });

        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload?.error || `Failed to load consumables report (${res.status})`);
        }

        const data = await res.json();
        if (mounted) {
          setConsumablesReport({
            summary: data?.summary || EMPTY_CONSUMABLES_REPORT.summary,
            byItem: Array.isArray(data?.byItem) ? data.byItem : [],
            byDay: Array.isArray(data?.byDay) ? data.byDay : [],
            records: Array.isArray(data?.records) ? data.records : [],
          });
        }
      } catch (err: any) {
        if (err?.name === "AbortError") return;
        if (mounted) {
          setConsumablesError(err?.message || "Failed to load consumables report");
          setConsumablesReport(EMPTY_CONSUMABLES_REPORT);
        }
      } finally {
        if (mounted) setConsumablesLoading(false);
      }
    };

    fetchConsumables();

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [isAdmin]);

  if (!isAdmin) return <AccessDenied pageName="Reports" />;

  const cleanSales = sales.filter((s) => {
    const product = String(s.product || "").trim();
    const date = s.date ? new Date(s.date).getTime() : NaN;
    return Boolean(product) && Number.isFinite(date) && Number.isFinite(Number(s.total)) && Number(s.total) >= 0;
  });
  const cleanExpenses = expenses.filter((e) => {
    const date = e.date ? new Date(e.date).getTime() : NaN;
    return Number.isFinite(date) && Number.isFinite(Number(e.amount)) && Number(e.amount) >= 0;
  });

  // Build daily aggregates from real sales/expenses data (last 10 days)
  const getLabel = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const days = 10;
  const dayMapSales: Record<string, number> = {};
  const dayMapExpenses: Record<string, number> = {};
  cleanSales.forEach((s) => {
    const key = s.date.split('T')[0];  // Extract date-only key
    dayMapSales[key] = (dayMapSales[key] || 0) + s.total;
  });
  cleanExpenses.forEach((e) => {
    const key = e.date.split('T')[0];  // Extract date-only key
    dayMapExpenses[key] = (dayMapExpenses[key] || 0) + e.amount;
  });
  const today = new Date();
  const enrichedDailyData = Array.from({ length: days }).map((_, i) => {
    const d = new Date();
    d.setDate(today.getDate() - (days - 1 - i));
    const key = d.toISOString().split("T")[0];
    return { date: getLabel(d), sales: Math.round(dayMapSales[key] || 0), expenses: Math.round(dayMapExpenses[key] || 0), label: getLabel(d) };
  });
  const liveDaily = enrichedDailyData;

  // Generate live weekly data from last 4 weeks of sales/expenses
  const liveWeekly = Array.from({ length: 4 }).map((_, weekIdx) => {
    let weekSales = 0;
    let weekExpenses = 0;
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const d = new Date();
      d.setDate(today.getDate() - (3 - weekIdx) * 7 - dayOffset);
      const key = d.toISOString().split("T")[0];
      weekSales += dayMapSales[key] || 0;
      weekExpenses += dayMapExpenses[key] || 0;
    }
    return { week: `Week ${weekIdx + 1}`, sales: Math.round(weekSales), expenses: Math.round(weekExpenses), label: `Week ${weekIdx + 1}` };
  });

  // Generate live monthly data from last 6 months (optimized: group once)
  const monthlyMapSales: Record<string, number> = {};
  const monthlyMapExpenses: Record<string, number> = {};
  cleanSales.forEach((s) => {
    const sDate = new Date(s.date);
    const monthKey = `${sDate.getFullYear()}-${String(sDate.getMonth() + 1).padStart(2, '0')}`;
    monthlyMapSales[monthKey] = (monthlyMapSales[monthKey] || 0) + s.total;
  });
  cleanExpenses.forEach((e) => {
    const eDate = new Date(e.date);
    const monthKey = `${eDate.getFullYear()}-${String(eDate.getMonth() + 1).padStart(2, '0')}`;
    monthlyMapExpenses[monthKey] = (monthlyMapExpenses[monthKey] || 0) + e.amount;
  });
  const liveMonthly = Array.from({ length: 6 }).map((_, monthIdx) => {
    const targetMonth = new Date(today.getFullYear(), today.getMonth() - (5 - monthIdx), 1);
    const monthLabel = targetMonth.toLocaleDateString("en-US", { month: "short" });
    const monthKey = `${targetMonth.getFullYear()}-${String(targetMonth.getMonth() + 1).padStart(2, '0')}`;
    return { month: monthLabel, sales: Math.round(monthlyMapSales[monthKey] || 0), expenses: Math.round(monthlyMapExpenses[monthKey] || 0), label: monthLabel };
  });

  const chartData =
    reportType === "daily" ? liveDaily
    : reportType === "weekly" ? liveWeekly
    : liveMonthly;

  const normalizeItemName = (value?: string) => String(value || "").toLowerCase();
  const consumableByItem = consumablesReport.byItem;
  const consumablesByDay = consumablesReport.byDay.map((row) => ({
    ...row,
    label: new Date(row.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  }));
  const cookingOilUsed = consumableByItem
    .filter((row) => normalizeItemName(row.itemName).includes("cooking oil"))
    .reduce((sum, row) => sum + Number(row.totalUsed || 0), 0);
  const lpgUsed = consumableByItem
    .filter((row) => {
      const key = normalizeItemName(row.itemName);
      return key.includes("lpg") || key.includes("gas tank");
    })
    .reduce((sum, row) => sum + Number(row.totalUsed || 0), 0);
  const engineOilUsed = consumableByItem
    .filter((row) => normalizeItemName(row.itemName).includes("engine oil") || normalizeItemName(row.itemName).includes("motor oil"))
    .reduce((sum, row) => sum + Number(row.totalUsed || 0), 0);

  const totalSales = chartData.reduce((s, d) => s + d.sales, 0);
  const totalExpenses = chartData.reduce((s, d) => s + (d.expenses || 0), 0);
  const grossProfit = totalSales - totalExpenses;
  const profitMargin = totalSales > 0 ? ((grossProfit / totalSales) * 100).toFixed(1) : "0.0";

  // Forecasting: compare last 7 days vs previous 7 days
  const forecastMeta = (() => {
    const last7 = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(); d.setDate(today.getDate() - i);
      return dayMapSales[d.toISOString().split('T')[0]] || 0;
    }).reduce((a, b) => a + b, 0);
    const prev7 = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(); d.setDate(today.getDate() - 7 - i);
      return dayMapSales[d.toISOString().split('T')[0]] || 0;
    }).reduce((a, b) => a + b, 0);
    const avgLast7 = last7 / 7;
    const growthPct = prev7 > 0 ? ((last7 - prev7) / prev7) * 100 : 0;
    let outcome: 'increase' | 'maintain' | 'decrease';
    let recommendation: string;
    let nextForecast: number;
    if (growthPct > 5) {
      outcome = 'increase';
      recommendation = 'Increase by 10%';
      nextForecast = avgLast7 * 1.1;
    } else if (growthPct < -5) {
      outcome = 'decrease';
      recommendation = 'Decrease';
      nextForecast = avgLast7 * 0.9;
    } else {
      outcome = 'maintain';
      recommendation = 'Maintain';
      nextForecast = avgLast7;
    }
    return { outcome, recommendation, growthPct, last7, prev7, avgLast7, nextForecast };
  })();

  // Print function — injects the printable report into a hidden window
  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const reportTitle = `BCD Siomai — ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`;
    const today = new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${reportTitle}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; color: #1f2937; padding: 32px; font-size: 13px; }
          .header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #f97316; }
          .logo { width: 48px; height: 48px; background: #f97316; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px; font-weight: bold; }
          .title { }
          .title h1 { font-size: 20px; font-weight: bold; color: #1f2937; }
          .title p { font-size: 12px; color: #6b7280; margin-top: 2px; }
          .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
          .stat-card { padding: 14px; border-radius: 10px; border: 1px solid #e5e7eb; }
          .stat-card .label { font-size: 11px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; }
          .stat-card .value { font-size: 20px; font-weight: bold; margin-top: 4px; }
          .stat-card.orange .value { color: #f97316; }
          .stat-card.red .value { color: #ef4444; }
          .stat-card.green .value { color: #22c55e; }
          .stat-card.blue .value { color: #3b82f6; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th { background: #f9fafb; text-align: left; padding: 10px 12px; font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; border-bottom: 1px solid #e5e7eb; }
          td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; font-size: 12px; }
          tfoot td { background: #fff7ed; font-weight: bold; border-top: 2px solid #fed7aa; }
          .profit-positive { color: #16a34a; }
          .profit-negative { color: #dc2626; }
          .footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af; display: flex; justify-content: space-between; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">🍜</div>
          <div class="title">
            <h1>${reportTitle}</h1>
            <p>Generated on ${today} · BCD Siomai Management System</p>
          </div>
        </div>

        <div class="stats">
          <div class="stat-card orange">
            <div class="label">Total Sales</div>
            <div class="value">₱${totalSales.toLocaleString()}</div>
          </div>
          <div class="stat-card red">
            <div class="label">Total Expenses</div>
            <div class="value">₱${totalExpenses.toLocaleString()}</div>
          </div>
          <div class="stat-card ${grossProfit >= 0 ? "green" : "red"}">
            <div class="label">Gross Profit</div>
            <div class="value ${grossProfit >= 0 ? "profit-positive" : "profit-negative"}">${grossProfit >= 0 ? "+" : ""}₱${grossProfit.toLocaleString()}</div>
          </div>
          <div class="stat-card blue">
            <div class="label">Profit Margin</div>
            <div class="value">${profitMargin}%</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th>Sales</th>
              <th>Expenses</th>
              <th>Gross Profit</th>
              <th>Margin</th>
            </tr>
          </thead>
          <tbody>
            ${chartData.map((row) => {
              const profit = row.sales - (row.expenses || 0);
              const margin = row.sales > 0 ? ((profit / row.sales) * 100).toFixed(1) : "0.0";
              return `<tr>
                <td><strong>${row.label}</strong></td>
                <td>₱${row.sales.toLocaleString()}</td>
                <td>₱${(row.expenses || 0).toLocaleString()}</td>
                <td class="${profit >= 0 ? "profit-positive" : "profit-negative"}">${profit >= 0 ? "+" : ""}₱${profit.toLocaleString()}</td>
                <td>${margin}%</td>
              </tr>`;
            }).join("")}
          </tbody>
          <tfoot>
            <tr>
              <td>TOTAL</td>
              <td>₱${totalSales.toLocaleString()}</td>
              <td>₱${totalExpenses.toLocaleString()}</td>
              <td class="${grossProfit >= 0 ? "profit-positive" : "profit-negative"}">${grossProfit >= 0 ? "+" : ""}₱${grossProfit.toLocaleString()}</td>
              <td>${profitMargin}%</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <span>BCD Siomai · Alexander De Asis · Owner</span>
          <span>Formula: Gross Profit = Total Sales − Total Expenses</span>
        </div>
      </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 500);
  };

  const handleExportCSV = () => {
    const headers = ["Period", "Sales", "Expenses", "Gross Profit", "Margin (%)"];
    const rows = chartData.map((row) => {
      const profit = row.sales - (row.expenses || 0);
      const margin = row.sales > 0 ? ((profit / row.sales) * 100).toFixed(1) : "0.0";
      return [row.label, row.sales, row.expenses || 0, profit, margin];
    });
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `siomaiCart-${reportType}-report-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Reports</h2>
          <p className="text-sm text-gray-400 dark:text-gray-500">Generate and export business performance reports</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setMobileView("cards")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                mobileView === "cards" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow" : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Cards
            </button>
            <button
              type="button"
              onClick={() => setMobileView("table")}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                mobileView === "table" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow" : "text-gray-500 dark:text-gray-400"
              }`}
            >
              Table
            </button>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-800 text-white text-sm font-medium transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print / PDF
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Report Type Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-1.5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 flex gap-1 w-fit">
        {(["daily", "weekly", "monthly"] as ReportType[]).map((type) => (
          <button
            key={type}
            onClick={() => setReportType(type)}
            className={`flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
              reportType === type ? "bg-orange-500 text-white shadow-sm dark:shadow-slate-950" : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            {type}
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Sales", value: `₱${totalSales.toLocaleString()}`, sub: `${reportType} period`, icon: TrendingUp, lightBg: "bg-orange-50", darkBg: "dark:bg-slate-800", color: "text-orange-600 dark:text-orange-400" },
          { label: "Total Expenses", value: `₱${totalExpenses.toLocaleString()}`, sub: `${reportType} period`, icon: TrendingDown, lightBg: "bg-red-50", darkBg: "dark:bg-slate-800", color: "text-red-600 dark:text-red-400" },
          { label: "Gross Profit", value: `${grossProfit >= 0 ? "+" : ""}₱${grossProfit.toLocaleString()}`, sub: "Sales − Expenses", icon: DollarSign, lightBg: grossProfit >= 0 ? "bg-green-50" : "bg-red-50", darkBg: "dark:bg-slate-800", color: grossProfit >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400" },
          { label: "Profit Margin", value: `${profitMargin}%`, sub: "Gross / Sales", icon: FileText, lightBg: "bg-blue-50", darkBg: "dark:bg-slate-800", color: "text-blue-600 dark:text-blue-400" },
        ].map((c) => (
          <div key={c.label} className={`${c.lightBg} ${c.darkBg} rounded-2xl p-4 border border-gray-100 dark:border-slate-700`}>
            <div className="flex items-center gap-2 mb-2">
              <c.icon className={`w-4 h-4 ${c.color}`} />
              <p className="text-xs text-gray-500 dark:text-gray-400">{c.label}</p>
            </div>
            <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Forecasting Card */}
      <div className={`rounded-2xl p-5 border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'} shadow-sm`}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className={`w-5 h-5 ${isDark ? 'text-orange-400' : 'text-orange-500'}`} />
          <h3 className="font-semibold text-gray-800 dark:text-white">Sales Forecast</h3>
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-medium ${isDark ? 'bg-slate-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>Based on last 14 days</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              label: 'Maintain',
              active: forecastMeta.outcome === 'maintain',
              desc: 'Sales trend is stable. Keep current stock and operations.',
              icon: '📊',
              color: forecastMeta.outcome === 'maintain'
                ? isDark ? 'border-blue-500 bg-blue-950/30' : 'border-blue-400 bg-blue-50'
                : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-gray-50',
              textColor: forecastMeta.outcome === 'maintain' ? (isDark ? 'text-blue-400' : 'text-blue-600') : (isDark ? 'text-gray-500' : 'text-gray-400'),
            },
            {
              label: 'Increase by 10%',
              active: forecastMeta.outcome === 'increase',
              desc: `Sales grew ${forecastMeta.growthPct.toFixed(1)}% vs prior week. Prepare more stock.`,
              icon: '📈',
              color: forecastMeta.outcome === 'increase'
                ? isDark ? 'border-green-500 bg-green-950/30' : 'border-green-400 bg-green-50'
                : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-gray-50',
              textColor: forecastMeta.outcome === 'increase' ? (isDark ? 'text-green-400' : 'text-green-600') : (isDark ? 'text-gray-500' : 'text-gray-400'),
            },
            {
              label: 'Decrease',
              active: forecastMeta.outcome === 'decrease',
              desc: `Sales dropped ${Math.abs(forecastMeta.growthPct).toFixed(1)}% vs prior week. Reduce dispatch quantity.`,
              icon: '📉',
              color: forecastMeta.outcome === 'decrease'
                ? isDark ? 'border-red-500 bg-red-950/30' : 'border-red-400 bg-red-50'
                : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-gray-50',
              textColor: forecastMeta.outcome === 'decrease' ? (isDark ? 'text-red-400' : 'text-red-600') : (isDark ? 'text-gray-500' : 'text-gray-400'),
            },
          ].map((o) => (
            <div key={o.label} className={`rounded-xl border-2 p-4 transition-all ${o.color} ${o.active ? 'shadow-md scale-[1.02]' : 'opacity-40'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{o.icon}</span>
                <span className={`text-sm font-semibold ${o.textColor}`}>{o.label}</span>
                {o.active && <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${isDark ? 'bg-slate-700 text-white' : 'bg-white text-gray-700 shadow-sm'}`}>Predicted</span>}
              </div>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{o.desc}</p>
            </div>
          ))}
        </div>
        <div className={`mt-4 pt-4 border-t ${isDark ? 'border-slate-800' : 'border-gray-100'} flex flex-wrap gap-6 text-sm`}>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Last 7 days</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>₱{forecastMeta.last7.toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Prev 7 days</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>₱{forecastMeta.prev7.toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Daily avg (last 7)</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>₱{Math.round(forecastMeta.avgLast7).toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Next day forecast</p>
            <p className={`font-semibold ${forecastMeta.outcome === 'increase' ? isDark ? 'text-green-400' : 'text-green-600' : forecastMeta.outcome === 'decrease' ? isDark ? 'text-red-400' : 'text-red-600' : isDark ? 'text-blue-400' : 'text-blue-600'}`}>₱{Math.round(forecastMeta.nextForecast).toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Growth vs last week</p>
            <p className={`font-semibold ${forecastMeta.growthPct >= 0 ? isDark ? 'text-green-400' : 'text-green-600' : isDark ? 'text-red-400' : 'text-red-600'}`}>{forecastMeta.growthPct >= 0 ? '+' : ''}{forecastMeta.growthPct.toFixed(1)}%</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-1 capitalize">{reportType} Sales vs Expenses</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Revenue and cost comparison</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                formatter={(val, name) => [`₱${Number(val).toLocaleString()}`, name === "sales" ? "Sales" : "Expenses"]}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: isDark ? "#d1d5db" : "#000000" }} />
              <Bar dataKey="sales" fill="#f97316" radius={[6, 6, 0, 0]} name="sales" />
              <Bar dataKey="expenses" fill="#ef4444" radius={[6, 6, 0, 0]} name="expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
          <h3 className="font-semibold text-gray-800 dark:text-white mb-1">Profit Trend</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Gross profit over time</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData.map((d) => ({ ...d, profit: d.sales - (d.expenses || 0) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                formatter={(val) => [`₱${Number(val).toLocaleString()}`, "Profit"]}
              />
              <Line type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: "#22c55e", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Consumables Report */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-white text-sm">Consumables Report (Dispatch / Return)</h3>
            <p className="text-xs text-gray-400 dark:text-gray-500">Tracks LPG, Cooking Oil, Engine Oil and other fuel consumables as used quantity</p>
          </div>
          <span className="text-xs text-gray-400 dark:text-gray-500">{consumablesReport.summary.dispatchCount} dispatches</span>
        </div>

        {consumablesLoading ? (
          <div className="px-4 py-8 text-sm text-gray-500 dark:text-gray-400">Loading consumables data...</div>
        ) : consumablesError ? (
          <div className="px-4 py-8 text-sm text-red-600">{consumablesError}</div>
        ) : consumablesReport.byItem.length === 0 ? (
          <div className="px-4 py-8 text-sm text-gray-400 dark:text-gray-500">No consumables usage data yet. Record dispatch returns to populate this report.</div>
        ) : (
          <div className="p-4 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className={`rounded-xl border ${isDark ? 'border-orange-900 bg-slate-800' : 'border-orange-100 bg-orange-50'} p-3`}>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Total Used Cost</p>
                <p className={`text-xl font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{Number(consumablesReport.summary.totalUsedCost || 0).toLocaleString()}</p>
              </div>
              <div className={`rounded-xl border ${isDark ? 'border-blue-900 bg-slate-800' : 'border-blue-100 bg-blue-50'} p-3`}>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>LPG Used</p>
                <p className={`text-xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{lpgUsed.toLocaleString()}</p>
              </div>
              <div className={`rounded-xl border ${isDark ? 'border-emerald-900 bg-slate-800' : 'border-emerald-100 bg-emerald-50'} p-3`}>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Cooking Oil Used (L)</p>
                <p className={`text-xl font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{cookingOilUsed.toLocaleString()}</p>
              </div>
              <div className={`rounded-xl border ${isDark ? 'border-indigo-900 bg-slate-800' : 'border-indigo-100 bg-indigo-50'} p-3`}>
                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Engine Oil Used (L)</p>
                <p className={`text-xl font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>{engineOilUsed.toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-gray-100 dark:border-slate-800 p-3">
                <p className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Used Cost by Consumable</p>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={consumablesReport.byItem.slice(0, 8)}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
                    <XAxis dataKey="itemName" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} interval={0} angle={-20} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${Number(v).toLocaleString()}`} />
                    <Tooltip formatter={(val: any) => [`₱${Number(val).toLocaleString()}`, "Used Cost"]} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }} />
                    <Bar dataKey="totalUsedCost" fill="#f97316" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="rounded-xl border border-gray-100 dark:border-slate-800 p-3">
                <p className="text-sm font-semibold text-gray-800 dark:text-white mb-2">Daily Consumables Cost</p>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={consumablesByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
                    <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${Number(v).toLocaleString()}`} />
                    <Tooltip formatter={(val: any) => [`₱${Number(val).toLocaleString()}`, "Used Cost"]} contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }} />
                    <Line type="monotone" dataKey="totalUsedCost" stroke="#2563eb" strokeWidth={2.5} dot={{ fill: "#2563eb", r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-slate-800">
              <table className="w-full min-w-[880px]">
                <thead>
                  <tr className="bg-gray-50 dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800">
                    {[
                      "Date",
                      "Vendor",
                      "Cart",
                      "Item",
                      "Qty Out",
                      "Returned",
                      "Used",
                      "Unit Price",
                      "Used Cost",
                    ].map((h) => (
                      <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {consumablesReport.records.slice(0, 50).map((row) => (
                    <tr key={`${row.dispatchId}-${row.itemId}`} className="hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950">
                      <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">{new Date(row.dispatchDate).toLocaleDateString()}</td>
                      <td className="px-3 py-2 text-sm text-gray-700 dark:text-gray-300">{row.vendorName || "-"}</td>
                      <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">{row.cartName || "-"}</td>
                      <td className="px-3 py-2 text-sm font-medium text-gray-800 dark:text-white">{row.itemName}</td>
                      <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">{row.quantityOut} {row.unit}</td>
                      <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">{row.quantityReturned} {row.unit}</td>
                      <td className="px-3 py-2 text-sm text-blue-600 font-semibold">{row.quantityUsed} {row.unit}</td>
                      <td className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400">₱{Number(row.unitPrice || 0).toLocaleString()}</td>
                      <td className="px-3 py-2 text-sm text-orange-600 font-semibold">₱{Number(row.usedCost || 0).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Table — this div is referenced for print */}
      <div ref={printRef} className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 overflow-hidden">
        {/* Print header (visible on screen inside table section) */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white capitalize">{reportType} Report Details</h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">Generated {new Date().toLocaleDateString("en-PH")}</p>
            </div>
          </div>
          <span className="text-xs text-gray-400 dark:text-gray-500">{chartData.length} records</span>
        </div>
        {chartData.length === 0 && mobileView === "cards" && (
          <div className="md:hidden px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
            No report data available yet.
          </div>
        )}
        {chartData.length > 0 && (
          <div className={mobileView === "cards" ? "md:hidden p-4 space-y-3" : "hidden"}>
            {chartData.map((row, idx) => {
              const profit = row.sales - (row.expenses || 0);
              const margin = row.sales > 0 ? ((profit / row.sales) * 100).toFixed(1) : "0.0";
              const isProfit = profit >= 0;
              return (
                <div key={idx} className="rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800 dark:text-white">{row.label}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{reportType} period</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      isProfit ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                    }`}>
                      {isProfit ? "Profitable" : "Loss"}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-gray-500 dark:text-gray-400">
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                      <p className="text-[11px]">Sales</p>
                      <p className="text-sm text-orange-600 font-semibold">₱{row.sales.toLocaleString()}</p>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                      <p className="text-[11px]">Expenses</p>
                      <p className="text-sm text-red-500">₱{(row.expenses || 0).toLocaleString()}</p>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                      <p className="text-[11px]">Gross Profit</p>
                      <p className={`text-sm font-semibold ${isProfit ? "text-green-600" : "text-red-600"}`}>
                        {isProfit ? "+" : ""}₱{profit.toLocaleString()}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-2">
                      <p className="text-[11px]">Margin</p>
                      <p className="text-sm text-gray-800 dark:text-white">{margin}%</p>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className={`rounded-2xl border ${isDark ? 'border-slate-700 bg-slate-800' : 'border-orange-100 bg-orange-50'} p-4`}>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>TOTAL</span>
                <span className={`text-sm font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{totalSales.toLocaleString()}</span>
              </div>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Profit margin: {profitMargin}%</p>
            </div>
          </div>
        )}
        <div className={`${mobileView === "table" ? "block" : "hidden"} md:block overflow-x-auto`}>
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800">
                {["Period", "Total Sales", "Total Expenses", "Gross Profit", "Profit Margin", "Status"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {chartData.map((row, idx) => {
                const profit = row.sales - (row.expenses || 0);
                const margin = row.sales > 0 ? ((profit / row.sales) * 100).toFixed(1) : "0.0";
                const isProfit = profit >= 0;
                return (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white">{row.label}</td>
                    <td className="px-4 py-3 text-sm text-orange-600 font-semibold">₱{row.sales.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-red-500">₱{(row.expenses || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm font-semibold">
                      <span className={isProfit ? "text-green-600" : "text-red-600"}>
                        {isProfit ? "+" : ""}₱{profit.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full w-16 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${Number(margin) >= 35 ? "bg-green-400" : Number(margin) >= 20 ? "bg-orange-400" : "bg-red-400"}`}
                            style={{ width: `${Math.min(100, Math.max(0, Number(margin)))}%` }}
                          />
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          Number(margin) >= 30 ? (isDark ? "bg-green-900 text-green-400" : "bg-green-50 text-green-600") : (isDark ? "bg-yellow-900 text-yellow-400" : "bg-yellow-50 text-yellow-600")
                        }`}>
                          {margin}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        isProfit ? (isDark ? "bg-green-900 text-green-400" : "bg-green-50 text-green-600") : (isDark ? "bg-red-900 text-red-400" : "bg-red-50 text-red-600")
                      }`}>
                        {isProfit ? "Profitable" : "Loss"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-orange-50 border-orange-100'} border-t font-semibold`}>
                <td className={`px-4 py-3 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>TOTAL</td>
                <td className={`px-4 py-3 text-sm ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>₱{totalSales.toLocaleString()}</td>
                <td className={`px-4 py-3 text-sm ${isDark ? 'text-red-400' : 'text-red-500'}`}>₱{totalExpenses.toLocaleString()}</td>
                <td className={`px-4 py-3 text-sm ${grossProfit >= 0 ? (isDark ? 'text-green-400' : 'text-green-600') : (isDark ? 'text-red-400' : 'text-red-600')}`}>
                  {grossProfit >= 0 ? "+" : ""}₱{grossProfit.toLocaleString()}
                </td>
                <td className={`px-4 py-3 text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{profitMargin}%</td>
                <td className={`px-4 py-3 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  {chartData.filter((r) => r.sales > (r.expenses || 0)).length}/{chartData.length} profitable
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className={`px-4 py-4 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-blue-50 border-blue-100'} border-t`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className={`w-3.5 h-3.5 ${isDark ? 'text-blue-400' : 'text-blue-500'} flex-shrink-0`} />
              <p className={`text-sm font-semibold ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>Reports Formula Reference</p>
            </div>
            <button
              type="button"
              onClick={() => setShowReportFormulas((prev) => !prev)}
              className={`inline-flex items-center justify-center px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isDark ? "bg-slate-900 text-blue-300 hover:bg-slate-950" : "bg-white text-blue-700 hover:bg-blue-100"
              }`}
            >
              {showReportFormulas ? "Hide" : "Show"}
            </button>
          </div>
          {showReportFormulas && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-3">
              {[
                "Data hygiene: use only valid dated rows with non-negative numeric amounts.",
                "Daily Sales(d) = sum(s.total where saleDate = d), Daily Expenses(d) = sum(e.amount where expenseDate = d)",
                "Weekly Sales = sum(last 7 daily sales), Weekly Expenses = sum(last 7 daily expenses)",
                "Monthly Sales(m) = sum(s.total where month(s.date)=m), Monthly Expenses(m) = sum(e.amount where month(e.date)=m)",
                "Total Sales = sum(row.sales), Total Expenses = sum(row.expenses)",
                "Gross Profit = Total Sales - Total Expenses",
                "Profit Margin(%) = (Gross Profit / Total Sales) * 100",
                "Row Margin(%) = ((row.sales - row.expenses) / row.sales) * 100",
                "Consumables Used Qty = quantityOut - quantityReturned",
                "Consumables Used Cost = Used Qty * Unit Price",
              ].map((line, idx) => (
                <p key={idx} className={`text-xs ${isDark ? 'text-blue-300' : 'text-blue-700'} font-mono`}>{line}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
