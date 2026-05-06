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
    <div className={`min-h-screen ${isDark ? 'bg-slate-950' : 'bg-gradient-to-br from-orange-50 via-white to-red-50'} flex items-center justify-center p-4`}>
      <div className="text-center max-w-md">
        {/* Animated icon */}
        <div className={`inline-flex items-center justify-center w-24 h-24 ${isDark ? 'bg-slate-800' : 'bg-orange-100'} rounded-3xl mb-6 relative`}>
          <ChefHat className={`w-12 h-12 ${isDark ? 'text-orange-400' : 'text-orange-400'}`} />
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">!</span>
          </div>
        </div>

        <h1 className="text-7xl font-black text-orange-500 mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 dark:text-gray-500 text-sm mb-8">
          Oops! Looks like this page went out on a delivery and never came back.
          Let's get you back to managing your siomai cart.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-950 text-sm font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition-colors shadow-sm dark:shadow-slate-950 shadow-orange-200"
          >
            <Home className="w-4 h-4" />
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
