import { RouterProvider } from "react-router";
import { Suspense, useEffect } from "react";
import { router } from "./routes.tsx";
import { AppProvider } from "./context/AppContext";
import ErrorBoundary from "./components/ErrorBoundary";
import { LoadingScreen } from "./components/LoadingScreen";

export default function App() {
  useEffect(() => {
    const applyDarkMode = () => {
      const isDark = localStorage.getItem('darkMode') === 'true';
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    applyDarkMode();
    const handleDarkModeChange = (e: any) => {
      if (e?.detail?.isDark !== undefined) {
        if (e.detail.isDark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } else {
        applyDarkMode();
      }
    };
    window.addEventListener('darkModeChange', handleDarkModeChange);
    window.addEventListener('storage', applyDarkMode);
    return () => {
      window.removeEventListener('darkModeChange', handleDarkModeChange);
      window.removeEventListener('storage', applyDarkMode);
    };
  }, []);

  return (
    <AppProvider>
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen fullPage />}>
          <RouterProvider router={router} />
        </Suspense>
      </ErrorBoundary>
    </AppProvider>
  );
}
