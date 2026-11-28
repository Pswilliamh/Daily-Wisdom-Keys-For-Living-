import React from 'react';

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
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  override render() {
    if (this.state.hasError) {
      let displayDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string; path?: string };
        if (parsed.error) {
          displayDetail = `${parsed.error} (${parsed.operationType ?? 'op'} on ${parsed.path ?? 'firestore'})`;
        }
      } catch {
        // plain error message
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FBF9F5] dark:bg-[#11100F] text-[#1C1917] dark:text-[#F5F2EC] p-6">
          <div className="max-w-lg w-full border border-[#D6CEBE] dark:border-[#2C2926] bg-white dark:bg-[#1A1816] p-8 space-y-5">
            <div className="space-y-1">
              <p className="text-xs tracking-wider text-[#78716C] dark:text-[#A8A29E]">
                Recovery Notice · 復旧案内
              </p>
              <h1 className="text-2xl font-serif font-semibold">
                Something interrupted the reading session · セッションが中断されました
              </h1>
            </div>
            <p className="text-sm text-[#57534E] dark:text-[#D6D3D1] break-words">
              {displayDetail}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-[#1C1917] text-[#FBF9F5] dark:bg-[#F5F2EC] dark:text-[#11100F] hover:opacity-90 transition-opacity"
            >
              Reload Application · 再読み込み
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
