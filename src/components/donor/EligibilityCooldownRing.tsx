import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, PauseCircle } from 'lucide-react';
import { Donor } from '../../types';
import { evaluateDonorEligibility } from '../../utils/bloodUtils';

interface EligibilityCooldownRingProps {
  donor: Donor;
  compact?: boolean;
}

export const EligibilityCooldownRing: React.FC<EligibilityCooldownRingProps> = ({
  donor,
  compact = false,
}) => {
  const stats = useMemo(() => evaluateDonorEligibility(donor), [
    donor.availabilityStatus,
    donor.estimatedNextEligibility,
    donor.lastDonationDate,
  ]);

  const size = compact ? 68 : 88;
  const strokeWidth = compact ? 6 : 7;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (stats.percent / 100) * circumference;

  const [animatedOffset, setAnimatedOffset] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return targetOffset;
    }
    return circumference;
  });

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setAnimatedOffset(targetOffset);
      return;
    }
    const raf = requestAnimationFrame(() => {
      setAnimatedOffset(targetOffset);
    });
    return () => cancelAnimationFrame(raf);
  }, [targetOffset]);

  const isReadyLike = stats.state === 'available' || stats.state === 'cooldown_elapsed';

  const strokeColor = isReadyLike
    ? '#3B6B58'
    : stats.state === 'inactive'
    ? '#64748B'
    : '#D97706';

  const statusLabel =
    stats.state === 'available'
      ? 'Ready Interval'
      : stats.state === 'cooldown_elapsed'
      ? 'Rest Complete'
      : stats.state === 'inactive'
      ? 'Paused'
      : `${stats.daysRemaining}d Left`;

  return (
    <div
      className="flex items-center gap-3.5 shrink-0"
      role="status"
      aria-label={`90-day donation interval estimate: ${stats.percent}% complete, ${statusLabel}`}
    >
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border-subtle)"
            strokeOpacity={0.85}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={animatedOffset}
            style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
          <span
            className={`${compact ? 'text-xs' : 'text-sm'} font-mono font-bold text-[var(--text-primary)] tabular-nums`}
          >
            {stats.state === 'inactive' ? '—' : `${stats.percent}%`}
          </span>
          <span className="text-[9px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-0.5 tabular-nums">
            {stats.state === 'inactive' ? 'Off' : `${stats.daysElapsed}/${stats.totalDays}d`}
          </span>
        </div>
      </div>

      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
          {isReadyLike ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-sage-ink)]" />
          ) : stats.state === 'inactive' ? (
            <PauseCircle className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          ) : (
            <Clock className="w-3.5 h-3.5 text-[var(--status-warning-text)]" />
          )}
          <span>{statusLabel}</span>
        </div>
        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
          {stats.state === 'available'
            ? 'Standard 90-day rest met'
            : stats.state === 'cooldown_elapsed'
            ? '90-day interval completed — switch to Available'
            : stats.state === 'inactive'
            ? 'Directory availability paused'
            : `Target: ${stats.nextEligibleDate}`}
        </p>
      </div>
    </div>
  );
};
