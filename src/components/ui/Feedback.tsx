import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { Button } from './Button';

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}> = ({ icon, title, description, action, actionLabel, onAction, className = '' }) => (
  <div
    className={`rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center space-y-3 ${className}`}
  >
    {icon && (
      <div className="w-11 h-11 rounded-[var(--radius-md)] bg-[var(--bg-inset)] border border-[var(--border-subtle)] text-[var(--text-muted)] flex items-center justify-center mx-auto">
        {icon}
      </div>
    )}
    <div className="space-y-1 max-w-md mx-auto">
      <h3 className="font-display font-bold text-base text-[var(--text-primary)]">{title}</h3>
      <p className="text-xs text-[var(--text-muted)] leading-relaxed">{description}</p>
    </div>
    {action ? (
      <div className="pt-1">{action}</div>
    ) : actionLabel && onAction ? (
      <div className="pt-1">
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      </div>
    ) : null}
  </div>
);

export const Skeleton: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div className={`sdn-skeleton ${className}`} aria-hidden="true" />
);

export const DonorCardSkeleton: React.FC = () => (
  <div className="rounded-[22px] border border-white/85 dark:border-white/10 bg-white/70 dark:bg-[#141922]/80 backdrop-blur-xl p-4 xl:p-[18px] space-y-3 shadow-[0_18px_42px_-16px_rgba(165,24,48,0.10)]">
    <div className="flex items-start justify-between gap-2.5">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <Skeleton className="w-12 h-12 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-3/4 rounded-full" />
          <Skeleton className="h-3 w-4/5 rounded-full" />
        </div>
      </div>
      <Skeleton className="w-10 h-12 rounded-2xl shrink-0" />
    </div>
    <Skeleton className="h-10 w-full rounded-2xl" />
    <div className="flex gap-2 pt-0.5">
      <Skeleton className="h-9 flex-1 rounded-full" />
      <Skeleton className="h-9 flex-[1.2] rounded-full" />
    </div>
  </div>
);

export const Tooltip: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <span className="relative group inline-flex items-center">
    {children}
    <span
      role="tooltip"
      className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 rounded-[var(--radius-xs)] bg-[var(--text-primary)] text-[var(--bg-surface)] text-[11px] font-medium whitespace-nowrap shadow-[var(--shadow-sm)] z-40"
    >
      {label}
    </span>
  </span>
);

export const ToastBanner: React.FC<{
  message: string;
  tone?: 'info' | 'success' | 'warning';
  onDismiss?: () => void;
}> = ({ message, tone = 'info', onDismiss }) => {
  const Icon =
    tone === 'success' ? CheckCircle2 : tone === 'warning' ? AlertTriangle : Info;
  const iconTone =
    tone === 'success'
      ? 'text-[var(--accent-sage-ink)]'
      : tone === 'warning'
      ? 'text-[var(--status-warning-text)]'
      : 'text-[var(--accent-primary)] dark:text-[#F4A5B5]';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-4 py-3 shadow-[var(--shadow-md)] flex items-start gap-2.5 animate-scale-up"
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconTone}`} aria-hidden="true" />
      <p className="text-xs font-medium leading-relaxed flex-1">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export const StatBar: React.FC<{
  label: string;
  value: number;
  max: number;
  sublabel?: string;
  accent?: 'primary' | 'crimson' | 'sage';
}> = ({ label, value, max, sublabel, accent = 'primary' }) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const barColor =
    accent === 'crimson'
      ? 'bg-[var(--accent-secondary)]'
      : accent === 'sage'
      ? 'bg-[var(--accent-sage)]'
      : 'bg-[var(--accent-primary)]';

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-[var(--text-primary)]">{label}</span>
        <span className="font-mono text-[var(--text-muted)] tabular-nums">
          {value}
          {sublabel ? ` · ${sublabel}` : ''}
        </span>
      </div>
      <div className="h-2 rounded-full bg-[var(--bg-inset)] overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
