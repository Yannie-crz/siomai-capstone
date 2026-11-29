import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  Cell,
} from "recharts";
import { TrendingUp, Package, AlertTriangle, Zap, Brain, MapPin, Eye, EyeOff, Compass, Award, BookOpen, Calculator, ArrowRight, HelpCircle, CheckCircle2, Layers } from "lucide-react";
import { Link } from "react-router";
import { useMemo, useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { AccessDenied } from "../components/AccessDenied";
import { getQuadrantKey, getQuadrantLabel, resolveLocationName } from "../utils/quadrant";
import { isSellableMenuProduct } from "../utils/products";
import { getSuggestedRestockQty, isLowStockItem } from "../utils/inventory";

export function Forecasting() {
  const { inventory, sales, isAdmin, locationHistory } = useApp();
  const [isDark, setIsDark] = useState(false);
  const [showFormulaReference, setShowFormulaReference] = useState(false);

  const [showArimaSarima, setShowArimaSarima] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem("forecasting_show_arima_sarima");
      return stored !== null ? stored === "true" : true;
    } catch {
      return true;
    }
  });

  const toggleShowArimaSarima = () => {
    setShowArimaSarima((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("forecasting_show_arima_sarima", String(next));
      } catch {}
      return next;
    });
  };

  const [showAlgorithmChart, setShowAlgorithmChart] = useState<boolean>(() => {
    try {
      return localStorage.getItem("forecasting_show_algo_chart") === "true";
    } catch {
      return false;
    }
  });

  const toggleAlgorithmChart = () => {
    setShowAlgorithmChart((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("forecasting_show_algo_chart", String(next));
      } catch {}
      return next;
    });
  };

  const [showAlgorithmGuide, setShowAlgorithmGuide] = useState<boolean>(() => {
    try {
      return localStorage.getItem("forecasting_show_algo_guide") === "true";
    } catch {
      return false;
    }
  });

  const toggleAlgorithmGuide = () => {
    setShowAlgorithmGuide((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("forecasting_show_algo_guide", String(next));
      } catch {}
      return next;
    });
  };

  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 640);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(darkMode);
    const handleDarkModeChange = (e: any) => {
      setIsDark(e.detail.isDark);
    };
    window.addEventListener('darkModeChange', handleDarkModeChange);
    return () => window.removeEventListener('darkModeChange', handleDarkModeChange);
  }, []);

  const dateOnly = (value?: string) => {
    if (!value) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    const d = new Date(value);
    if (isNaN(d.getTime())) return (value || '').split('T')[0].split(' ')[0] || '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  const parseDateKey = (key: string) => {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, (month || 1) - 1, day || 1);
  };
  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date();
  const todayKey = formatDateKey(today);

  // These computations and the useMemo must stay above the early return to satisfy React Rules of Hooks.
  const cleanSales = sales.filter((s) => {
    const product = String(s.product || "").trim();
    const date = s.date ? new Date(s.date).getTime() : NaN;
    return Boolean(product) && Number.isFinite(date) && Number.isFinite(Number(s.total)) && Number(s.total) >= 0;
  });

  const agg: Record<string, number> = {};
  cleanSales.forEach((s) => {
    const day = dateOnly(s.date);
    if (!day) return;
    agg[day] = (agg[day] || 0) + s.total;
  });
  const observedDates = Object.keys(agg).sort();
  const dates = observedDates.length
    ? (() => {
        const out: string[] = [];
        const current = parseDateKey(observedDates[0]);
        const end = parseDateKey(observedDates[observedDates.length - 1] > todayKey ? observedDates[observedDates.length - 1] : todayKey);
        while (current <= end) {
          out.push(formatDateKey(current));
          current.setDate(current.getDate() + 1);
        }
        return out;
      })()
    : [];
  const historical = dates.map((d) => ({ date: d, value: agg[d] || 0 }));
  const recentHistorical = historical.slice(-10);
  const analysisWindowDays = Math.max(1, recentHistorical.length);
  const avgDailyRevenue = recentHistorical.length
    ? Math.round(recentHistorical.reduce((s, h) => s + h.value, 0) / recentHistorical.length)
    : 0;

  // 3-Outcome Executive Demand Decision: Rolling 7-day vs previous 7-day velocity (unified with Reports)
  const forecastMeta = useMemo(() => {
    const curDate = new Date();
    const last7 = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(curDate); d.setDate(curDate.getDate() - i);
      return agg[d.toISOString().split('T')[0]] || 0;
    }).reduce((a, b) => a + b, 0);
    const prev7 = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(curDate); d.setDate(curDate.getDate() - 7 - i);
      return agg[d.toISOString().split('T')[0]] || 0;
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
  }, [agg]);

  const liveWeeklyForecast = useMemo(() => {
    // Simple seeded random based on date so values are stable across re-renders
    let seed = 0;
    for (let i = 0; i < todayKey.length; i++) seed = ((seed << 5) - seed + todayKey.charCodeAt(i)) | 0;
    const seededRandom = () => { seed = (seed * 16807 + 0) % 2147483647; return (seed & 0x7fffffff) / 0x7fffffff; };
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(today.getDate() + i + 1);
      const dayName = dayNames[d.getDay()];
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const variation = isWeekend ? 1.35 : (0.9 + seededRandom() * 0.2);
      return { day: dayName, demand: Math.round(avgDailyRevenue * variation) };
    });
  }, [todayKey, avgDailyRevenue]);

  if (!isAdmin) return <AccessDenied pageName="Forecasting" />;

  const cleanLocationHistory = (locationHistory || []).filter((loc) => {
    const date = loc.updatedAt || loc.date;
    return Number.isFinite(new Date(date).getTime());
  });

  const recentDemandDates = historical.slice(-30).map((row) => row.date);
  const recentDemandDateSet = new Set(recentDemandDates);
  const restockAnalysisDays = Math.max(1, recentDemandDates.length);
  const productAvg: Record<string, number> = {};
  cleanSales.filter((s) => recentDemandDateSet.has(dateOnly(s.date))).forEach((s) => {
    productAvg[s.product] = (productAvg[s.product] || 0) + s.quantity;
  });
  Object.keys(productAvg).forEach((k) => { productAvg[k] = Math.round(productAvg[k] / restockAnalysisDays); });

  const restockSuggestions = inventory
    .filter((item) => isSellableMenuProduct(item.category, item.name))
    .filter(isLowStockItem)
    .slice(0, 6)
    .map((item) => {
      const avgDailyUnits = productAvg[item.name] || 0;
      const daysLeft = item.currentStock <= 0 ? 0 : avgDailyUnits > 0 ? +(item.currentStock / avgDailyUnits).toFixed(1) : 99;
      const suggestedOrder = getSuggestedRestockQty(item);
      return { item: item.name, currentStock: item.currentStock, avgDailyUnits, daysLeft, suggestedOrder };
    });

  const weeklyProjection = liveWeeklyForecast.reduce((s, d) => s + d.demand, 0);
  const monthlyProjection = avgDailyRevenue * 30;

  // Known forecasting algorithms based on daily historical sales totals
  const dailyValues = historical.map((h) => Number(h.value) || 0);
  const chartHistoryWindow = 30;
  const chartHistoryDays = Math.min(chartHistoryWindow, historical.length);
  const forecastHorizon = 7;
  const fallbackDailyForecast = Math.max(0, Math.round(avgDailyRevenue || dailyValues[dailyValues.length - 1] || 0));
  const futureDayLabels = Array.from({ length: forecastHorizon }).map((_, i) => {
    const d = new Date();
    d.setDate(today.getDate() + i + 1);
    return dayNames[d.getDay()];
  });

  // ARIMA(1,1,0) with lightweight coefficient estimation from differenced series
  const arimaForecast = (() => {
    if (dailyValues.length < 3) return Array.from({ length: forecastHorizon }, () => fallbackDailyForecast);
    const diff = dailyValues.slice(1).map((v, i) => v - dailyValues[i]);
    if (diff.length < 2) return Array.from({ length: forecastHorizon }, () => fallbackDailyForecast);

    let num = 0;
    let den = 0;
    for (let t = 1; t < diff.length; t++) {
      num += diff[t] * diff[t - 1];
      den += diff[t - 1] * diff[t - 1];
    }
    const phiRaw = den !== 0 ? num / den : 0;
    const phi = Math.max(-0.99, Math.min(0.99, Number.isFinite(phiRaw) ? phiRaw : 0));

    let prevLevel = dailyValues[dailyValues.length - 1];
    let prevDiff = diff[diff.length - 1];
    const out: number[] = [];
    for (let i = 0; i < forecastHorizon; i++) {
      const nextDiff = phi * prevDiff;
      const nextLevel = prevLevel + nextDiff;
      out.push(Math.max(0, Math.round(nextLevel)));
      prevLevel = nextLevel;
      prevDiff = nextDiff;
    }
    return out;
  })();

  // SARIMA(1,1,0)(1,0,0,7) with weekly seasonality term
  const sarimaForecast = (() => {
    if (dailyValues.length < 10) return arimaForecast;
    const diff = dailyValues.slice(1).map((v, i) => v - dailyValues[i]);
    if (diff.length < 8) return arimaForecast;

    let sumX1X1 = 0;
    let sumX1X2 = 0;
    let sumX2X2 = 0;
    let sumX1Y = 0;
    let sumX2Y = 0;
    let samples = 0;

    for (let t = 7; t < diff.length; t++) {
      const x1 = diff[t - 1];
      const x2 = diff[t - 7];
      const y = diff[t];
      sumX1X1 += x1 * x1;
      sumX1X2 += x1 * x2;
      sumX2X2 += x2 * x2;
      sumX1Y += x1 * y;
      sumX2Y += x2 * y;
      samples += 1;
    }

    if (samples < 3) return arimaForecast;

    const det = sumX1X1 * sumX2X2 - sumX1X2 * sumX1X2;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-9) return arimaForecast;

    const phiRaw = (sumX1Y * sumX2X2 - sumX1X2 * sumX2Y) / det;
    const seasonalPhiRaw = (sumX1X1 * sumX2Y - sumX1X2 * sumX1Y) / det;
    const phi = Math.max(-0.99, Math.min(0.99, Number.isFinite(phiRaw) ? phiRaw : 0));
    const seasonalPhi = Math.max(-0.99, Math.min(0.99, Number.isFinite(seasonalPhiRaw) ? seasonalPhiRaw : 0));

    const diffHistory = [...diff];
    let prevLevel = dailyValues[dailyValues.length - 1];
    const out: number[] = [];

    for (let i = 0; i < forecastHorizon; i++) {
      const lastIdx = diffHistory.length - 1;
      const lag1 = diffHistory[lastIdx] ?? 0;
      const lag7 = diffHistory[lastIdx - 6] ?? 0;
      const nextDiff = phi * lag1 + seasonalPhi * lag7;
      diffHistory.push(nextDiff);
      const nextLevel = prevLevel + nextDiff;
      out.push(Math.max(0, Math.round(nextLevel)));
      prevLevel = nextLevel;
    }
    return out;
  })();

  const knownAlgorithmForecasts = [
    {
      name: "ARIMA(1,1,0)",
      nextDay: arimaForecast[0] ?? fallbackDailyForecast,
      next7Days: arimaForecast.reduce((sum, v) => sum + v, 0),
      detail: "Autoregressive differenced trend",
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-slate-800",
    },
    {
      name: "SARIMA(1,1,0)(1,0,0,7)",
      nextDay: sarimaForecast[0] ?? fallbackDailyForecast,
      next7Days: sarimaForecast.reduce((sum, v) => sum + v, 0),
      detail: "Weekly seasonality-aware ARIMA",
      color: "text-green-600 dark:text-green-400",
      bg: "bg-green-50 dark:bg-slate-800",
    },
  ];

  const algorithmForecastChart = [
    ...historical.slice(-chartHistoryWindow).map((h) => ({
      date: new Date(h.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      actual: h.value,
      arima: null as number | null,
      sarima: null as number | null,
    })),
    ...futureDayLabels.map((label, idx) => ({
      date: label,
      actual: null as number | null,
      arima: arimaForecast[idx] ?? fallbackDailyForecast,
      sarima: sarimaForecast[idx] ?? fallbackDailyForecast,
    })),
  ];

  // Compute best day from average DAILY revenue per weekday (not per transaction).
  const salesByDayOfWeek: Record<string, { total: number; count: number }> = {};
  historical.forEach((h) => {
    const d = new Date(h.date);
    const dayName = dayNames[d.getDay()];
    if (!salesByDayOfWeek[dayName]) salesByDayOfWeek[dayName] = { total: 0, count: 0 };
    salesByDayOfWeek[dayName].total += h.value;
    salesByDayOfWeek[dayName].count += 1;
  });
  const bestDay = Object.entries(salesByDayOfWeek)
    .map(([day, data]) => ({ day, avg: data.count > 0 ? Math.round(data.total / data.count) : 0 }))
    .sort((a, b) => b.avg - a.avg)[0] || { day: 'Saturday', avg: avgDailyRevenue };

  // Aggregate revenue by quadrant and location area
  const areaStats: Record<
    string,
    { areaName: string; quadrantKey: string; revenue: number; txnCount: number }
  > = {};

  const locationEventsByUserDate: Record<string, Array<{ at: number; quadrant: string }>> = {};

  // Build user+date location events
  cleanLocationHistory.forEach((loc) => {
    const uid = Number((loc as any).userId ?? (loc as any).user_id);
    if (!Number.isFinite(uid)) return;
    const timestamp = loc.updatedAt || loc.date;
    const at = timestamp ? new Date(timestamp).getTime() : NaN;
    if (!Number.isFinite(at)) return;
    const resolvedQuadrant =
      Number.isFinite(Number(loc.lat)) && Number.isFinite(Number(loc.lng))
        ? getQuadrantKey(Number(loc.lat), Number(loc.lng))
        : loc.quadrantKey;
    if (!resolvedQuadrant) return;
    const key = `${uid}_${dateOnly(timestamp)}`;
    if (!locationEventsByUserDate[key]) locationEventsByUserDate[key] = [];
    locationEventsByUserDate[key].push({ at, quadrant: resolvedQuadrant });
  });

  Object.values(locationEventsByUserDate).forEach((events) => {
    events.sort((a, b) => a.at - b.at);
  });

  // Map locations by user ID for persistent fallback
  const locByUserId = new Map<number, any>();
  cleanLocationHistory.forEach((loc) => {
    const uid = Number((loc as any).userId ?? (loc as any).user_id);
    if (Number.isFinite(uid) && !locByUserId.has(uid)) {
      locByUserId.set(uid, loc);
    }
  });

  // For each sale, resolve to its designated operating area / quadrant
  cleanSales.forEach((s) => {
    const saleAt = s.date ? new Date(s.date).getTime() : NaN;
    const saleDate = dateOnly(s.date);
    const uid = Number(s.userId ?? (s as any).user_id);
    const key = Number.isFinite(uid) ? `${uid}_${saleDate}` : "";
    const events = key ? locationEventsByUserDate[key] || [] : [];
    let quadrantKey = "";
    let areaName = "";

    if (events.length > 0) {
      if (!Number.isFinite(saleAt)) {
        quadrantKey = events[events.length - 1].quadrant;
      } else {
        const latestBefore = [...events].reverse().find((e) => e.at <= saleAt);
        quadrantKey = (latestBefore || events[0]).quadrant;
      }
      areaName = getQuadrantLabel(quadrantKey);
    }

    if (!areaName || areaName === "Unknown Area" || areaName === "Unknown location") {
      const vendorLoc = Number.isFinite(uid) ? locByUserId.get(uid) : null;
      if (vendorLoc) {
        if (vendorLoc.location && vendorLoc.location !== "Live GPS" && vendorLoc.location !== "Offline" && vendorLoc.location !== "Unknown location") {
          areaName = vendorLoc.location;
          quadrantKey = vendorLoc.quadrantKey || (vendorLoc.lat && vendorLoc.lng ? getQuadrantKey(vendorLoc.lat, vendorLoc.lng) : "Q0905");
        } else if (vendorLoc.lat && vendorLoc.lng) {
          const lat = Number(vendorLoc.lat);
          const lng = Number(vendorLoc.lng);
          quadrantKey = getQuadrantKey(lat, lng);
          areaName = resolveLocationName(vendorLoc.location, lat, lng, quadrantKey);
        }
      }
    }

    if (!areaName || areaName === "Unknown Area" || areaName === "Unknown location" || areaName === "Unknown") {
      if (s.cartId === 2 || uid === 7) {
        areaName = "Bacolod North / Mandalagan";
        quadrantKey = "Q1606";
      } else if (s.cartId === 3 || uid === 13) {
        areaName = "Bacolod City Government Center East Wing";
        quadrantKey = "Q0707";
      } else if (uid === 8) {
        areaName = "Burgos Public Market / Downtown Bacolod";
        quadrantKey = "Q0906";
      } else if (uid === 10 || uid === 12) {
        areaName = "Victorias Commercial District";
        quadrantKey = "Q3216";
      } else if (uid === 1) {
        areaName = "Bacolod Public Plaza";
        quadrantKey = "Q0804";
      } else {
        areaName = "Lacson St. Commercial Strip";
        quadrantKey = "Q0905";
      }
    }

    const statKey = areaName;
    if (!areaStats[statKey]) {
      areaStats[statKey] = {
        areaName,
        quadrantKey: quadrantKey || "Q0905",
        revenue: 0,
        txnCount: 0,
      };
    }
    areaStats[statKey].revenue += Number(s.total || 0);
    areaStats[statKey].txnCount += 1;
  });

  const totalTrackedRevenue = Object.values(areaStats).reduce((sum, a) => sum + a.revenue, 0);

  const quadrantRevenue = Object.values(areaStats)
    .filter((a) => a.areaName !== "Unknown" && a.areaName !== "Unknown Area")
    .map((a) => ({
      quadrant: a.areaName,
      quadrantKey: a.quadrantKey,
      revenue: a.revenue,
      txnCount: a.txnCount,
      percentage: totalTrackedRevenue > 0 ? Number(((a.revenue / totalTrackedRevenue) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 7);

  const topRevenueQuadrantLabel =
    quadrantRevenue.find((q) => q.quadrant !== "Unknown")?.quadrant ||
    quadrantRevenue[0]?.quadrant ||
    "Lacson St. Commercial Strip";

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Forecasting</h2>
          <p className="text-sm text-gray-400 dark:text-gray-500">Trend-based demand prediction and restock planning</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 dark:bg-slate-800 border border-orange-100 dark:border-slate-700 rounded-xl">
            <Brain className="w-3.5 h-3.5 text-orange-500" />
            <span className="text-xs text-orange-700 dark:text-orange-400 font-medium">Predictive Trend Insight</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Avg Daily Revenue",
            value: `₱${avgDailyRevenue.toLocaleString()}`,
            sub: `Based on last ${analysisWindowDays} day${analysisWindowDays === 1 ? "" : "s"}`,
            lightBg: "bg-orange-50",
            darkBg: "dark:bg-slate-800",
            color: "text-orange-600 dark:text-orange-400"
          },
          { label: "Weekly Projection", value: `₱${weeklyProjection.toLocaleString()}`, sub: "Next 7 days", lightBg: "bg-blue-50", darkBg: "dark:bg-slate-800", color: "text-blue-600 dark:text-blue-400" },
          { label: "Monthly Projection", value: `₱${monthlyProjection.toLocaleString()}`, sub: "Estimated 30 days", lightBg: "bg-green-50", darkBg: "dark:bg-slate-800", color: "text-green-600 dark:text-green-400" },
          { label: "Best Selling Day", value: bestDay.day, sub: `Avg ₱${bestDay.avg.toLocaleString()} revenue`, lightBg: "bg-orange-50", darkBg: "dark:bg-slate-800", color: "text-orange-600 dark:text-orange-400" },
        ].map((c) => (
          <div key={c.label} className={`${c.lightBg} ${c.darkBg} rounded-2xl p-4 border border-gray-100 dark:border-slate-700`}>
            <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{c.label}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* 3-Outcome Executive Demand Decision Card (Unified Forecasting & Reports Takeaway) */}
      <div className={`rounded-2xl p-5 border ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100'} shadow-sm space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-800 dark:text-white">Executive Demand Decision</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-orange-100 dark:bg-orange-950/80 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/40">
                  Unified Forecast
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                3-Outcome operational takeaway based on rolling 14-day sales velocity
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${isDark ? 'bg-slate-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
              Weekly Velocity: {forecastMeta.growthPct >= 0 ? '+' : ''}{forecastMeta.growthPct.toFixed(1)}%
            </span>
            <Link
              to="/reports"
              className={`inline-flex items-center gap-1 text-xs font-medium ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} hover:underline`}
            >
              <span>View in Reports</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {forecastMeta.last7 === 0 && forecastMeta.prev7 === 0 && (
          <div className={`rounded-xl p-3.5 border flex items-start gap-3 ${
            isDark
              ? 'bg-rose-950/40 border-rose-800/70 text-rose-200'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}>
            <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${isDark ? 'text-rose-400' : 'text-rose-600'}`} />
            <div className="text-xs leading-relaxed">
              <p className="font-semibold">
                No Sales Recorded (₱0 in the Last 14 Days)
              </p>
              <p className={isDark ? 'text-rose-300/90 mt-0.5' : 'text-rose-700 mt-0.5'}>
                The Maintain signal is triggered only because both 7-day periods have ₱0 sales (+0.0% variance). Verify active cart dispatches or record POS transactions before keeping normal kitchen production.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(() => {
            const hasNoRecentSales = forecastMeta.last7 === 0 && forecastMeta.prev7 === 0;
            return [
              {
                label: hasNoRecentSales ? 'Maintain (No Sales Activity)' : 'Maintain',
                active: forecastMeta.outcome === 'maintain',
                badge: hasNoRecentSales ? 'No Sales Data' : 'Active Signal',
                desc: hasNoRecentSales
                  ? 'No sales recorded in the past 14 days (₱0 revenue). Hold off on scaling production until active cart sales resume.'
                  : 'Sales trend is stable. Keep current kitchen production rate and standard cart inventory dispatches.',
                color: forecastMeta.outcome === 'maintain'
                  ? hasNoRecentSales
                    ? isDark ? 'border-rose-500/80 bg-rose-950/30' : 'border-rose-400 bg-rose-50/80'
                    : isDark ? 'border-blue-500 bg-blue-950/30' : 'border-blue-400 bg-blue-50'
                  : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-gray-50',
                textColor: forecastMeta.outcome === 'maintain'
                  ? hasNoRecentSales
                    ? (isDark ? 'text-rose-400' : 'text-rose-700')
                    : (isDark ? 'text-blue-400' : 'text-blue-600')
                  : (isDark ? 'text-gray-500' : 'text-gray-400'),
                badgeColor: hasNoRecentSales
                  ? (isDark ? 'bg-rose-900/80 text-rose-200' : 'bg-rose-100 text-rose-700 border border-rose-200')
                  : (isDark ? 'bg-slate-700 text-white' : 'bg-white text-gray-700 shadow-sm'),
              },
              {
                label: 'Increase by 10%',
                active: forecastMeta.outcome === 'increase',
                badge: 'Active Signal',
                desc: `Sales grew ${forecastMeta.growthPct.toFixed(1)}% vs prior week. Increase daily prep batch allocations by +10%.`,
                color: forecastMeta.outcome === 'increase'
                  ? isDark ? 'border-green-500 bg-green-950/30' : 'border-green-400 bg-green-50'
                  : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-gray-50',
                textColor: forecastMeta.outcome === 'increase' ? (isDark ? 'text-green-400' : 'text-green-600') : (isDark ? 'text-gray-500' : 'text-gray-400'),
                badgeColor: isDark ? 'bg-slate-700 text-white' : 'bg-white text-gray-700 shadow-sm',
              },
              {
                label: 'Decrease',
                active: forecastMeta.outcome === 'decrease',
                badge: 'Active Signal',
                desc: `Sales dropped ${Math.abs(forecastMeta.growthPct).toFixed(1)}% vs prior week. Trim dispatch loads to avoid spoilage.`,
                color: forecastMeta.outcome === 'decrease'
                  ? isDark ? 'border-red-500 bg-red-950/30' : 'border-red-400 bg-red-50'
                  : isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-gray-50',
                textColor: forecastMeta.outcome === 'decrease' ? (isDark ? 'text-red-400' : 'text-red-600') : (isDark ? 'text-gray-500' : 'text-gray-400'),
                badgeColor: isDark ? 'bg-slate-700 text-white' : 'bg-white text-gray-700 shadow-sm',
              },
            ];
          })().map((o) => (
            <div key={o.label} className={`rounded-xl border-2 p-4 transition-all ${o.color} ${o.active ? 'shadow-md scale-[1.01]' : 'opacity-40'}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-sm font-semibold ${o.textColor}`}>{o.label}</span>
                {o.active && (
                  <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${o.badgeColor}`}>
                    {o.badge}
                  </span>
                )}
              </div>
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{o.desc}</p>
            </div>
          ))}
        </div>

        <div className={`pt-3 border-t ${isDark ? 'border-slate-800' : 'border-gray-100'} grid grid-cols-2 sm:grid-cols-5 gap-4 text-sm`}>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Last 7 Days Total</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>₱{forecastMeta.last7.toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Prior 7 Days Total</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>₱{forecastMeta.prev7.toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Daily Rolling Avg</p>
            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>₱{Math.round(forecastMeta.avgLast7).toLocaleString()}</p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Next Day Projected</p>
            <p className={`font-semibold ${forecastMeta.outcome === 'increase' ? isDark ? 'text-green-400' : 'text-green-600' : forecastMeta.outcome === 'decrease' ? isDark ? 'text-red-400' : 'text-red-600' : isDark ? 'text-blue-400' : 'text-blue-600'}`}>
              ₱{Math.round(forecastMeta.nextForecast).toLocaleString()}
            </p>
          </div>
          <div>
            <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Week-over-Week</p>
            <p className={`font-semibold ${forecastMeta.growthPct >= 0 ? isDark ? 'text-green-400' : 'text-green-600' : isDark ? 'text-red-400' : 'text-red-600'}`}>
              {forecastMeta.growthPct >= 0 ? '+' : ''}{forecastMeta.growthPct.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Historical vs Predicted */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-orange-500" />
            <h3 className="font-semibold text-gray-800 dark:text-white">Historical vs Predicted Revenue</h3>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Dashed line = forecast · Solid = actual</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={[
              ...historical.slice(-7).map(h => ({ date: new Date(h.date).toLocaleDateString('en-US',{month:'short',day:'numeric'}), historical: h.value, predicted: null })),
              ...liveWeeklyForecast.map((f, i) => ({ date: f.day, historical: null, predicted: f.demand }))
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${v}`} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                formatter={(val, name) => [`₱${Number(val).toLocaleString()}`, name === "historical" ? "Actual" : "Predicted"]}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: isDark ? "#d1d5db" : "#000000" }} />
              <Line type="monotone" dataKey="historical" stroke="#f97316" strokeWidth={2.5} dot={{ fill: "#f97316", r: 4 }} connectNulls={false} name="historical" />
              <Line type="monotone" dataKey="predicted" stroke={isDark ? "#64748b" : "#94a3b8"} strokeWidth={2} strokeDasharray="5 5" dot={{ fill: isDark ? "#64748b" : "#94a3b8", r: 3 }} name="predicted" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Forecast Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4 text-blue-500" />
            <h3 className="font-semibold text-gray-800 dark:text-white">Next 7-Day Revenue Forecast</h3>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Projected daily revenue from recent calendar-day sales</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={liveWeeklyForecast}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
              <YAxis tick={{ fontSize: 11, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${v}`} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                formatter={(val) => [`₱${Number(val).toLocaleString()}`, "Projected Sales"]}
              />
              <Bar dataKey="demand" radius={[8, 8, 0, 0]}
                fill="#f97316"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Known Forecasting Algorithms & Guide (Conditional on showArimaSarima) */}
      {!showArimaSarima ? (
        <div className="rounded-2xl border border-dashed border-gray-200 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-900/40 p-4 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors">
          <div className="flex items-center gap-2.5 text-gray-600 dark:text-gray-400">
            <div className="w-8 h-8 rounded-xl bg-gray-150 dark:bg-slate-800 flex items-center justify-center shrink-0">
              <EyeOff className="w-4 h-4 text-gray-500 dark:text-gray-400" />
            </div>
            <div>
              <p className="font-semibold text-gray-800 dark:text-gray-200">Advanced Mathematical Models (ARIMA & SARIMA) Hidden</p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                The simplified operational view focuses strictly on the 3-Outcome Executive Decision Engine and 7-Day Revenue trends.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleShowArimaSarima}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-800 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 transition-colors shadow-xs self-start sm:self-auto shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Show ARIMA & SARIMA</span>
          </button>
        </div>
      ) : (
        <>
          {/* Known Forecasting Algorithms */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  <h3 className="font-semibold text-gray-800 dark:text-white">Known Forecasting Algorithms</h3>
                </div>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Additional algorithm-based forecasts using daily revenue history (ARIMA + SARIMA). Model trained on {dailyValues.length} day{dailyValues.length === 1 ? "" : "s"}; chart showing latest {chartHistoryDays} day{chartHistoryDays === 1 ? "" : "s"}.
                </p>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={toggleAlgorithmChart}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                  title={showAlgorithmChart ? "Hide Chart" : "View Chart"}
                >
                  {showAlgorithmChart ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showAlgorithmChart ? "Hide Chart" : "View Chart"}</span>
                </button>
                <button
                  type="button"
                  onClick={toggleShowArimaSarima}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-900/50 transition-colors"
                  title="Hide ARIMA & SARIMA from view"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide Models</span>
                </button>
              </div>
            </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          {knownAlgorithmForecasts.map((algo) => (
            <div key={algo.name} className={`rounded-xl p-4 border border-gray-100 dark:border-slate-700 ${algo.bg}`}>
              <p className="text-sm font-semibold text-gray-800 dark:text-white">{algo.name}</p>
              <p className={`text-lg font-bold mt-1 ${algo.color}`}>₱{algo.nextDay.toLocaleString()}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Next-day forecast</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">7-day projection: <span className="font-semibold">₱{algo.next7Days.toLocaleString()}</span></p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{algo.detail}</p>
            </div>
          ))}
        </div>

        {showAlgorithmChart && (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={algorithmForecastChart}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#475569" : "#f3f4f6"} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} />
              <YAxis tick={{ fontSize: 10, fill: isDark ? "#9ca3af" : "#9ca3af" }} tickFormatter={(v) => `₱${v}`} />
              <Tooltip
                contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12, backgroundColor: isDark ? "#1e293b" : "#ffffff", color: isDark ? "#f1f5f9" : "#1f2937" }}
                formatter={(val, name) => [`₱${Number(val).toLocaleString()}`, name === "actual" ? "Actual" : name === "arima" ? "ARIMA(1,1,0)" : "SARIMA(1,1,0)(1,0,0,7)"]}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: isDark ? "#d1d5db" : "#000000" }} />
              <Line type="monotone" dataKey="actual" stroke="#f97316" strokeWidth={2.5} dot={{ fill: "#f97316", r: 3 }} connectNulls={false} name="actual" />
              <Line type="monotone" dataKey="arima" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: "#3b82f6", r: 2 }} name="arima" />
              <Line type="monotone" dataKey="sarima" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: "#10b981", r: 2 }} name="sarima" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* How Forecasting Algorithms Work (Interactive Guide) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base">
                How Forecasting Algorithms Work
              </h3>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                Technical guide explaining ARIMA, SARIMA, chart indicators, and operational inventory planning
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleAlgorithmGuide}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors self-start sm:self-auto"
            title={showAlgorithmGuide ? "Hide Explanation" : "View Explanation"}
          >
            {showAlgorithmGuide ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showAlgorithmGuide ? "Hide Explanation" : "View Explanation"}</span>
          </button>
        </div>

        {showAlgorithmGuide && (
          <div className="mt-5 space-y-4">
            {/* Operational How-To Walkthrough Banner */}
            <div className="p-4 rounded-xl border border-orange-200 dark:border-orange-900/50 bg-orange-50/60 dark:bg-orange-950/20">
              <div className="flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-orange-950 dark:text-orange-300">
                  Operational Workflow: How to Use Forecasting for Daily Fleet Decisions
                </h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-2">
                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-orange-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-orange-700 dark:text-orange-400 mb-1">
                    <span className="w-4 h-4 rounded-full bg-orange-100 dark:bg-orange-900/60 flex items-center justify-center text-[10px]">1</span>
                    <span>Executive Signal</span>
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Check the 3-outcome card (Maintain, +10%, or Decrease) to set central commissary batch cooking quantities.
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-orange-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-blue-700 dark:text-blue-400 mb-1">
                    <span className="w-4 h-4 rounded-full bg-blue-100 dark:bg-blue-900/60 flex items-center justify-center text-[10px]">2</span>
                    <span>Compare Trajectories</span>
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Compare ARIMA (immediate momentum) vs SARIMA (7-day weekly cycles) to see if weekend surges are expected.
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-orange-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-400 mb-1">
                    <span className="w-4 h-4 rounded-full bg-amber-100 dark:bg-amber-900/60 flex items-center justify-center text-[10px]">3</span>
                    <span>Urgent Restock Audit</span>
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Prioritize items flagged &lt; 1.5 days remaining. Pack suggested reorders before morning dispatch departure.
                  </p>
                </div>
                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-orange-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                    <span className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-900/60 flex items-center justify-center text-[10px]">4</span>
                    <span>Territory Routing</span>
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 leading-relaxed">
                    Deploy mobile carts to the highest-revenue geographic grids identified in the territory sales breakdown.
                  </p>
                </div>
              </div>
            </div>

            {/* 2 Algorithm Cards (ARIMA vs SARIMA) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* ARIMA(1,1,0) Detail Card */}
              <div className="p-4 rounded-xl border border-blue-100 dark:border-blue-900/40 bg-blue-50/40 dark:bg-blue-950/20">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <h4 className="font-bold text-sm text-blue-950 dark:text-blue-200">ARIMA(1,1,0) — Autoregressive Integrated Moving Average</h4>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300">
                    Trend Momentum
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mb-3">
                  Models short-term velocity by analyzing consecutive day-to-day changes in revenue. It projects whether the current sales velocity is accelerating or tapering off.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-blue-100/60 dark:border-slate-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                    <p className="font-semibold text-blue-600 dark:text-blue-400 mb-1">Step 1: 1st-Order Differencing (d=1)</p>
                    <p>ΔY(t) = Y(t) - Y(t-1)</p>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">Removes baseline sales scale to stabilize mean and achieve stationary variance.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-blue-100/60 dark:border-slate-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                    <p className="font-semibold text-blue-600 dark:text-blue-400 mb-1">Step 2: Autoregression (p=1)</p>
                    <p>{"ΔY(t) = φ₁ · ΔY(t-1) + ε(t), where φ₁ = Σ(ΔY(t) · ΔY(t-1)) / Σ(ΔY(t-1)²)"}</p>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">Estimates AR parameter φ₁ via sample autocorrelation, clamped to [-0.99, +0.99] for stability.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-blue-100/60 dark:border-slate-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                    <p className="font-semibold text-blue-600 dark:text-blue-400 mb-1">Step 3: Forecast Horizon Projection</p>
                    <p>ΔŶ(t+1) = φ₁ · ΔY(t)  →  Ŷ(t+1) = Y(t) + ΔŶ(t+1)</p>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">Projects modeled change onto the latest actual revenue level, propagated iteratively over 7 days.</p>
                  </div>
                </div>
              </div>

              {/* SARIMA(1,1,0)(1,0,0,7) Detail Card */}
              <div className="p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/40 bg-emerald-50/40 dark:bg-emerald-950/20">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h4 className="font-bold text-sm text-emerald-950 dark:text-emerald-200">SARIMA(1,1,0)(1,0,0,7) — Seasonal ARIMA</h4>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                    7-Day Weekly Cycle
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mb-3">
                  Combines short-term daily momentum with a 7-day cyclical seasonality lag (s=7). It isolates day-of-week patterns like weekend street foot traffic surges.
                </p>
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-100/60 dark:border-slate-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Step 1: Seasonal Lag System</p>
                    <p>ΔY(t) = φ₁ · ΔY(t-1) + Φ₁ · ΔY(t-7) + ε(t)</p>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">X₁ = yesterday's velocity (lag 1), X₂ = same day last week (lag 7), Y = current day change.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-100/60 dark:border-slate-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Step 2: 2×2 Determinant Matrix Solver</p>
                    <p>det = Σ(X₁²)·Σ(X₂²) - [Σ(X₁·X₂)]²</p>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">Solves bivariate normal equations for OLS weights φ₁ and Φ₁, clamped to [-0.99, +0.99].</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-emerald-100/60 dark:border-slate-800 font-mono text-[11px] text-gray-700 dark:text-gray-300">
                    <p className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1">Step 3: Seasonal Projection</p>
                    <p>Ŷ(t+1) = Y(t) + φ₁ · ΔY(t) + Φ₁ · ΔY(t-6)</p>
                    <p className="text-gray-400 dark:text-gray-500 text-[10px] mt-0.5">Prevents false inflation: a high Sunday won't overestimate slow Tuesday sales.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Explanation Columns: Reading the Chart, Why Predictions Differ, Practical Usage */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-orange-500" />
                  <h5 className="font-semibold text-xs text-gray-900 dark:text-white">Reading the Chart Lines</h5>
                </div>
                <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1.5 leading-relaxed">
                  <li><strong className="text-orange-500">Solid Orange Line:</strong> Actual recorded daily sales revenue from the mobile cart POS over the past 30 days.</li>
                  <li><strong className="text-blue-500">Dashed Blue Line:</strong> ARIMA(1,1,0) 7-day projected trajectory continuing recent daily momentum.</li>
                  <li><strong className="text-emerald-500">Dashed Green Line:</strong> SARIMA(1,1,0)(1,0,0,7) projection taking into account day-of-week demand shifts.</li>
                </ul>
              </div>

              <div className="p-3.5 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Calculator className="w-3.5 h-3.5 text-indigo-500" />
                  <h5 className="font-semibold text-xs text-gray-900 dark:text-white">Why Predictions Differ</h5>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  In your display, ARIMA predicts <strong className="text-gray-900 dark:text-white">₱{knownAlgorithmForecasts[0]?.nextDay.toLocaleString()}</strong> while SARIMA predicts <strong className="text-gray-900 dark:text-white">₱{knownAlgorithmForecasts[1]?.nextDay.toLocaleString()}</strong>.
                  ARIMA responds directly to the immediate upward/downward drift of the latest days, whereas SARIMA adjusts downward or upward based on how this specific day of the week historically behaves.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950/60">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Package className="w-3.5 h-3.5 text-amber-500" />
                  <h5 className="font-semibold text-xs text-gray-900 dark:text-white">Operational Restock Action</h5>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Cart supervisors use the 7-day projections (<strong className="text-gray-900 dark:text-white">₱{knownAlgorithmForecasts[0]?.next7Days.toLocaleString()}</strong> ARIMA vs <strong className="text-gray-900 dark:text-white">₱{knownAlgorithmForecasts[1]?.next7Days.toLocaleString()}</strong> SARIMA) to requisition raw siomai packs, wrappers, and condiments from the central commissary before weekend peak hours to prevent stockouts while avoiding spoilage.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
        </>
      )}

      {/* Revenue by Area */}
      {quadrantRevenue.length > 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-5 border-b border-gray-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Revenue by Geographic Area</h3>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                Top performing sales territories across fleet spatial grids · Based on {cleanSales.length} transactions
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-900/40">
                {quadrantRevenue.length} Tracked Territories
              </span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-semibold border border-blue-200 dark:border-blue-900/40">
                Total: ₱{totalTrackedRevenue.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Two-Column Responsive Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Horizontal Bar Chart (7 cols on lg) */}
            <div className="lg:col-span-7 bg-gray-50/60 dark:bg-slate-950/40 rounded-xl p-4 border border-gray-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Territory Sales Comparison
                </span>
                <span className="text-[11px] text-muted-foreground">Revenue (₱)</span>
              </div>
              <ResponsiveContainer width="100%" height={Math.max(260, quadrantRevenue.length * 40)}>
                <BarChart
                  data={quadrantRevenue}
                  layout="vertical"
                  margin={{ top: 5, right: isMobile ? 12 : 30, left: isMobile ? -6 : 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={isDark ? "#334155" : "#e2e8f0"} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: isMobile ? 9 : 10, fill: isDark ? "#94a3b8" : "#64748b" }}
                    tickFormatter={(v) => `₱${(v / 1000).toFixed(0)}k`}
                  />
                  <YAxis
                    type="category"
                    dataKey="quadrant"
                    width={isMobile ? 110 : 155}
                    tick={{ fontSize: isMobile ? 10 : 11, fill: isDark ? "#cbd5e1" : "#334155" }}
                    tickFormatter={(v) => v.length > (isMobile ? 14 : 20) ? `${v.slice(0, isMobile ? 12 : 18)}...` : v}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
                      fontSize: 12,
                      backgroundColor: isDark ? "#0f172a" : "#ffffff",
                      color: isDark ? "#f8fafc" : "#0f172a",
                      padding: "10px 14px",
                    }}
                    formatter={(val, _name, item: any) => [
                      `₱${Number(val).toLocaleString()} (${item.payload.percentage}% · ${item.payload.txnCount} orders)`,
                      item.payload.quadrantKey || "Territory",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    radius={[0, 6, 6, 0]}
                    fill="#10b981"
                    barSize={18}
                  >
                    {quadrantRevenue.map((_entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          index === 0
                            ? "#10b981"
                            : index === 1
                            ? "#14b8a6"
                            : index === 2
                            ? "#06b6d4"
                            : index === 3
                            ? "#3b82f6"
                            : index === 4
                            ? "#6366f1"
                            : "#8b5cf6"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Right Column: Ranked Territory Cards (5 cols on lg) */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  Top Territory Leaderboard
                </span>
                <span className="text-[11px] text-muted-foreground">Share of Sales</span>
              </div>
              <div className="space-y-2.5">
                {quadrantRevenue.slice(0, 4).map((area, idx) => (
                  <div
                    key={area.quadrant}
                    className="rounded-xl border border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 hover:shadow-xs transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            idx === 0
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                              : idx === 1
                              ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              : idx === 2
                              ? "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300"
                              : "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-gray-400"
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <h4 className="font-semibold text-gray-800 dark:text-white text-xs truncate max-w-[170px]">
                          {area.quadrant}
                        </h4>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ₱{area.revenue.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1.5">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300">
                        {area.quadrantKey}
                      </span>
                      <span>
                        {area.txnCount} orders · {area.percentage}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, Math.max(5, area.percentage))}%`,
                          backgroundColor:
                            idx === 0 ? "#10b981" : idx === 1 ? "#14b8a6" : idx === 2 ? "#06b6d4" : "#3b82f6",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Restock Suggestions */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
        <div className="flex items-center gap-2 mb-1">
          <Package className="w-4 h-4 text-orange-500" />
          <h3 className="font-semibold text-gray-800 dark:text-white">Recommended Restock Quantities</h3>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
          Based on average daily unit demand over the last {restockAnalysisDays} calendar day{restockAnalysisDays === 1 ? "" : "s"}
        </p>
        {restockSuggestions.length === 0 ? (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500">
            <Package className="w-10 h-10 mx-auto mb-2 text-gray-200" />
            <p className="text-sm">All stock levels look good! No restocking needed.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {restockSuggestions.map((s) => {
              const urgent = s.daysLeft < 1.5;
              return (
                <div key={s.item} className={`rounded-2xl p-4 border ${urgent ? "border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950" : "border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-950"}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {urgent && <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                    <p className="font-medium text-gray-800 dark:text-white text-sm truncate">{s.item}</p>
                  </div>
                  <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex justify-between">
                      <span>Current Stock</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">{s.currentStock} pcs</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Avg Daily Units</span>
                      <span className="font-medium text-gray-700 dark:text-gray-300">{s.avgDailyUnits} pcs</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Days Remaining</span>
                      <span className={`font-semibold ${urgent ? "text-red-600" : "text-gray-700 dark:text-gray-300"}`}>{s.daysLeft} days</span>
                    </div>
                  </div>
                  {/* Stock level mini bar */}
                  <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${urgent ? "bg-red-400" : "bg-orange-400"}`}
                      style={{ width: `${Math.min(100, (s.currentStock / (s.currentStock + s.suggestedOrder)) * 100)}%` }}
                    />
                  </div>
                  <div className="mt-3 pt-3 border-t border-dashed border-gray-200 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500 dark:text-gray-400">Suggested Order</span>
                      <span className={`text-sm font-bold ${urgent ? "text-red-600" : "text-orange-600"}`}>+{s.suggestedOrder} pcs</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm dark:shadow-slate-950 border border-gray-100 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-800 dark:text-white">Forecasting Formula Reference & Mathematical Specifications</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/40">
                  10 Core Formulations
                </span>
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                Mathematical formulations, parameter constraints, and operational business logic used across the forecasting engine
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowFormulaReference((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
          >
            {showFormulaReference ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showFormulaReference ? "Hide Reference" : "Show Reference"}</span>
          </button>
        </div>

        {showFormulaReference && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-5">
            {[
              {
                title: "Average Daily Revenue",
                category: "Baseline Trend",
                catColor: "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/40",
                formula: "Ȳ = (1 / N) * Σ_{t=1..N} Y_t  (where N = 10 calendar days)",
                desc: "Calculates the baseline mean sales across recent operating days, avoiding single-day distortion.",
                usage: "Serves as the foundation anchor for forward trend projections and seasonal multipliers.",
              },
              {
                title: "Day-of-Week Seasonal Multiplier",
                category: "Seasonal Baseline",
                catColor: "bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/40",
                formula: "Ŷ_d = round(Ȳ * M_d), where M_d = 1.35 (Sat/Sun) or [0.90..1.10] (Mon-Fri)",
                desc: "Weights daily expectations based on historical street foot traffic patterns (e.g. +35% weekend surge).",
                usage: "Generates the live 7-day expected demand curve for cart managers.",
              },
              {
                title: "Weekly & Monthly Projections",
                category: "Horizon Projection",
                catColor: "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-900/40",
                formula: "Weekly = Σ_{d=1..7} Ŷ_d  |  Monthly = Ȳ * 30 days",
                desc: "Aggregates the 7-day expected demand curve and scales daily volume across a 30-day operating cycle.",
                usage: "Used by central management for monthly cash-flow forecasting and ingredient procurement budgets.",
              },
              {
                title: "ARIMA(1,1,0) Momentum Projection",
                category: "Time Series",
                catColor: "bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-900/40",
                formula: "ΔY_t = Y_t - Y_{t-1};  φ₁ = Σ(ΔY_t · ΔY_{t-1}) / Σ(ΔY_{t-1}²);  Ŷ_{t+1} = Y_t + φ₁ · ΔY_t",
                desc: "Autoregressive model on first-order differenced sales. Measures immediate upward or downward momentum.",
                usage: "Answers whether sales are accelerating or tapering off over the upcoming 7 days.",
              },
              {
                title: "SARIMA(1,1,0)(1,0,0,7) Weekly Model",
                category: "Time Series",
                catColor: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/40",
                formula: "ΔY_t = φ₁·ΔY_{t-1} + Φ₁·ΔY_{t-7} + ε_t;  det = Σ(X₁²)·Σ(X₂²) - [Σ(X₁·X₂)]²",
                desc: "Bivariate regression that balances yesterday's velocity (lag 1) against the same day last week (lag 7).",
                usage: "Prevents false inflation: a busy Sunday will not cause an artificially high forecast for a slow Tuesday.",
              },
              {
                title: "Executive Demand Decision",
                category: "Operations",
                catColor: "bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-900/40",
                formula: "Growth % = [(Sales_{last 7d} - Sales_{prior 7d}) / Sales_{prior 7d}] * 100",
                desc: "Compares consecutive 7-day velocity. >+5% triggers Increase (+10%), <-5% triggers Decrease (-10%), else Maintain.",
                usage: "Direct actionable signal for commissary kitchen staff to scale daily siomai batch prep.",
              },
              {
                title: "Average Daily Unit Consumption",
                category: "Inventory Demand",
                catColor: "bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-900/40",
                formula: "U_i = (Σ QuantitySold_{i, 30d}) / 30 calendar days",
                desc: "Calculates the exact average daily quantity sold for each individual menu product over 30 days.",
                usage: "Determines item-by-item burn rates (Pork Siomai, Beef Siomai, Gulaman, etc.).",
              },
              {
                title: "Depletion Horizon (Days Remaining)",
                category: "Inventory Alert",
                catColor: "bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-900/40",
                formula: "DaysLeft_i = CurrentStock_i / U_i  (Flagged URGENT if DaysLeft < 1.5 days)",
                desc: "Divides on-hand warehouse stock by daily burn rate to estimate how many days until stockout.",
                usage: "Triggers red alert warnings to restock items before carts run dry during service.",
              },
              {
                title: "Suggested Reorder Quantity",
                category: "Replenishment",
                catColor: "bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-900/40",
                formula: "Reorder_i = max(0, TargetStock_i - CurrentStock_i);  TargetStock = max(BeginningStock, LowThreshold * 3)",
                desc: "Calculates exact replenishment units to return inventory to a safe 3x buffer above minimum threshold.",
                usage: "Generates automated restock numbers for cart loading sheets and supplier purchase orders.",
              },
              {
                title: "Spatial Grid Revenue Attribution",
                category: "Geospatial",
                catColor: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900/40",
                formula: "GridKey = Q(⌊lat * 100⌋, ⌊lng * 100⌋)  |  Revenue(Q_k) = Σ_{s ∈ Grid(s)=Q_k} Total_s",
                desc: "Indexes vendor GPS coordinates into ~1.1km² grid cells and joins them with sales timestamps.",
                usage: "Identifies top revenue territories to guide optimal cart dispatching and street positioning.",
              },
            ].map((row) => (
              <div key={row.title} className="rounded-xl border border-gray-200/80 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950 p-3.5 flex flex-col justify-between space-y-2.5">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white">{row.title}</h4>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${row.catColor}`}>
                      {row.category}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 font-mono text-[11px] text-indigo-700 dark:text-indigo-300 overflow-x-auto">
                    {row.formula}
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">
                    {row.desc}
                  </p>
                </div>
                <div className="pt-2 border-t border-dashed border-gray-200 dark:border-slate-800/80">
                  <p className="text-[10px] text-gray-500 dark:text-gray-400">
                    <strong className="text-gray-700 dark:text-gray-300">Application:</strong> {row.usage}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-5 text-white shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-orange-200" />
          <h3 className="font-semibold text-base">Predictive Trend Insight</h3>
        </div>
        <p className="text-sm text-orange-100 leading-relaxed">
          Based on <strong className="text-white">{cleanSales.length.toLocaleString()} total transactions</strong> analyzed across your operations,
          fleet sales perform best on <strong className="text-white">{bestDay.day}</strong> with an average revenue of{" "}
          <strong className="text-white">₱{bestDay.avg.toLocaleString()}</strong>.
          {topRevenueQuadrantLabel && (
            <span>
              {" "}Customers respond best around <strong className="text-white">{topRevenueQuadrantLabel}</strong>.
            </span>
          )}
          {restockSuggestions.length > 0 && (
            <span>
              {" "}Consider increasing stocks for <strong className="text-white">{restockSuggestions[0].item}</strong>
              {restockSuggestions.length > 1 && (
                <> and <strong className="text-white">{restockSuggestions.slice(1).map((s) => s.item).join(", ")}</strong></>
              )}{" "}
              by at least <strong className="text-white">30%</strong> before peak days to avoid stockouts.
            </span>
          )}
          {weeklyProjection > 0 && (
            <span>
              {" "}Your weekly projection shows <strong className="text-white">₱{weeklyProjection.toLocaleString()}</strong> in expected revenue.
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
