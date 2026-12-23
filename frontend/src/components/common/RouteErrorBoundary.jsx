import { Component } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, Store } from 'lucide-react';

/**
 * KalaSangam Route Error Boundary.
 * Prevents blank white screens on unexpected render/chunk failures without
 * exposing raw JavaScript error stacks to buyers or artisans.
 */
export class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('[KalaSangam Route Error]', error, info);
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAF7F2] px-5 py-16">
        <div className="w-full max-w-md rounded-[28px] border border-[#E8E0D4] bg-white p-8 text-center shadow-[0_20px_50px_-28px_rgba(30,26,22,0.18)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCF4F0] text-[#B8502C]">
            <AlertTriangle className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-medium text-[#1E1A16]">
            Something went wrong
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#52493F]">
            This page couldn’t finish loading right now. Please try again or return safely to the marketplace.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full bg-[#B8502C] px-5 text-sm font-semibold text-white transition hover:bg-[#963E1F] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </button>
            <Link
              to="/marketplace"
              onClick={this.handleRetry}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-full border border-[#DFD5C5] bg-white px-5 text-sm font-semibold text-[#1E1A16] transition hover:border-[#1E1A16]"
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
