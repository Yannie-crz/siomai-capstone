import { RouterProvider } from "react-router";
import { Suspense } from "react";
import { router } from "./routes";
import { AppProvider } from "./context/AppContext";
import ErrorBoundary from "./components/ErrorBoundary";
import { LoadingScreen } from "./components/LoadingScreen";

export default function App() {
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
