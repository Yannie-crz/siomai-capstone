import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Lock, Mail, Shield, ShoppingCart, CheckCircle, Loader2, AlertTriangle } from "lucide-react";
import { useApp } from "../context/AppContext";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

const ROLE_INFO = {
  admin: {
    label: "Owner / Admin",
    color: "orange",
    icon: Shield,
    features: [
      "Full dashboard with P&L & analytics",
      "Inventory management (add, edit, restock)",
      "Sales recording & history",
      "Expenses with full financial summary",
      "Forecasting & demand prediction",
      "Location monitoring & analytics",
      "Food cart fleet management & tracking",
      "Reports with PDF & CSV export",
      "System settings & configuration",
    ],
  },
  vendor: {
    label: "Cart Vendor",
    color: "blue",
    icon: ShoppingCart,
    features: [
      "Simplified sales dashboard",
      "Record daily transactions",
      "View inventory stock levels",
      "Log deployment expenses",
      "Check-in current cart location",
      "Update personal profile",
    ],
  },
};

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionExpired, setSessionExpired] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState<"admin" | "vendor" | null>(null);
  const [isDark, setIsDark] = useState(false);
  const navigate = useNavigate();
  const { login } = useApp();
  const fillDemo = (_role: "admin" | "vendor") => {};

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const isExpired = urlParams.get("expired") === "true" || sessionStorage.getItem("session_expired") === "true";
      if (isExpired) {
        setSessionExpired(true);
        sessionStorage.removeItem("session_expired");
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (e) {}
      }
    }
  }, []);

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(darkMode);
    const handleStorageChange = () => {
      setIsDark(localStorage.getItem('darkMode') === 'true');
    };
    const handleDarkModeChange = (e: any) => {
      setIsDark(e.detail.isDark);
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('darkModeChange', handleDarkModeChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('darkModeChange', handleDarkModeChange);
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    const user = await login(email, password);
    if (user) {
      navigate("/dashboard");
    } else {
      setError("Invalid email or password. Please check your credentials and try again.");
    }
    setLoading(false);
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'} flex items-center justify-center p-4`}>
      {/* Background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {!isDark && (
          <>
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-100 rounded-full opacity-40 blur-3xl" />
            <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-red-100 rounded-full opacity-40 blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-50 rounded-full opacity-20 blur-3xl" />
          </>
        )}
      </div>

      <div className="relative w-full max-w-4xl flex flex-col lg:flex-row gap-6 items-start">
          {/* Left — Demo Account Selector removed per request */}

        {/* Right — Login Form */}
        <div className="flex-1 w-full">
          {/* Logo */}
          <div className="text-center mb-6">
            <img src="/siomai-logo.png" alt="BCD Siomai" className="w-24 h-24 mx-auto mb-3" />
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>BCD Siomai</h1>
            <p className={`${isDark ? 'text-gray-400' : 'text-gray-400'} text-sm mt-1`}>Food Cart Management System</p>
          </div>

          <div className={`${isDark ? 'bg-slate-900 shadow-2xl shadow-slate-950 border-slate-800' : 'bg-white shadow-xl shadow-gray-100 border-gray-100'} rounded-3xl p-8 border`}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>Log-In</h2>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-400'} mt-0.5`}>
                  {selectedDemo ? `Logging in as ${ROLE_INFO[selectedDemo].label}` : ""}
                </p>
              </div>
              {selectedDemo && (
                <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${
                  selectedDemo === "admin" ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"
                }`}>
                  {selectedDemo === "admin" ? <Shield className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
                  {ROLE_INFO[selectedDemo].label}
                </span>
              )}
            </div>

            {sessionExpired && (
              <div className={`mb-4 px-4 py-3 ${isDark ? 'bg-amber-950/80 border-amber-800 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900'} border rounded-xl text-sm flex items-center justify-between shadow-sm animate-in fade-in`}>
                <div className="flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Your session has expired due to 5 minutes of inactivity. Please log in again.</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSessionExpired(false);
                    sessionStorage.removeItem("session_expired");
                  }}
                  className="text-amber-700 dark:text-amber-300 hover:text-amber-900 font-bold ml-2 text-sm"
                >
                  ✕
                </button>
              </div>
            )}

            {error && (
              <div className={`mb-4 px-4 py-3 ${isDark ? 'bg-red-950 border-red-900 text-red-200' : 'bg-red-50 border-red-100 text-red-600'} border rounded-xl text-sm`}>
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-1.5 block`}>Email Address</label>
                <div className="relative">
                  <Mail className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border ${isDark ? 'border-slate-700 bg-slate-800 text-white placeholder-gray-500' : 'border-gray-200 bg-gray-50 text-sm text-gray-700'} text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-1.5 block`}>Password</label>
                <div className="relative">
                  <Lock className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full pl-10 pr-10 py-3 rounded-xl border ${isDark ? 'border-slate-700 bg-slate-800 text-white placeholder-gray-500' : 'border-gray-200 bg-gray-50 text-sm text-gray-700'} text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute right-3.5 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500 hover:text-gray-400' : 'text-gray-400 hover:text-gray-600'}`}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email || !password}
                aria-busy={loading}
                className={`w-full py-3 ${isDark ? 'bg-orange-600 hover:bg-orange-700 shadow-orange-950' : 'bg-orange-500 hover:bg-orange-600 shadow-orange-200'} text-white rounded-xl font-medium text-sm transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed mt-2`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2 font-semibold">
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    Logging in...
                  </span>
                ) : (
                  "Log-In"
                )}
              </button>

              <div className="text-center mt-3">
                <button
                  type="button"
                  onClick={() => alert('Please contact your administrator to reset your password.')}
                  className="text-sm text-orange-500 hover:text-orange-600 font-medium"
                >
                  Forgot password?
                </button>
              </div>
            </form>

            {/* Demo credentials removed from UI. Use provided demo accounts instead. */}
          </div>

          <p className="text-center text-xs text-gray-400 mt-4">
            © 2026 BCD Siomai · All rights reserved
          </p>
        </div>
      </div>
    </div>
  );
}
