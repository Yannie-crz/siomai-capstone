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
        <div className={`inline-flex items-center justify-center w-20 h-20 ${isDark ? 'bg-slate-800' : 'bg-red-50'} rounded-3xl mb-5 relative`}>
          <Lock className={`w-9 h-9 ${isDark ? 'text-red-400' : 'text-red-400'}`} />
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
            <Shield className="w-3.5 h-3.5 text-white" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Access Restricted</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mb-1">
          You don't have permission to access <strong>{pageName}</strong>.
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mb-7">
          This feature is only available to <span className="font-medium text-orange-600">Admin / Owner</span> accounts.
          Contact your owner to request access.
        </p>

        <div className={`rounded-2xl p-4 mb-6 border text-left ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-orange-50 border-orange-100'}`}>
          <p className={`text-xs font-semibold mb-2 ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>Admin-only features:</p>
          <ul className="space-y-1.5">
            {["Sales Reports & PDF Export", "Supplier Management & POs", "Demand Forecasting", "Full Financial Analytics"].map((f) => (
              <li key={f} className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">
                <Lock className="w-3 h-3 text-red-400 flex-shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
