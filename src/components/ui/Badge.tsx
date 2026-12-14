import React from 'react';
import type { BloodGroup } from '../../types';
import { getBloodGroupTone, type BadgeToneSpec } from '../../utils/designSystem';

const STATUS_TONE_CLASSES: Record<BadgeToneSpec['tone'], string> = {
  success:
    'bg-[var(--status-success-bg)] border-[var(--status-success-border)] text-[var(--status-success-text)]',
  warning:
    'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-text)]',
  danger:
    'bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-text)]',
  burgundy:
    'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)]/25 text-[var(--accent-primary)] dark:text-[#F4A5B5]',
  neutral:
    'bg-[var(--status-neutral-bg)] border-[var(--status-neutral-border)] text-[var(--status-neutral-text)]',
};

export interface StatusBadgeProps {
  label: string;
  tone?: BadgeToneSpec['tone'];
  liveDot?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  liveDot = false,
  icon,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[var(--radius-xs)] border text-[11px] font-semibold tracking-tight whitespace-nowrap shrink-0 ${STATUS_TONE_CLASSES[tone]} ${className}`}
    >
      {liveDot && (
        <span
          className="w-1.5 h-1.5 rounded-full bg-current shrink-0"
          aria-hidden="true"
        />
      )}
      {icon && <span className="shrink-0 flex items-center">{icon}</span>}
      <span>{label}</span>
    </span>
  );
};

export interface BloodGroupBadgeProps {
  bloodGroup: BloodGroup;
  size?: 'sm' | 'md' | 'lg';
  emphasis?: 'solid' | 'tinted';
  className?: string;
}

const BG_SIZE_CLASSES = {
  sm: 'px-2 py-0.5 text-[11px] rounded-[var(--radius-xs)]',
  md: 'px-2.5 py-1 text-xs rounded-[var(--radius-sm)]',
  lg: 'w-12 h-12 text-base rounded-[var(--radius-md)] justify-center',
};

export const BloodGroupBadge: React.FC<BloodGroupBadgeProps> = ({
  bloodGroup,
  size = 'md',
  emphasis = 'tinted',
  className = '',
}) => {
  const tone = getBloodGroupTone(bloodGroup);

  const surfaceClass =
    emphasis === 'solid'
      ? tone === 'crimson'
        ? 'bg-[var(--accent-secondary)] text-white border-transparent'
        : 'bg-[var(--accent-primary)] text-white border-transparent'
      : tone === 'crimson'
      ? 'bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--accent-secondary)] dark:text-[#FCA5A5]'
      : 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)]/25 text-[var(--accent-primary)] dark:text-[#F4A5B5]';

  return (
    <span
      className={`inline-flex items-center font-mono font-bold tracking-wider tabular-nums border whitespace-nowrap shrink-0 ${BG_SIZE_CLASSES[size]} ${surfaceClass} ${className}`}
    >
      {bloodGroup}
    </span>
  );
};

export const MetadataRow: React.FC<{
  items: Array<string | number | null | undefined>;
  className?: string;
}> = ({ items, className = '' }) => {
  const visible = items.filter((x) => x !== null && x !== undefined && String(x).trim() !== '');
  if (visible.length === 0) return null;
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)] ${className}`}>
      {visible.map((item, idx) => (
        <React.Fragment key={`${idx}-${String(item)}`}>
          {idx > 0 && <span aria-hidden="true">·</span>}
          <span className="tabular-nums">{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
};
