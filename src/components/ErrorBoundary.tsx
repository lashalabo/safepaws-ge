import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-brand-bg p-6">
          <div className="w-full max-w-sm space-y-3 rounded-3xl border border-purple-100 bg-white p-6 text-center shadow-xl">
            <h1 className="text-lg font-extrabold text-slate-800">
              SafePaws GE — უსაფრთხო თათი
            </h1>
            <p className="text-xs leading-relaxed text-slate-600">
              დაფიქსირდა მოულოდნელი შეცდომა. თქვენი ოფლაინ მონაცემები დაცულია. /
              Unexpected error occurred. Your offline data is safe.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full rounded-2xl bg-brand-teal px-4 py-2.5 text-sm font-extrabold text-white hover:bg-brand-teal-dark"
            >
              განახლება / Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
