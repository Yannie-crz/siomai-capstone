import { useNavigate } from "react-router";
import { ChefHat, Home, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";

export function NotFound() {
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
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gray-50'} flex items-center justify-center p-4`}>
      <div className="text-center max-w-md">
        {/* Flat Minimalist icon */}
        <div className={`inline-flex items-center justify-center w-20 h-20 ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'} border rounded-xl mb-6 relative`}>
          <ChefHat className={`w-10 h-10 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
          <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-red-600 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
            <span className="text-white font-bold text-xs">!</span>
          </div>
        </div>

        <h1 className="text-6xl font-black text-orange-600 mb-2 tracking-tight">404</h1>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-8 leading-relaxed">
          Looks like this page does not exist or has been moved. Let's get you back to managing your food carts.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium transition-colors"
          >
            <Home className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
