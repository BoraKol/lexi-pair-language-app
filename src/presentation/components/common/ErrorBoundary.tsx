import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[LexiPair] Uncaught UI error:', error, info.componentStack);
  }

  private readonly handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      const isEnglish =
        typeof document !== 'undefined' && document.documentElement.lang === 'en';

      return (
        <div className="min-h-dvh bg-[#FAF9F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E7E5E0] bg-white p-6 sm:p-8 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#111827]">
              {isEnglish ? 'Something went wrong' : 'Beklenmedik bir sorun oluştu'}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">
              {isEnglish
                ? 'You can retry right away or reload the page to continue where you left off.'
                : 'Hemen tekrar deneyebilir veya sayfayı yenileyerek kaldığın yerden devam edebilirsin.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#E7E5E0] bg-[#FAF9F6] px-4 py-2 text-sm font-semibold text-[#111827] hover:border-[#0F766E] transition-colors cursor-pointer"
              >
                {isEnglish ? 'Try Again' : 'Tekrar Dene'}
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
              >
                {isEnglish ? 'Reload Page' : 'Sayfayı Yenile'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
