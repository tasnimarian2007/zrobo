import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: React.ReactNode;
  onResetApp?: () => void;
}

interface State {
  hasError: boolean;
  message: string;
}

export class PlaygroundErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    // Keep error isolated inside Playground boundary
    console.error('[ZRobo Playground] ErrorBoundary caught:', error);
  }

  handleRecover = (): void => {
    this.setState({ hasError: false, message: '' });
    this.props.onResetApp?.();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#0f1218] p-6 text-[#e8ecf3]">
          <div className="max-w-md border border-[#263044] bg-[#141923] p-6 rounded-lg">
            <div className="flex items-center gap-3 text-amber-400 mb-3">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <h2 className="text-base font-semibold text-[#f1f5f9]">
                Playground encountered an error
              </h2>
            </div>
            <p className="text-sm text-[#9aa6bd] mb-5 leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="inline-flex items-center gap-2 rounded-md bg-[#3b82f6] px-4 py-2 text-sm font-medium text-white hover:bg-[#2563eb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b82f6] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-4 w-4" />
              Reload Playground
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
