import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFFF0] text-[#2C2621] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-xl border border-[#2C2621]/15 bg-white/70 p-6 space-y-4 shadow-sm">
            <div className="flex items-center gap-2.5 text-rose-800">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <h2 className="font-serif font-bold text-lg">Something went wrong</h2>
            </div>
            <p className="text-xs text-[#2C2621]/75 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2C2621] text-[#FFFFF0] text-xs font-semibold hover:bg-[#3d352e] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
