import { useNavigate } from "react-router";
import { Lock, ArrowLeft, Shield } from "lucide-react";
import { useState, useEffect } from "react";

interface AccessDeniedProps {
  pageName?: string;
}

export function AccessDenied({ pageName = "this page" }: AccessDeniedProps) {
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const darkMode = localStorage.getItem('darkMode') === 'true';
    setIsDark(darkMode);
    const handleDarkModeChange = (e: any) => {
      setIsDark(e.detail.isDark);
    };
    window.addEventListener('darkModeChange', handleDarkModeChange);
    return () => window.removeEventListener('darkModeChange', handleDarkModeChange);
  }, []);

  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-sm">
        {/* Icon */}
        <div className={`inline-flex items-center justify-center w-16 h-16 ${isDark ? 'bg-red-950/40 border-red-900/60' : 'bg-red-50 border-red-200'} border rounded-xl mb-5 relative`}>
          <Lock className="w-8 h-8 text-red-600 dark:text-red-400" />
          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-orange-600 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
            <Shield className="w-3 h-3 text-white" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Restricted</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          You don't have permission to access <strong>{pageName}</strong>.
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
          This feature is only available to <span className="font-semibold text-orange-600 dark:text-orange-400">Admin / Owner</span> accounts.
          Contact your owner to request access.
        </p>

        <div className={`rounded-xl p-4 mb-6 border text-left ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'}`}>
          <p className="text-xs font-semibold mb-2.5 text-gray-900 dark:text-white">Admin-only features:</p>
          <ul className="space-y-2">
            {["Sales Reports & PDF Export", "Supplier Management & POs", "Demand Forecasting", "Full Financial Analytics"].map((f) => (
              <li key={f} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <Lock className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 mx-auto px-4 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
