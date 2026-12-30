import React from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Lightweight safety net so an unexpected runtime error on any device shows
 * a friendly recovery card instead of a blank screen.
 */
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
      message: error?.message || 'Unexpected display error.',
    };
  }

  override componentDidCatch(_error: Error): void {
    // Error is displayed gracefully via fallback state without breaking the UI.
  }

  private handleReload = () => {
    try {
      window.location.hash = '#welcome';
    } catch {
      // Ignore hash restrictions inside sandboxed iframes
    }
    window.location.reload();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[100svh] items-center justify-center bg-[#090d20] px-5 text-center text-[#f4f1ea]">
          <div className="max-w-md rounded-3xl border border-[#f2c46d]/35 bg-[#121735] p-8 shadow-2xl">
            <Sparkles className="mx-auto h-8 w-8 text-[#f2c46d]" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-[#fff3cf]">
              Oops! Thoda ruk gaya
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#d6d0e8]">
              Wonderland ko reload karne se sab wapas smooth chal jayega.
            </p>
            {this.state.message && (
              <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 font-mono text-[11px] text-[#f4b6c8]">
                {this.state.message}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#f6d365] to-[#f4a8c0] px-5 text-sm font-bold text-[#171226] shadow-lg"
            >
              <RefreshCw className="h-4 w-4" /> Reload Wonderland
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
