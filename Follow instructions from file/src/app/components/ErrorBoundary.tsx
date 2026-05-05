import React from "react";

type Props = { children: React.ReactNode };
type State = { hasError: boolean; error?: Error | null; info?: any };

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error } as State;
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.setState({ error, info });
    try {
      // Best-effort log to backend (may not exist in all deployments)
      if (typeof fetch === 'function') {
        fetch((import.meta.env.VITE_API_BASE || 'http://localhost:4000') + '/api/logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: String(error), info }),
        }).catch(() => {});
      }
    } catch (_) {}
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary] Caught error', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6">
          <h2 className="text-lg font-semibold text-red-700">Application error</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 dark:text-gray-500">An unexpected error occurred. Please refresh or contact the administrator.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
