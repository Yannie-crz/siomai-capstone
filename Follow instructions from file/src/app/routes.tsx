import { createBrowserRouter, useRouteError } from "react-router";
import React, { lazy } from "react";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Sales } from "./pages/Sales";
import { Expenses } from "./pages/Expenses";
import { Settings } from "./pages/Settings";
import { Dispatch } from "./pages/Dispatch";
import { NotFound } from "./pages/NotFound";
import { AlertTriangle, RotateCw } from "lucide-react";

function RootErrorBoundary() {
  const error = useRouteError() as any;
  const isChunkError =
    error?.message?.includes("Failed to fetch dynamically imported module") ||
    error?.message?.includes("dynamically imported module") ||
    error?.name === "ChunkLoadError";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl p-6 border border-gray-200 dark:border-slate-800 text-center shadow-lg">
        <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
          {isChunkError ? "Application Updated" : "Unexpected Error"}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          {isChunkError
            ? "A new version of the application was deployed. Please reload to apply the latest updates."
            : (error?.message || "An unexpected error occurred while loading this page.")}
        </p>
        <button
          onClick={() => {
            sessionStorage.clear();
            window.location.reload();
          }}
          className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <RotateCw className="w-4 h-4" />
          Reload & Update App
        </button>
      </div>
    </div>
  );
}

// Auto-retrying lazy import for seamless version rollouts
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    try {
      return await factory();
    } catch (error: any) {
      const isDynamicImportError =
        error?.message?.includes("Failed to fetch dynamically imported module") ||
        error?.name === "ChunkLoadError" ||
        error?.message?.includes("dynamically imported module") ||
        error?.message?.includes("Importing a module script failed");

      if (isDynamicImportError) {
        const storageKey = "vite_chunk_retry_" + window.location.pathname;
        const alreadyRetried = sessionStorage.getItem(storageKey);
        if (!alreadyRetried) {
          sessionStorage.setItem(storageKey, "true");
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        sessionStorage.removeItem(storageKey);
      }
      throw error;
    }
  });
}

// Lazy-load heavier pages with auto-retry
const Production = lazyWithRetry(() => import("./pages/Production").then((m) => ({ default: m.Production })));
const Inventory = lazyWithRetry(() => import("./pages/Inventory").then((m) => ({ default: m.Inventory })));
const Forecasting = lazyWithRetry(() => import("./pages/Forecasting").then((m) => ({ default: m.Forecasting })));
const LocationMonitoring = lazyWithRetry(() => import("./pages/LocationMonitoring").then((m) => ({ default: m.LocationMonitoring })));
const Reports = lazyWithRetry(() => import("./pages/Reports").then((m) => ({ default: m.Reports })));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
    ErrorBoundary: RootErrorBoundary,
  },
  {
    Component: Layout,
    ErrorBoundary: RootErrorBoundary,
    children: [
      { path: "/dashboard", Component: Dashboard },
      { path: "/production", Component: Production },
      { path: "/inventory", Component: Inventory },
      { path: "/sales", Component: Sales },
      { path: "/expenses", Component: Expenses },
      { path: "/forecasting", Component: Forecasting },
      { path: "/location", Component: LocationMonitoring },
      { path: "/locations", Component: LocationMonitoring },
      { path: "/dispatch", Component: Dispatch },
      { path: "/dispatches", Component: Dispatch },
      { path: "/reports", Component: Reports },
      { path: "/settings", Component: Settings },
    ],
  },
  {
    path: "*",
    Component: NotFound,
    ErrorBoundary: RootErrorBoundary,
  },
]);
