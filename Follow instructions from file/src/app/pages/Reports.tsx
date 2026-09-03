import { useEffect, useRef, useState, useMemo } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { FileText, Download, Calendar, TrendingUp, TrendingDown, DollarSign, Printer, ChefHat, Trophy, MapPin, Compass, Loader2, Package } from "lucide-react";
import { getQuadrantKey, getQuadrantLabel } from "../utils/quadrant";
import { useApp } from "../context/AppContext";
import { AccessDenied } from "../components/AccessDenied";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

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
  const { sales, expenses, isAdmin, carts, locationHistory, inventory } = useApp();
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [vendorPeriodFilter, setVendorPeriodFilter] = useState<"current" | "all">("current");
  const [consumablesReport, setConsumablesReport] = useState<ConsumablesReportData>(EMPTY_CONSUMABLES_REPORT);
  const [consumablesLoading, setConsumablesLoading] = useState(true);
  const [consumablesError, setConsumablesError] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [isDark, setIsDark] = useState(false);
  const [showReportFormulas, setShowReportFormulas] = useState(false);
  const [mobileView, setMobileView] = useState<"cards" | "table">(() => {
    if (typeof window === "undefined") return "cards";
    return (localStorage.getItem("bcd_mobile_view") as "cards" | "table") || "cards";
  });

  useEffect(() => {
    if (!isAdmin) return;
    fetch(`${API_BASE}/api/users`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => setUsers(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, [isAdmin]);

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
  const netProfit = totalSales - totalExpenses;
  const netMargin = totalSales > 0 ? ((netProfit / totalSales) * 100).toFixed(1) : "0.0";
  const marginNum = parseFloat(netMargin) || 0;
  const marginMeta = (() => {
    if (marginNum >= 50) {
      return {
        badgeText: "Healthy Margin",
        badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800",
        lightBg: "bg-emerald-50",
        darkBg: "dark:bg-slate-800",
        color: "text-emerald-600 dark:text-emerald-400",
      };
    }
    if (marginNum >= 30) {
      return {
        badgeText: "Moderate Margin",
        badgeClass: "bg-amber-100 text-amber-700 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800",
        lightBg: "bg-amber-50",
        darkBg: "dark:bg-slate-800",
        color: "text-amber-600 dark:text-amber-400",
      };
    }
    return {
      badgeText: "Low Margin",
      badgeClass: "bg-red-100 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-800",
      lightBg: "bg-red-50",
      darkBg: "dark:bg-slate-800",
      color: "text-red-600 dark:text-red-400",
    };
  })();

  // Top-Performing Vendor Leaderboard calculation (TC-0087)
  const vendorLeaderboard = useMemo(() => {
    const userMap: Record<number, string> = {};
    users.forEach((u) => {
      if (u?.id) userMap[u.id] = u.name;
    });

    const cartMap: Record<number, { name: string; vendorName?: string }> = {};
    carts.forEach((c) => {
      if (c?.id) cartMap[c.id] = { name: c.name, vendorName: c.vendorName };
    });

    const vendorStats: Record<
      string,
      { vendorId: string; name: string; cartName: string; totalRevenue: number; totalQty: number; txnCount: number }
    > = {};

    const todayIso = today.toISOString().split("T")[0];

    cleanSales.forEach((s) => {
      const sDate = s.date ? s.date.split("T")[0] : "";
      if (vendorPeriodFilter === "current") {
        const isMatch = reportType === "daily" ? sDate === todayIso : true;
        if (!isMatch) return;
      }

      const vId = s.userId ? String(s.userId) : (s.cartId ? `cart-${s.cartId}` : "direct");
      const vName = s.userId && userMap[s.userId]
        ? userMap[s.userId]
        : (s.cartId && cartMap[s.cartId]?.vendorName)
        ? cartMap[s.cartId].vendorName!
        : (s.userId ? `Vendor #${s.userId}` : "Alexander De Asis");

      const cartName = s.cartId && cartMap[s.cartId] ? cartMap[s.cartId].name : "Standard Cart";

      if (!vendorStats[vId]) {
        vendorStats[vId] = { vendorId: vId, name: vName, cartName, totalRevenue: 0, totalQty: 0, txnCount: 0 };
      }
      vendorStats[vId].totalRevenue += Number(s.total || 0);
      vendorStats[vId].totalQty += Number(s.quantity || 0);
      vendorStats[vId].txnCount += 1;
    });

    return Object.values(vendorStats).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }, [users, carts, cleanSales, reportType, today, vendorPeriodFilter]);

  // Spatial Quadrant and Territory Revenue Aggregation
  const areaRevenueData = useMemo(() => {
    const areaStats: Record<
      string,
      { areaName: string; quadrantKey: string; revenue: number; txnCount: number; unitsSold: number; carts: Set<string> }
    > = {};

    cleanSales.forEach((s) => {
      const matchingLoc = locationHistory.find(
        (l) => l.userId === s.userId || (s.cartId && l.id === s.cartId)
      );

      let quadrantKey = matchingLoc?.quadrantKey;
      let areaName = matchingLoc?.location;

      if (!quadrantKey && matchingLoc?.lat && matchingLoc?.lng) {
        quadrantKey = getQuadrantKey(matchingLoc.lat, matchingLoc.lng);
      }
      if (!areaName && quadrantKey) {
        areaName = getQuadrantLabel(quadrantKey);
      }
      if (!areaName) {
        areaName = s.cartId === 2 ? "Bacolod South" : s.cartId === 3 ? "Talisay City Area" : "Bacolod Central";
        quadrantKey = s.cartId === 2 ? "Q1406" : s.cartId === 3 ? "Q2007" : "Q1605";
      }

      const key = areaName;
      if (!areaStats[key]) {
        areaStats[key] = {
          areaName,
          quadrantKey: quadrantKey || "Q1605",
          revenue: 0,
          txnCount: 0,
          unitsSold: 0,
          carts: new Set<string>(),
        };
      }
      areaStats[key].revenue += Number(s.total || 0);
      areaStats[key].txnCount += 1;
      areaStats[key].unitsSold += Number(s.quantity || 0);
      if (s.cartId) areaStats[key].carts.add(`Cart #${s.cartId}`);
    });

    const totalRev = Object.values(areaStats).reduce((sum, a) => sum + a.revenue, 0) || 1;

    return Object.values(areaStats)
      .map((a) => ({
        ...a,
        cartCount: Math.max(1, a.carts.size),
        percentage: ((a.revenue / totalRev) * 100).toFixed(1),
      }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [cleanSales, locationHistory]);

  // Product Sales & Performance Breakdown calculation (TC-0045, TC-0050)
  const productSalesBreakdown = useMemo(() => {
    const invMap: Record<string, { category: string; isActive?: boolean }> = {};
    (inventory || []).forEach((i) => {
      invMap[i.name.toLowerCase().trim()] = { category: i.category, isActive: (i as any).isActive !== false };
    });

    const map: Record<string, { name: string; category: string; unitsSold: number; txnCount: number; revenue: number; isActive: boolean }> = {};

    cleanSales.forEach((s) => {
      const pName = (s.product || "Unknown Product").trim();
      const pKey = pName.toLowerCase();
      const invInfo = invMap[pKey];
      const category = invInfo?.category || "siomai";
      const isActive = invInfo ? invInfo.isActive : false;

      if (!map[pKey]) {
        map[pKey] = {
          name: pName,
          category,
          unitsSold: 0,
          txnCount: 0,
          revenue: 0,
          isActive: isActive !== false,
        };
      }
      map[pKey].unitsSold += Number(s.quantity || 1);
      map[pKey].txnCount += 1;
      map[pKey].revenue += Number(s.total || 0);
    });

    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [cleanSales, inventory]);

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
          <div class="stat-card ${netProfit >= 0 ? "green" : "red"}">
            <div class="label">Net Profit</div>
            <div class="value ${netProfit >= 0 ? "profit-positive" : "profit-negative"}">${netProfit >= 0 ? "+" : ""}₱${netProfit.toLocaleString()}</div>
          </div>
          <div class="stat-card blue">
            <div class="label">Net Margin</div>
            <div class="value">${netMargin}%</div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Period</th>
              <th>Sales</th>
              <th>Expenses</th>
              <th>Net Profit</th>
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
              <td class="${netProfit >= 0 ? "profit-positive" : "profit-negative"}">${netProfit >= 0 ? "+" : ""}₱${netProfit.toLocaleString()}</td>
              <td>${netMargin}%</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <span>BCD Siomai · Alexander De Asis · Owner</span>
          <span>Formula: Net Profit = Total Sales - Total Expenses</span>
        </div>
      </body>
      </html>
    `;

    // Non-blocking hidden iframe avoids browser popup freeze and window thread locking
    const existingFrame = document.getElementById("bcd-print-frame");
    if (existingFrame) existingFrame.remove();

    const iframe = document.createElement("iframe");
    iframe.id = "bcd-print-frame";
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "none";
    iframe.style.visibility = "hidden";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;
    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (err) {
        console.error("Print error:", err);
      } finally {
        setTimeout(() => {
          const f = document.getElementById("bcd-print-frame");
          if (f) f.remove();
          document.body.style.pointerEvents = "auto";
        }, 1000);
      }
    }, 350);
  };

  const handleDownloadPDF = async () => {
    setDownloadingPdf(true);
    let container: HTMLDivElement | null = null;
    try {
      if (!(window as any).html2pdf) {
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
          script.onload = () => resolve();
          script.onerror = () => reject(new Error("Failed to load html2pdf"));
          document.head.appendChild(script);
        });
      }

      const reportTitle = `BCD Siomai — ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`;
      const todayStr = new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" });

      container = document.createElement("div");
      container.id = "bcd-pdf-render-box";
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.width = "800px";
      container.style.zIndex = "-9999";
      container.style.pointerEvents = "none";
      container.style.padding = "24px";
      container.style.fontFamily = "Arial, sans-serif";
      container.style.color = "#1f2937";
      container.style.background = "#ffffff";
      container.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:2px solid #f97316; padding-bottom:12px; margin-bottom:16px;">
          <div>
            <h1 style="font-size:20px; font-weight:bold; color:#1f2937; margin:0;">${reportTitle}</h1>
            <p style="font-size:12px; color:#6b7280; margin:4px 0 0 0;">Generated on ${todayStr} · BCD Siomai Management System</p>
          </div>
          <div style="font-size:24px;">🍜</div>
        </div>

        <div style="display:grid; grid-template-columns:repeat(4, 1fr); gap:10px; margin-bottom:20px;">
          <div style="padding:10px; border-radius:8px; border:1px solid #fed7aa; background:#fff7ed;">
            <div style="font-size:10px; color:#9a3412; font-weight:bold; text-transform:uppercase;">Total Sales</div>
            <div style="font-size:18px; font-weight:bold; color:#ea580c; margin-top:2px;">₱${totalSales.toLocaleString()}</div>
          </div>
          <div style="padding:10px; border-radius:8px; border:1px solid #fecaca; background:#fef2f2;">
            <div style="font-size:10px; color:#991b1b; font-weight:bold; text-transform:uppercase;">Total Expenses</div>
            <div style="font-size:18px; font-weight:bold; color:#dc2626; margin-top:2px;">₱${totalExpenses.toLocaleString()}</div>
          </div>
          <div style="padding:10px; border-radius:8px; border:1px solid #bbf7d0; background:#f0fdf4;">
            <div style="font-size:10px; color:#166534; font-weight:bold; text-transform:uppercase;">Net Profit</div>
            <div style="font-size:18px; font-weight:bold; color:#16a34a; margin-top:2px;">${netProfit >= 0 ? "+" : ""}₱${netProfit.toLocaleString()}</div>
          </div>
          <div style="padding:10px; border-radius:8px; border:1px solid #bfdbfe; background:#eff6ff;">
            <div style="font-size:10px; color:#1e40af; font-weight:bold; text-transform:uppercase;">Profit Margin</div>
            <div style="font-size:18px; font-weight:bold; color:#2563eb; margin-top:2px;">${netMargin}%</div>
          </div>
        </div>

        <h3 style="font-size:14px; font-weight:bold; margin-bottom:8px; color:#374151;">Financial Performance Summary</h3>
        <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:12px;">
          <thead>
            <tr style="background:#f9fafb; border-bottom:1px solid #e5e7eb;">
              <th style="text-align:left; padding:8px 10px;">Period</th>
              <th style="text-align:right; padding:8px 10px;">Sales</th>
              <th style="text-align:right; padding:8px 10px;">Expenses</th>
              <th style="text-align:right; padding:8px 10px;">Net Profit</th>
              <th style="text-align:right; padding:8px 10px;">Margin</th>
            </tr>
          </thead>
          <tbody>
            ${chartData.map((row) => {
              const profit = row.sales - (row.expenses || 0);
              const margin = row.sales > 0 ? ((profit / row.sales) * 100).toFixed(1) : "0.0";
              return `<tr style="border-bottom:1px solid #f3f4f6;">
                <td style="padding:8px 10px; font-weight:bold;">${row.label}</td>
                <td style="padding:8px 10px; text-align:right;">₱${row.sales.toLocaleString()}</td>
                <td style="padding:8px 10px; text-align:right;">₱${(row.expenses || 0).toLocaleString()}</td>
                <td style="padding:8px 10px; text-align:right; color:${profit >= 0 ? '#16a34a' : '#dc2626'}; font-weight:bold;">
                  ${profit >= 0 ? "+" : ""}₱${profit.toLocaleString()}
                </td>
                <td style="padding:8px 10px; text-align:right;">${margin}%</td>
              </tr>`;
            }).join("")}
          </tbody>
          <tfoot>
            <tr style="background:#fff7ed; font-weight:bold; border-top:2px solid #fed7aa;">
              <td style="padding:8px 10px;">TOTAL</td>
              <td style="padding:8px 10px; text-align:right;">₱${totalSales.toLocaleString()}</td>
              <td style="padding:8px 10px; text-align:right;">₱${totalExpenses.toLocaleString()}</td>
              <td style="padding:8px 10px; text-align:right; color:${netProfit >= 0 ? '#16a34a' : '#dc2626'};">
                ${netProfit >= 0 ? "+" : ""}₱${netProfit.toLocaleString()}
              </td>
              <td style="padding:8px 10px; text-align:right;">${netMargin}%</td>
            </tr>
          </tfoot>
        </table>

        ${vendorLeaderboard.length > 0 ? `
          <h3 style="font-size:14px; font-weight:bold; margin-bottom:8px; color:#374151;">Vendor Sales Rankings</h3>
          <table style="width:100%; border-collapse:collapse; margin-bottom:20px; font-size:12px;">
            <thead>
              <tr style="background:#f9fafb; border-bottom:1px solid #e5e7eb;">
                <th style="text-align:left; padding:8px 10px;">Rank</th>
                <th style="text-align:left; padding:8px 10px;">Vendor</th>
                <th style="text-align:center; padding:8px 10px;">Orders</th>
                <th style="text-align:center; padding:8px 10px;">Units Sold</th>
                <th style="text-align:right; padding:8px 10px;">Revenue</th>
              </tr>
            </thead>
            <tbody>
              ${vendorLeaderboard.slice(0, 8).map((v, i) => `
                <tr style="border-bottom:1px solid #f3f4f6;">
                  <td style="padding:8px 10px; font-weight:bold;">#${i + 1}</td>
                  <td style="padding:8px 10px;">${v.name}</td>
                  <td style="padding:8px 10px; text-align:center;">${v.txnCount}</td>
                  <td style="padding:8px 10px; text-align:center;">${v.totalQty}</td>
                  <td style="padding:8px 10px; text-align:right; font-weight:bold; color:#ea580c;">₱${v.totalRevenue.toLocaleString()}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        ` : ''}

        <div style="margin-top:24px; padding-top:12px; border-top:1px solid #e5e7eb; font-size:11px; color:#9ca3af; display:flex; justify-content:space-between;">
          <span>BCD Siomai Management System · Alexander De Asis</span>
          <span>Official Business Performance Report</span>
        </div>
      `;

      document.body.appendChild(container);

      const opt = {
        margin: [10, 10, 10, 10],
        filename: `BCD_Siomai_${reportType}_Report_${new Date().toISOString().split("T")[0]}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await (window as any).html2pdf().set(opt).from(container).save();
    } catch (err) {
      console.error("PDF download failed, falling back to clean print:", err);
      handlePrint();
    } finally {
      if (container && document.body.contains(container)) {
        container.remove();
      }
      document.querySelectorAll(".html2pdf__container").forEach((el) => el.remove());
      document.querySelectorAll("#bcd-pdf-render-box").forEach((el) => el.remove());
      document.body.style.pointerEvents = "auto";
      setDownloadingPdf(false);
    }
  };

  const handleExportCSV = () => {
    const userMap: Record<number, string> = {};
    users.forEach((u) => { if (u?.id) userMap[u.id] = u.name; });

    const cartMap: Record<number, { name: string; vendorName?: string }> = {};
    carts.forEach((c) => {
      if (c?.id) cartMap[c.id] = { name: c.name, vendorName: c.vendorName };
    });

    const headers = ["Date", "Cart", "Vendor", "Amount", "Product", "Quantity", "Payment Method"];
    const rows = cleanSales.map((s) => {
      const dateStr = s.date ? s.date.replace("T", " ").slice(0, 16) : new Date().toISOString().slice(0, 16);
      const cartName = s.cartId ? (cartMap[s.cartId]?.name || `Cart #${s.cartId}`) : "Main Cart";
      const vendorName = s.userId ? (userMap[s.userId] || `Vendor #${s.userId}`) : (s.cartId && cartMap[s.cartId]?.vendorName ? cartMap[s.cartId]?.vendorName! : "Alexander De Asis");
      const amount = Number(s.total || 0).toFixed(2);
      const product = `"${(s.product || "").replace(/"/g, '""')}"`;
      const quantity = s.quantity || 1;
      const payment = s.paymentType || "cash";
      return [dateStr, `"${cartName}"`, `"${vendorName}"`, amount, product, quantity, payment];
    });

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BCD_Siomai_Sales_Transactions_${new Date().toISOString().split("T")[0]}.csv`;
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
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-800 text-white text-sm font-medium transition-colors"
            title="Open printable view"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print</span>
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloadingPdf}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium transition-colors shadow-sm"
            title="Download formatted executive PDF report"
          >
            {downloadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
            <span>{downloadingPdf ? "Generating..." : "Download PDF"}</span>
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors shadow-sm"
            title="Export detailed sales transactions with Date, Cart, Vendor, Amount"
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
          { label: "Net Profit", value: `${netProfit >= 0 ? "+" : ""}₱${netProfit.toLocaleString()}`, sub: "Sales - Expenses", icon: DollarSign, lightBg: netProfit >= 0 ? "bg-green-50" : "bg-red-50", darkBg: "dark:bg-slate-800", color: netProfit >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400" },
          {
            label: "Net Margin",
            value: `${netMargin}%`,
            sub: "Net / Sales",
            icon: FileText,
            lightBg: marginMeta.lightBg,
            darkBg: marginMeta.darkBg,
            color: marginMeta.color,
            badge: marginMeta.badgeText,
            badgeClass: marginMeta.badgeClass,
          },
        ].map((c: any) => (
          <div key={c.label} className={`${c.lightBg} ${c.darkBg} rounded-2xl p-4 border border-gray-100 dark:border-slate-700 flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <c.icon className={`w-4 h-4 ${c.color}`} />
                  <p className="text-xs text-gray-500 dark:text-gray-400">{c.label}</p>
                </div>
                {c.badge && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${c.badgeClass}`}>
                    {c.badge}
                  </span>
                )}
              </div>
              <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
            </div>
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
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Net profit over time</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData.map((d) => ({ ...d, profit: d.sales - (d.expenses || 0) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                formatter={(val) => [`₱${Number(val).toLocaleString()}`, "Net Profit"]}
              />
              <Line type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: "#22c55e", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Product Sales & Performance Breakdown Table (TC-0045, TC-0050) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-orange-500" />
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                Product Sales Breakdown & Historical Performance
              </h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Aggregates all product revenue across {reportType} period (including active and deactivated catalog items)
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-semibold border border-orange-200 dark:border-orange-900/50">
            {productSalesBreakdown.length} Products Tracked
          </span>
        </div>

        {productSalesBreakdown.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
            No product sales data recorded yet for this period.
          </div>
        ) : (
          <div className="p-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-gray-400 uppercase font-semibold border-b border-gray-100 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Product Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-center">Catalog Status</th>
                  <th className="px-4 py-3 text-center">Orders</th>
                  <th className="px-4 py-3 text-center">Units Sold</th>
                  <th className="px-4 py-3 text-right">Gross Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {productSalesBreakdown.map((prod) => (
                  <tr key={prod.name} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                      {prod.name}
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-400">
                      {prod.category}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        prod.isActive
                          ? "bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
                          : "bg-gray-200 dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-300 dark:border-slate-700"
                      }`}>
                        {prod.isActive ? "Active" : "Inactive / Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                      {prod.txnCount}
                    </td>
                    <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                      {prod.unitsSold}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-orange-600 dark:text-orange-400">
                      ₱{prod.revenue.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Top-Performing Food Cart Vendor Leaderboard (TC-0087) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                Top-Performing Food Cart Vendor Leaderboard
              </h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                Ranked by gross sales revenue for {reportType === "daily" ? "today" : `${reportType} period`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setVendorPeriodFilter("current")}
                className={`px-2.5 py-1 rounded-md transition-colors ${vendorPeriodFilter === "current" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow-xs font-semibold" : "text-gray-500"}`}
              >
                Current Period
              </button>
              <button
                type="button"
                onClick={() => setVendorPeriodFilter("all")}
                className={`px-2.5 py-1 rounded-md transition-colors ${vendorPeriodFilter === "all" ? "bg-white dark:bg-slate-900 text-gray-800 dark:text-white shadow-xs font-semibold" : "text-gray-500"}`}
              >
                All-Time
              </button>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 font-semibold border border-amber-200 dark:border-amber-900/50">
              {vendorLeaderboard.length} Active Vendors
            </span>
          </div>
        </div>

        {vendorLeaderboard.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
            No vendor sales transactions recorded for this {reportType} period yet.
          </div>
        ) : (
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {vendorLeaderboard.map((vendor, index) => {
              const medal = index === 0 ? "🥇 1st" : index === 1 ? "🥈 2nd" : index === 2 ? "🥉 3rd" : `#${index + 1}`;
              const rankColor = index === 0 ? "border-amber-300 bg-gradient-to-br from-amber-50/60 to-orange-50/40 dark:from-amber-950/30 dark:to-slate-900"
                : index === 1 ? "border-slate-300 bg-slate-50/60 dark:from-slate-800/40 dark:to-slate-900"
                : index === 2 ? "border-amber-700/30 bg-amber-50/20 dark:from-amber-950/10 dark:to-slate-900"
                : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900";
              return (
                <div key={vendor.vendorId} className={`rounded-xl border p-4 flex flex-col justify-between ${rankColor}`}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-base font-bold text-gray-800 dark:text-white">{medal}</span>
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                      {vendor.txnCount} order{vendor.txnCount === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-base truncate">{vendor.name}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{vendor.totalQty} total units sold</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Gross Revenue</span>
                    <span className="text-base font-bold text-orange-600 dark:text-orange-400">
                      ₱{vendor.totalRevenue.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Detailed Vendor Rankings Table */}
        {vendorLeaderboard.length > 0 && (
          <div className="p-4 border-t border-gray-100 dark:border-slate-800">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
              Full Vendor Sales Performance Table
            </h4>
            <div className="rounded-xl border border-gray-100 dark:border-slate-800 overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-gray-400 uppercase font-semibold border-b border-gray-100 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Vendor / Operator</th>
                    <th className="px-4 py-3">Assigned Cart</th>
                    <th className="px-4 py-3 text-center">Orders</th>
                    <th className="px-4 py-3 text-center">Units Sold</th>
                    <th className="px-4 py-3 text-right">Avg Order</th>
                    <th className="px-4 py-3 text-right">Gross Sales</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {vendorLeaderboard.map((v, i) => (
                    <tr key={v.vendorId} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-bold">
                        {i === 0 ? "🥇 1st" : i === 1 ? "🥈 2nd" : i === 2 ? "🥉 3rd" : `#${i + 1}`}
                      </td>
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        {v.name}
                      </td>
                      <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                        {v.cartName || "Main Cart"}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                        {v.txnCount}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                        {v.totalQty} pcs
                      </td>
                      <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">
                        ₱{(v.totalRevenue / Math.max(1, v.txnCount)).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-orange-600 dark:text-orange-400">
                        ₱{v.totalRevenue.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Revenue by Area & Spatial Quadrant Section */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-blue-500" />
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm">
                Sales Revenue by Geographic Area & Spatial Quadrant
              </h3>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                0.01° spatial quadrant sales performance aggregation across fleet territories
              </p>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold border border-blue-200 dark:border-blue-900/50">
            {areaRevenueData.length} Active Sales Territories
          </span>
        </div>

        {areaRevenueData.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-400 dark:text-gray-500">
            No geographic revenue data recorded yet.
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {/* Territory Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {areaRevenueData.slice(0, 4).map((area, idx) => (
                <div key={area.areaName} className="rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-800/40 p-3 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900/40">
                      {area.quadrantKey}
                    </span>
                    <span className="text-[11px] text-gray-400 font-medium">#{idx + 1} Territory</span>
                  </div>
                  <div className="my-2">
                    <h4 className="font-bold text-gray-800 dark:text-white text-sm truncate">{area.areaName}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{area.txnCount} orders · {area.unitsSold} units</p>
                  </div>
                  <div className="pt-2 border-t border-gray-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <span className="text-xs text-gray-500 dark:text-gray-400">{area.percentage}% of sales</span>
                    <span className="text-sm font-bold text-orange-600 dark:text-orange-400">₱{area.revenue.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Territory Breakdown Table */}
            <div className="border border-gray-100 dark:border-slate-800 rounded-xl overflow-hidden overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-gray-400 uppercase font-semibold border-b border-gray-100 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Area / Neighborhood</th>
                    <th className="px-4 py-3">Quadrant Key</th>
                    <th className="px-4 py-3 text-center">Active Carts</th>
                    <th className="px-4 py-3 text-center">Orders</th>
                    <th className="px-4 py-3 text-center">Units Sold</th>
                    <th className="px-4 py-3 text-right">Gross Revenue</th>
                    <th className="px-4 py-3 text-right">Revenue Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {areaRevenueData.map((area) => (
                    <tr key={area.areaName} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-orange-500 flex-shrink-0" />
                        <span>{area.areaName}</span>
                      </td>
                      <td className="px-4 py-3 font-mono text-blue-600 dark:text-blue-400 font-medium">
                        {area.quadrantKey}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-600 dark:text-gray-400">
                        {area.cartCount}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                        {area.txnCount}
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">
                        {area.unitsSold}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-orange-600 dark:text-orange-400">
                        ₱{area.revenue.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="font-semibold text-gray-700 dark:text-gray-300">{area.percentage}%</span>
                          <div className="w-16 h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 rounded-full" style={{ width: `${Math.min(100, Number(area.percentage))}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Consumables Report */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 border-b border-gray-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-gray-800 dark:text-white text-sm">Consumables Report (Returned Dispatches)</h3>
            <p className="text-xs text-gray-400 dark:text-gray-500">Tracks LPG, Cooking Oil, Engine Oil and other fuel consumables after return quantities are recorded</p>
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
                      <p className="text-[11px]">Net Profit</p>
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
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mt-1`}>Net margin: {netMargin}%</p>
            </div>
          </div>
        )}
        <div className={`${mobileView === "table" ? "block" : "hidden"} md:block overflow-x-auto`}>
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800">
                {["Period", "Total Sales", "Total Expenses", "Net Profit", "Net Margin", "Status"].map((h) => (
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
                <td className={`px-4 py-3 text-sm ${netProfit >= 0 ? (isDark ? 'text-green-400' : 'text-green-600') : (isDark ? 'text-red-400' : 'text-red-600')}`}>
                  {netProfit >= 0 ? "+" : ""}₱{netProfit.toLocaleString()}
                </td>
                <td className={`px-4 py-3 text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{netMargin}%</td>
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
                "Net Profit = Total Sales - Total Expenses",
                "Net Margin(%) = (Net Profit / Total Sales) * 100",
                "Row Margin(%) = ((row.sales - row.expenses) / row.sales) * 100",
                "Consumables Used Qty = quantityOut - quantityReturned, after return quantity is recorded",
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
