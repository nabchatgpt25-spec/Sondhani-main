import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, PauseCircle } from 'lucide-react';
import { Donor } from '../../types';

interface EligibilityCooldownRingProps {
  donor: Donor;
  compact?: boolean;
}

const STANDARD_INTERVAL_DAYS = 90;

function parseIsoDay(value?: string): number | null {
  if (!value || value.toLowerCase() === 'ready') return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

export const EligibilityCooldownRing: React.FC<EligibilityCooldownRingProps> = ({
  donor,
  compact = false,
}) => {
  const stats = useMemo(() => {
    const nowMs = Date.now();
    const dayMs = 1000 * 60 * 60 * 24;
    const lastMs = parseIsoDay(donor.lastDonationDate);
    const nextMs = parseIsoDay(donor.estimatedNextEligibility);

    if (donor.availabilityStatus === 'inactive') {
      return {
        percent: 0,
        daysElapsed: 0,
        daysRemaining: null as number | null,
        totalDays: STANDARD_INTERVAL_DAYS,
        state: 'inactive' as const,
      };
    }

    if (
      donor.availabilityStatus === 'available' ||
      (donor.estimatedNextEligibility || '').toLowerCase() === 'ready'
    ) {
      return {
        percent: 100,
        daysElapsed: STANDARD_INTERVAL_DAYS,
        daysRemaining: 0,
        totalDays: STANDARD_INTERVAL_DAYS,
        state: 'ready' as const,
      };
    }

    if (lastMs !== null) {
      const totalDays =
        nextMs !== null && nextMs > lastMs
          ? Math.max(1, Math.round((nextMs - lastMs) / dayMs))
          : STANDARD_INTERVAL_DAYS;
      const elapsedRaw = Math.floor((nowMs - lastMs) / dayMs);
      const daysElapsed = Math.max(0, Math.min(totalDays, elapsedRaw));
      const daysRemaining = Math.max(0, totalDays - daysElapsed);
      const percent = Math.round((daysElapsed / totalDays) * 100);
      return {
        percent,
        daysElapsed,
        daysRemaining,
        totalDays,
        state: daysRemaining === 0 ? ('ready' as const) : ('cooldown' as const),
      };
    }

    if (nextMs !== null) {
      const remaining = Math.max(0, Math.ceil((nextMs - nowMs) / dayMs));
      const elapsed = Math.max(0, STANDARD_INTERVAL_DAYS - remaining);
      return {
        percent: Math.round((elapsed / STANDARD_INTERVAL_DAYS) * 100),
        daysElapsed: elapsed,
        daysRemaining: remaining,
        totalDays: STANDARD_INTERVAL_DAYS,
        state: remaining === 0 ? ('ready' as const) : ('cooldown' as const),
      };
    }

    return {
      percent: 50,
      daysElapsed: 45,
      daysRemaining: 45,
      totalDays: STANDARD_INTERVAL_DAYS,
      state: 'cooldown' as const,
    };
  }, [donor.availabilityStatus, donor.estimatedNextEligibility, donor.lastDonationDate]);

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

  const strokeColor =
    stats.state === 'ready'
      ? '#10B981'
      : stats.state === 'inactive'
      ? '#64748B'
      : '#F59E0B';

  const statusLabel =
    stats.state === 'ready'
      ? 'Ready Interval'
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
            strokeOpacity={0.75}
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
          <span className={`${compact ? 'text-xs' : 'text-sm'} font-black text-white tabular-nums`}>
            {stats.state === 'inactive' ? '—' : `${stats.percent}%`}
          </span>
          <span className="text-[9px] font-bold uppercase tracking-wider text-neutral-400 mt-0.5 tabular-nums">
            {stats.state === 'inactive' ? 'Off' : `${stats.daysElapsed}/${stats.totalDays}d`}
          </span>
        </div>
      </div>

      <div className="space-y-0.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-white">
          {stats.state === 'ready' ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          ) : stats.state === 'inactive' ? (
            <PauseCircle className="w-3.5 h-3.5 text-neutral-400" />
          ) : (
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>{statusLabel}</span>
        </div>
        <p className="text-[11px] text-neutral-400 tabular-nums">
          {stats.state === 'ready'
            ? 'Standard 90-day rest met'
            : stats.state === 'inactive'
            ? 'Directory availability paused'
            : `Target: ${donor.estimatedNextEligibility}`}
        </p>
      </div>
    </div>
  );
};
