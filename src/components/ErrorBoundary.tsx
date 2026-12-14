import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  componentStack: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      componentStack: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    this.setState({
      error,
      componentStack: info.componentStack || '',
    });
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (
      this.state.hasError &&
      this.props.resetKey !== undefined &&
      this.props.resetKey !== prevProps.resetKey
    ) {
      this.setState({
        hasError: false,
        error: null,
        componentStack: '',
      });
    }
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleGoHome = (): void => {
    this.setState({ hasError: false, error: null, componentStack: '' });
    if (window.location.pathname !== '/') {
      window.location.assign('/');
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const message = this.state.error?.message || 'An unexpected rendering error occurred.';
    const errorName = this.state.error?.name || 'RuntimeError';
    const stack = this.state.error?.stack || '';

    return (
      <div
        role="alert"
        className="flex min-h-screen w-full items-center justify-center bg-[#090C14] p-4 text-[#F8FAFC]"
      >
        <div className="w-full max-w-2xl rounded-2xl bg-[#141A29] p-6 shadow-2xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-lg bg-[#2A1620] px-3 py-1 text-xs font-bold text-[#FCA5A5]">
            <span>{errorName}</span>
          </div>

          <h1 className="mt-4 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Application Error Caught
          </h1>
          <p className="mt-2 text-sm text-[#CBD5E1]">
            A component failed while rendering this view. Error details are shown below:
          </p>

          <div className="mt-4 rounded-xl bg-[#0B0F1A] p-4 font-mono text-xs text-[#FCA5A5]">
            <p className="font-bold break-words">{message}</p>
            {(stack || this.state.componentStack) && (
              <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap break-words text-[11px] leading-relaxed text-[#94A3B8]">
                {stack}
                {this.state.componentStack ? `\nComponent Stack:${this.state.componentStack}` : ''}
              </pre>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="btn-3d btn-3d-primary px-4 py-2 text-xs sm:text-sm"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={this.handleGoHome}
              className="btn-3d btn-3d-secondary px-4 py-2 text-xs sm:text-sm"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }
}
