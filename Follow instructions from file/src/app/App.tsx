import { RouterProvider } from "react-router";
import { Suspense } from "react";
import { router } from "./routes";
import { AppProvider } from "./context/AppContext";
import ErrorBoundary from "./components/ErrorBoundary";

export default function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <Suspense fallback={<div className="p-6">Loading...</div>}>
          <RouterProvider router={router} />
        </Suspense>
      </ErrorBoundary>
    </AppProvider>
  );
}
