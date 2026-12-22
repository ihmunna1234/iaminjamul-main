import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Last-resort boundary so a render error (or a failed lazy-chunk load after
 * a redeploy) shows a recoverable message instead of a blank page.
 */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="min-h-screen bg-[#F9F9F7] text-[#121212] flex items-center justify-center px-6 py-16">
        <div className="max-w-md text-center">
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-3">
            Something went wrong
          </h1>
          <p className="text-sm md:text-base text-[#595959] leading-relaxed mb-8">
            This page hit an unexpected error. Reloading usually fixes it —
            if it keeps happening, please reach me by email at{" "}
            <a
              href="mailto:ihmunna1234@gmail.com"
              className="font-semibold text-[#C93A1E] underline underline-offset-2"
            >
              ihmunna1234@gmail.com
            </a>
            .
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-[#121212] hover:bg-[#C93A1E] text-white text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C93A1E]"
            >
              Reload page
            </button>
            <a
              href="/"
              className="px-6 py-3 rounded-xl border border-black/15 hover:border-[#C93A1E] hover:text-[#C93A1E] text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C93A1E]"
            >
              Go to homepage
            </a>
          </div>
        </div>
      </main>
    );
  }
}
