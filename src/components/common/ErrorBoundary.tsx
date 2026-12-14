import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button, Card } from '../ui';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  declare props: Readonly<{ children: React.ReactNode }>;
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Unexpected interface error',
    };
  }

  componentDidCatch(error: unknown) {
    console.error('Sondhani UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-6">
          <Card padding="lg" className="max-w-md w-full text-center space-y-4 shadow-[var(--shadow-md)]">
            <div className="w-12 h-12 rounded-[var(--radius-md)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] flex items-center justify-center mx-auto text-[var(--accent-secondary)]">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Something went wrong
              </h1>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                The interface encountered an unexpected error. Your session and saved donor records remain intact.
              </p>
            </div>
            {this.state.errorMessage && (
              <p className="text-[11px] font-mono text-[var(--status-danger-text)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] rounded-[var(--radius-sm)] px-3 py-2 break-words">
                {this.state.errorMessage}
              </p>
            )}
            <Button
              variant="primary"
              size="md"
              onClick={() => window.location.reload()}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reload Application
            </Button>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
