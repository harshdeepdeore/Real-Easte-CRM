import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '../ui/Button';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6" role="status" aria-label="Loading dashboard">
      {/* Overview indicators skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="h-[88px] rounded-[10px] bg-[var(--color-surface)] border border-[var(--color-rule)] p-4 flex flex-col justify-between animate-pulse"
          >
            <div className="h-3 w-28 rounded bg-[var(--color-surface-muted)]" />
            <div className="h-6 w-12 rounded bg-[var(--color-surface-muted)]" />
          </div>
        ))}
      </div>

      {/* Main grid skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 rounded-[10px] bg-[var(--color-surface)] border border-[var(--color-rule)] p-5 space-y-4 animate-pulse">
          <div className="h-4 w-44 rounded bg-[var(--color-surface-muted)]" />
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="h-12 rounded-lg bg-[var(--color-surface-subtle)]" />
          ))}
        </div>

        <div className="xl:col-span-4 space-y-6">
          <div className="h-64 rounded-[10px] bg-[var(--color-surface)] border border-[var(--color-rule)] p-5 animate-pulse" />
          <div className="h-56 rounded-[10px] bg-[var(--color-surface)] border border-[var(--color-rule)] p-5 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

interface SectionErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const SectionErrorState: React.FC<SectionErrorStateProps> = ({
  title = 'Unable to load this section',
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="rounded-[10px] bg-[var(--color-surface)] border border-[var(--color-danger-border)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[var(--color-danger-soft)] text-[var(--color-danger)] flex items-center justify-center shrink-0">
          <AlertCircle className="w-4 h-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--color-ink)]">{title}</p>
          <p className="text-xs text-[var(--color-muted)] mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          onClick={onRetry}
        >
          Retry
        </Button>
      )}
    </div>
  );
};

interface SectionBoundaryState {
  hasError: boolean;
}

export class DashboardSectionBoundary extends React.Component<
  { children: React.ReactNode; sectionName: string },
  SectionBoundaryState
> {
  constructor(props: { children: React.ReactNode; sectionName: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): SectionBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <SectionErrorState
          title={`${this.props.sectionName} could not be displayed`}
          message="An unexpected display error occurred while rendering this section."
          onRetry={() => this.setState({ hasError: false })}
        />
      );
    }
    return this.props.children;
  }
}
