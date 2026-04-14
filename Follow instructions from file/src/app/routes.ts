import { createBrowserRouter } from "react-router";
import { lazy } from "react";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Sales } from "./pages/Sales";
import { Expenses } from "./pages/Expenses";
import { Settings } from "./pages/Settings";
import { Dispatch } from "./pages/Dispatch";
import { NotFound } from "./pages/NotFound";

// Lazy-load heavier pages to reduce initial bundle size
const Inventory = lazy(() => import("./pages/Inventory").then((m) => ({ default: m.Inventory })));
const Forecasting = lazy(() => import("./pages/Forecasting").then((m) => ({ default: m.Forecasting })));
const LocationMonitoring = lazy(() => import("./pages/LocationMonitoring").then((m) => ({ default: m.LocationMonitoring })));
const Reports = lazy(() => import("./pages/Reports").then((m) => ({ default: m.Reports })));

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    Component: Layout,
    children: [
      { path: "/dashboard", Component: Dashboard },
      { path: "/inventory", Component: Inventory },
      { path: "/sales", Component: Sales },
      { path: "/expenses", Component: Expenses },
      { path: "/forecasting", Component: Forecasting },
      { path: "/location", Component: LocationMonitoring },
      { path: "/dispatch", Component: Dispatch },
      { path: "/reports", Component: Reports },
      { path: "/settings", Component: Settings },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
