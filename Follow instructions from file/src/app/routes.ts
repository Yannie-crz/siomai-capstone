import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Inventory } from "./pages/Inventory";
import { Sales } from "./pages/Sales";
import { Expenses } from "./pages/Expenses";
import { Forecasting } from "./pages/Forecasting";
import { LocationMonitoring } from "./pages/LocationMonitoring";
import { Suppliers } from "./pages/Suppliers";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { Dispatch } from "./pages/Dispatch";
import { NotFound } from "./pages/NotFound";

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
      { path: "/suppliers", Component: Suppliers },
      { path: "/reports", Component: Reports },
      { path: "/settings", Component: Settings },
    ],
  },
  {
    path: "*",
    Component: NotFound,
  },
]);
