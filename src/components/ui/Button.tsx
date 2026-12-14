import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'crimson'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white border border-transparent shadow-[var(--shadow-xs)]',
  crimson:
    'bg-[var(--accent-secondary)] hover:bg-[var(--accent-secondary-hover)] text-white border border-transparent shadow-[var(--shadow-xs)]',
  secondary:
    'bg-[var(--bg-inset)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]',
  outline:
    'bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-[var(--text-primary)] border border-[var(--border-subtle)]',
  ghost:
    'bg-transparent hover:bg-[var(--bg-inset)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent',
  danger:
    'bg-[var(--status-danger-bg)] hover:bg-[var(--accent-secondary)] text-[var(--status-danger-text)] hover:text-white border border-[var(--status-danger-border)]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-xs rounded-[var(--radius-sm)] gap-1.5',
  md: 'min-h-[40px] px-4 py-2 text-[13px] rounded-[var(--radius-md)] gap-2',
  lg: 'min-h-[46px] px-5 py-2.5 text-sm rounded-[var(--radius-card)] gap-2',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`btn-tactile inline-flex items-center justify-center font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span className="shrink-0 flex items-center">{rightIcon}</span>
      )}
    </button>
  );
};
