import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'Something went wrong.' };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught app error:', error, info);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendly = 'An unexpected error occurred. Please reload the page to try again.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error && typeof parsed.error === 'string') {
          friendly = parsed.error.includes('permissions')
            ? 'You do not have permission to perform that action. Please sign in and try again.'
            : parsed.error;
        }
      } catch {
        // Non-JSON error message
      }

      return (
        <div className="min-h-screen bg-[#F6F5F1] text-[#201F1F] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#D9D6D2] rounded-2xl p-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#bb1e07]/10 text-[#bb1e07] flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-2">Unable to load view</h1>
            <p className="text-sm text-[#57534E] mb-6 leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] text-white text-sm font-semibold hover:bg-[#941705] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
