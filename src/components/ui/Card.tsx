import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  tone?: 'surface' | 'inset';
}

const PADDING_MAP: Record<NonNullable<CardProps['padding']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  interactive = false,
  padding = 'md',
  tone = 'surface',
  className = '',
  children,
  ...props
}) => {
  const toneClass =
    tone === 'inset'
      ? 'bg-[var(--bg-inset)] border border-[var(--border-subtle)]'
      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-xs)]';

  const interactiveClass = interactive
    ? 'transition-all duration-150 hover:border-[var(--accent-primary)]/40 hover:shadow-[var(--shadow-sm)]'
    : '';

  return (
    <div
      className={`rounded-[var(--radius-card)] ${toneClass} ${interactiveClass} ${PADDING_MAP[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, className = '' }) => (
  <div className={`flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)] ${className}`}>
    <div className="min-w-0">
      <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] leading-snug">
        {title}
      </h3>
      {subtitle && (
        <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">{subtitle}</p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const CardFooter: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <div className={`pt-4 mt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 ${className}`}>
    {children}
  </div>
);
