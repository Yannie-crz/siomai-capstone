import { useState, useRef, useEffect } from "react";
import { NavLink, Outlet, useNavigate, useLocation } from "react-router";
import {
  LayoutDashboard, Package, ShoppingCart, Receipt, TrendingUp,
  MapPin, Truck, FileBarChart, Settings, Bell, ChevronDown,
  LogOut, User, Menu, AlertTriangle, Shield, ShoppingBag,
  Lock, ClipboardList,
} from "lucide-react";
import { useApp, canAccess, ADMIN_ONLY_PAGES } from "../context/AppContext";

const ALL_NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "vendor"] as const },
  { path: "/inventory", label: "Inventory", icon: Package, roles: ["admin", "vendor"] as const },
  { path: "/sales", label: "Sales", icon: ShoppingCart, roles: ["admin", "vendor"] as const },
  { path: "/expenses", label: "Expenses", icon: Receipt, roles: ["admin"] as const },
  { path: "/dispatch", label: "Cart Dispatch", icon: ClipboardList, roles: ["admin", "vendor"] as const },
  { path: "/forecasting", label: "Forecasting", icon: TrendingUp, roles: ["admin"] as const },
  { path: "/location", label: "Location Monitor", icon: MapPin, roles: ["admin", "vendor"] as const },
  { path: "/reports", label: "Reports", icon: FileBarChart, roles: ["admin"] as const },
  { path: "/settings", label: "Settings", icon: Settings, roles: ["admin", "vendor"] as const },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('darkMode') === 'true';
  });
  const navigate = useNavigate();
  const location = useLocation();
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const { lowStockItems, todaySales, todayExpenses, currentUser, logout, isAdmin, isVendor, markAllNotificationsRead } = useApp();

  // Apply dark mode globally
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!currentUser) navigate("/");
  }, [currentUser, navigate]);

  const role = currentUser?.role ?? "vendor";
  const navItems = ALL_NAV_ITEMS.filter((item) => item.roles.includes(role as "admin" | "vendor"));
  const currentPage = ALL_NAV_ITEMS.find((n) => n.path === location.pathname)?.label ?? "Dashboard";
  const isCurrentPageRestricted = ADMIN_ONLY_PAGES.includes(location.pathname) && isVendor;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleNavClick = () => {
    if (window.innerWidth < 768) setSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const todayNetProfit = todaySales - todayExpenses;
  const { notifications } = useApp();
  const unreadCount = Math.min(9, notifications.filter((n) => !n.readAt).length);

  if (!currentUser) return null;

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 dark:bg-slate-950 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-0 md:w-16"
        } transition-all duration-300 bg-white dark:bg-slate-900 dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 dark:border-slate-800 flex flex-col shadow-sm dark:shadow-slate-950 dark:shadow-slate-950 z-20 overflow-hidden flex-shrink-0`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-gray-100 dark:border-slate-800 dark:border-slate-800 gap-3 flex-shrink-0">
          <img src="/siomai-logo.png" alt="BCD Siomai" className="w-9 h-9 flex-shrink-0" />
          {sidebarOpen && (
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 dark:text-white dark:text-white whitespace-nowrap">BCD Siomai</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 whitespace-nowrap">Management System</p>
            </div>
          )}
        </div>

        {/* Role Badge */}
        {sidebarOpen && (
          <div className={`mx-3 mt-3 px-3 py-2 rounded-xl flex items-center gap-2 ${
            isAdmin ? "bg-orange-50 dark:bg-orange-950 border border-orange-100 dark:border-orange-800" : "bg-blue-50 dark:bg-blue-950 border border-blue-100 dark:border-blue-800"
          }`}>
            {isAdmin
              ? <Shield className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400 flex-shrink-0" />
              : <ShoppingBag className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 flex-shrink-0" />
            }
            <div className="overflow-hidden">
              <p className={`text-xs font-semibold truncate ${isAdmin ? "text-orange-700 dark:text-orange-200" : "text-blue-700 dark:text-blue-200"}`}>
                {currentUser.name}
              </p>
              <p className={`text-xs truncate ${isAdmin ? "text-orange-500 dark:text-orange-300" : "text-blue-500 dark:text-blue-300"}`}>
                {currentUser.title}
              </p>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2">
          {/* Accessible nav items */}
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={handleNavClick}
              title={!sidebarOpen ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all group ${
                  isActive
                    ? "bg-orange-50 dark:bg-orange-900 text-orange-600 dark:text-orange-200"
                    : "text-gray-500 dark:text-gray-400 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-300"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? "text-orange-500 dark:text-orange-400" : "text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:text-gray-400 dark:text-gray-500 dark:group-hover:text-gray-400 dark:text-gray-500"}`} />
                  {sidebarOpen && <span className="text-sm font-medium whitespace-nowrap flex-1">{item.label}</span>}
                  {item.path === "/inventory" && lowStockItems.length > 0 && sidebarOpen && (
                    <span className="bg-red-500 dark:bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium flex-shrink-0">
                      {lowStockItems.length}
                    </span>
                  )}
                  {isActive && sidebarOpen && item.path !== "/inventory" && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-500 dark:bg-orange-400 flex-shrink-0" />
                  )}
                </>
              )}
            </NavLink>
          ))}

          {/* Admin-only items hidden for vendors */}
        </nav>

        {/* Live stats (admin only in sidebar) */}
        {sidebarOpen && isAdmin && (
          <div className="mx-2 mb-2 p-3 bg-orange-50 dark:bg-orange-900 rounded-xl border border-orange-100 dark:border-orange-800">
            <p className="text-xs font-semibold text-orange-700 dark:text-orange-200 mb-2">Today's Overview</p>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500">Sales</span>
                <span className="font-semibold text-orange-600 dark:text-orange-300">₱{todaySales.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500">Expenses</span>
                <span className="font-semibold text-red-500 dark:text-red-400">₱{todayExpenses.toLocaleString()}</span>
              </div>
              <div className="border-t border-orange-200 dark:border-orange-700 pt-1 flex justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-400 dark:text-gray-500 dark:text-gray-300 font-medium">Net Profit</span>
                <span className={`font-bold ${todayNetProfit >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
                  {todayNetProfit >= 0 ? "+" : ""}₱{todayNetProfit.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Vendor task strip */}
        {sidebarOpen && isVendor && (
          <div className="mx-2 mb-2 p-3 bg-blue-50 dark:bg-blue-900 rounded-xl border border-blue-100 dark:border-blue-800">
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-200 mb-1.5">Today's Sales</p>
            <p className="text-lg font-bold text-blue-600 dark:text-blue-300">₱{todaySales.toLocaleString()}</p>
            <p className="text-xs text-blue-400 dark:text-blue-500 mt-0.5">Keep it up! 💪</p>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 dark:border-slate-800 flex items-center px-4 gap-4 flex-shrink-0 z-10">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 transition-colors flex-shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <img src="/siomai-logo.png" alt="BCD Siomai" className="w-4 h-4 flex-shrink-0" />
            <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 hidden sm:block">BCD Siomai</span>
            <span className="text-gray-300 dark:text-gray-600 dark:text-gray-400 dark:text-gray-500 hidden sm:block">/</span>
            <span className="text-sm font-semibold text-gray-800 dark:text-white dark:text-white truncate">{currentPage}</span>
            {isCurrentPageRestricted && (
              <span className="ml-1 flex items-center gap-1 text-xs text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900 px-2 py-0.5 rounded-full">
                <Lock className="w-3 h-3" /> Restricted
              </span>
            )}
          </div>

          {/* Low stock warning — admin only */}
          {isAdmin && lowStockItems.length > 0 && (
            <button
              onClick={() => navigate("/inventory")}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900 border border-red-100 dark:border-red-800 rounded-xl hover:bg-red-100 dark:hover:bg-red-800 transition-colors"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
              <span className="text-xs text-red-600 dark:text-red-300 font-medium whitespace-nowrap">{lowStockItems.length} low stock</span>
            </button>
          )}

          {/* Notifications */}
          <div className="relative flex-shrink-0" ref={notifRef}>
            <button
              onClick={() => {
                const nextOpen = !notifOpen;
                setNotifOpen(nextOpen);
                setProfileOpen(false);
                if (nextOpen) markAllNotificationsRead();
              }}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-800 text-gray-500 dark:text-gray-400 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-red-500 dark:bg-red-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold px-1">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="fixed left-2 right-2 top-16 w-[calc(100vw-1rem)] sm:absolute sm:left-auto sm:right-0 sm:top-12 sm:w-80 sm:max-w-[24rem] bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl shadow-xl dark:shadow-2xl dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 dark:border-slate-800 z-50 overflow-hidden box-border">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800 dark:border-slate-800 flex items-center justify-between">
                  <p className="font-semibold text-gray-800 dark:text-white dark:text-white text-sm">Notifications</p>
                  <span className="text-xs text-orange-500 dark:text-orange-400 font-medium">{unreadCount} unread</span>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div key={n.id} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 border-b border-gray-50 dark:border-slate-800 last:border-0 cursor-pointer">
                      <div className="flex gap-3 items-start">
                        <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                          n.type === "danger" ? "bg-red-500 dark:bg-red-600" :
                          n.type === "warning" ? "bg-yellow-500 dark:bg-yellow-600" :
                          n.type === "success" ? "bg-green-500 dark:bg-green-600" : "bg-blue-500 dark:bg-blue-600"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-700 dark:text-gray-300 dark:text-gray-300 break-words whitespace-normal">{n.text}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-0.5">{n.time ? new Date(n.time).toLocaleString() : "Just now"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {isAdmin && (
                  <div className="px-4 py-2 border-t border-gray-100 dark:border-slate-800 dark:border-slate-800">
                    <button onClick={() => { setNotifOpen(false); navigate("/inventory"); }}
                      className="text-xs text-orange-500 dark:text-orange-400 hover:text-orange-600 dark:hover:text-orange-300 font-medium">
                      View inventory alerts →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile */}
          <div className="relative flex-shrink-0" ref={profileRef}>
            <button
              onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-800 transition-colors"
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isAdmin ? "bg-orange-100 dark:bg-orange-900" : "bg-blue-100 dark:bg-blue-900"}`}>
                <span className={`text-sm font-semibold ${isAdmin ? "text-orange-600 dark:text-orange-300" : "text-blue-600 dark:text-blue-300"}`}>
                  {currentUser.initials}
                </span>
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 leading-tight">{currentUser.name}</p>
                <p className={`text-xs leading-tight ${isAdmin ? "text-orange-500 dark:text-orange-400" : "text-blue-500 dark:text-blue-400"}`}>
                  {currentUser.title}
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500 hidden sm:block" />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-12 w-56 bg-white dark:bg-slate-900 dark:bg-slate-900 rounded-2xl shadow-xl dark:shadow-2xl dark:shadow-slate-950 border border-gray-100 dark:border-slate-800 dark:border-slate-800 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-800 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold text-gray-800 dark:text-white dark:text-white">{currentUser.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isAdmin ? "bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-200" : "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200"}`}>
                      {currentUser.role}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500">{currentUser.email}</p>
                </div>
                <button
                  onClick={() => { setProfileOpen(false); navigate("/settings"); }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 text-left"
                >
                  <User className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500" />
                  <span className="text-sm text-gray-700 dark:text-gray-300 dark:text-gray-300">My Profile</span>
                </button>
                {isAdmin && (
                  <button
                    onClick={() => { setProfileOpen(false); navigate("/settings"); }}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 dark:hover:bg-slate-800 text-left"
                  >
                    <Settings className="w-4 h-4 text-gray-400 dark:text-gray-500 dark:text-gray-500 dark:text-gray-400 dark:text-gray-500" />
                    <span className="text-sm text-gray-700 dark:text-gray-300 dark:text-gray-300">System Settings</span>
                  </button>
                )}
                <div className="border-t border-gray-100 dark:border-slate-800 dark:border-slate-800" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-900 text-left"
                >
                  <LogOut className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-red-500 dark:text-red-400">Logout</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-950 dark:bg-slate-950">
          <Outlet />
        </main>
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/20 dark:bg-black/40 z-10 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}
