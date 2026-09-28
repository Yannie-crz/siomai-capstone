import { Loader2 } from "lucide-react";

interface LoadingScreenProps {
  message?: string;
  fullPage?: boolean;
}

export function LoadingScreen({ message = "Loading...", fullPage = false }: LoadingScreenProps) {
  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-950 transition-colors">
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-4 border-orange-100 dark:border-orange-950/40" />
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin absolute" />
          </div>
          <p className="text-xs font-semibold tracking-wide text-gray-500 dark:text-gray-400 animate-pulse">
            {message}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-80 min-h-[240px] flex flex-col items-center justify-center gap-3 p-8">
      <div className="relative flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-3 border-orange-100 dark:border-orange-950/40" />
        <Loader2 className="w-10 h-10 text-orange-500 animate-spin absolute" />
      </div>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
        {message}
      </p>
    </div>
  );
}
