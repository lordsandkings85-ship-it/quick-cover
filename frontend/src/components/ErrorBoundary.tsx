import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected UI error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('QuickCover ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f7f8f5] p-6">
          <div className="max-w-md w-full bento-card p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-extrabold text-[#072b1c]">Something went wrong</h1>
            <p className="text-sm text-[#2d463b]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-6 rounded-full bg-[#da6119] hover:bg-[#aa5b28] text-white font-bold text-sm cursor-pointer"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
