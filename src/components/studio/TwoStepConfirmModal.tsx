import React, { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, ShieldAlert, X } from 'lucide-react';

export interface TwoStepConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  impactItems?: string[];
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'warning' | 'primary';
  requiredText?: string;
  isBusy?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}

export const TwoStepConfirmModal: React.FC<TwoStepConfirmModalProps> = ({
  isOpen,
  title,
  description,
  impactItems = [],
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Cancel',
  tone = 'danger',
  requiredText,
  isBusy = false,
  onCancel,
  onConfirm,
}) => {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (isOpen) setTyped('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isBusy, onCancel]);

  if (!isOpen) return null;

  const isMatch = !requiredText || typed.trim() === requiredText;
  const buttonClass =
    tone === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : tone === 'warning'
        ? 'bg-amber-600 hover:bg-amber-700 text-white'
        : 'bg-[var(--accent-primary)] hover:opacity-90 text-white';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="two-step-confirm-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-2xl">
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                tone === 'danger'
                  ? 'bg-red-500/12 text-red-600 dark:text-red-400'
                  : tone === 'warning'
                    ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                    : 'bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]'
              }`}
            >
              {tone === 'danger' ? (
                <ShieldAlert className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
            </div>
            <div>
              <h2 id="two-step-confirm-title" className="text-sm font-semibold">
                {title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {(impactItems.length > 0 || requiredText) && (
          <div className="px-5 py-4 space-y-3">
            {impactItems.length > 0 && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 space-y-1.5">
                <p className="text-[11px] font-semibold text-[var(--text-primary)]">
                  What will happen
                </p>
                <ul className="space-y-1 text-xs text-[var(--text-muted)]">
                  {impactItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span aria-hidden="true">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {requiredText && (
              <div className="space-y-1.5">
                <label className="block text-xs text-[var(--text-muted)]">
                  Type <span className="font-mono font-semibold text-[var(--text-primary)]">{requiredText}</span> to confirm:
                </label>
                <input
                  type="text"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={requiredText}
                  autoFocus
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/40"
                />
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!isMatch || isBusy}
            onClick={() => void onConfirm()}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 ${buttonClass}`}
          >
            {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
