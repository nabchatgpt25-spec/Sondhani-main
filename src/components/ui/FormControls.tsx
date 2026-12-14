import React from 'react';
import { ChevronDown } from 'lucide-react';

interface FieldBaseProps {
  label?: string;
  hint?: string;
  error?: string;
  id?: string;
  required?: boolean;
}

const INPUT_BASE_CLASS =
  'w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/65 text-sm transition-colors focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed';

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'>,
    FieldBaseProps {
  leftIcon?: React.ReactNode;
  rightAdornment?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  hint,
  error,
  id,
  required,
  leftIcon,
  rightAdornment,
  className = '',
  ...props
}) => {
  const autoId = React.useId();
  const inputId = id || autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
          {label}
          {required && <span className="text-[var(--accent-secondary)] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3.5 text-[var(--text-muted)] pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          className={`${INPUT_BASE_CLASS} min-h-[42px] py-2 ${
            leftIcon ? 'pl-10' : 'px-3.5'
          } ${rightAdornment ? 'pr-10' : 'pr-3.5'} ${
            error ? 'border-[var(--accent-secondary)]' : ''
          } ${className}`}
          {...props}
        />
        {rightAdornment && (
          <span className="absolute right-3 flex items-center text-[var(--text-muted)]">
            {rightAdornment}
          </span>
        )}
      </div>
      {error ? (
        <p className="text-[11px] font-medium text-[var(--status-danger-text)]">{error}</p>
      ) : (
        hint && <p className="text-[11px] text-[var(--text-muted)]">{hint}</p>
      )}
    </div>
  );
};

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>,
    FieldBaseProps {}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  hint,
  error,
  id,
  required,
  className = '',
  rows = 3,
  ...props
}) => {
  const autoId = React.useId();
  const fieldId = id || autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
          {label}
          {required && <span className="text-[var(--accent-secondary)] ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        className={`${INPUT_BASE_CLASS} px-3.5 py-2.5 leading-relaxed ${
          error ? 'border-[var(--accent-secondary)]' : ''
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="text-[11px] font-medium text-[var(--status-danger-text)]">{error}</p>
      ) : (
        hint && <p className="text-[11px] text-[var(--text-muted)]">{hint}</p>
      )}
    </div>
  );
};

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'id'>,
    FieldBaseProps {
  options?: Array<{ value: string; label: string }>;
}

export const Select: React.FC<SelectProps> = ({
  label,
  hint,
  error,
  id,
  required,
  options,
  children,
  className = '',
  ...props
}) => {
  const autoId = React.useId();
  const fieldId = id || autoId;

  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold text-[var(--text-primary)]"
        >
          {label}
          {required && <span className="text-[var(--accent-secondary)] ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        <select
          id={fieldId}
          required={required}
          aria-invalid={Boolean(error)}
          className={`${INPUT_BASE_CLASS} min-h-[42px] pl-3.5 pr-9 py-2 appearance-none cursor-pointer ${
            error ? 'border-[var(--accent-secondary)]' : ''
          } ${className}`}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        <ChevronDown
          className="w-4 h-4 text-[var(--text-muted)] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p className="text-[11px] font-medium text-[var(--status-danger-text)]">{error}</p>
      ) : (
        hint && <p className="text-[11px] text-[var(--text-muted)]">{hint}</p>
      )}
    </div>
  );
};
