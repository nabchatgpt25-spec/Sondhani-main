import React, { useEffect, useId, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  AlertTriangle,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Droplet,
  HeartPulse,
  PauseCircle,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import { AvailabilityStatus, DonationRecord, Donor } from '../../types';
import {
  calculateSmartEligibilityCountdown,
  STANDARD_REST_DAYS,
} from '../../utils/bloodUtils';
import { Button, Card, StatusBadge } from '../ui';

interface SmartEligibilityCountdownWidgetProps {
  donor: Donor;
  donationHistory: DonationRecord[];
  onStatusChange: (status: AvailabilityStatus) => void;
  onOpenRecordDonation: () => void;
}

const INTERVAL_OPTIONS = [
  { days: STANDARD_REST_DAYS, label: '90d Standard', note: 'SZMC Whole Blood' },
  { days: 120, label: '120d Extended', note: '4-Month Rest' },
] as const;

function formatReadableDate(isoDate: string | null): string {
  if (!isoDate) return 'Eligible Immediately';
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function buildEligibilityIcs(donorName: string, eligibleDateIso: string, intervalDays: number): string {
  const compactDate = eligibleDateIso.replace(/-/g, '');
  const nextDay = new Date(`${eligibleDateIso}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const compactEnd = nextDay.toISOString().slice(0, 10).replace(/-/g, '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sondhani SZMC//Donor Eligibility Reminder//EN',
    'BEGIN:VEVENT',
    `UID:sondhani-eligibility-${compactDate}@szmc.edu.bd`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compactDate}`,
    `DTEND;VALUE=DATE:${compactEnd}`,
    'SUMMARY:Sondhani SZMC — Eligible for Next Blood Donation',
    `DESCRIPTION:${donorName}, your ${intervalDays}-day recovery interval is complete. Subject to routine SZMC blood bank screening, you can mark yourself available to donate again.`,
    'LOCATION:Shaheed Ziaur Rahman Medical College (SZMC), Bogura',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export const SmartEligibilityCountdownWidget: React.FC<SmartEligibilityCountdownWidgetProps> = ({
  donor,
  donationHistory,
  onStatusChange,
  onOpenRecordDonation,
}) => {
  const [intervalDays, setIntervalDays] = useState<number>(STANDARD_REST_DAYS);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [calendarSaved, setCalendarSaved] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const uid = useId().replace(/:/g, '');

  const countdown = useMemo(
    () => calculateSmartEligibilityCountdown(donor, donationHistory, intervalDays, nowMs),
    [donor, donationHistory, intervalDays, nowMs]
  );

  // Tick every second only when an active cooldown countdown is running
  useEffect(() => {
    if (countdown.isEligibleNow) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown.isEligibleNow]);

  const size = 124;
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const innerTickRadius = radius - 10;
  const circumference = 2 * Math.PI * radius;
  const clampedPercent = Math.max(0, Math.min(100, countdown.progressPercent));
  const targetOffset = circumference - (clampedPercent / 100) * circumference;

  const isPaused = donor.availabilityStatus === 'inactive';
  const isEligibleActive = countdown.isEligibleNow && !isPaused;

  const strokeColor = isEligibleActive
    ? '#2E7D5E'
    : isPaused
    ? '#64748B'
    : '#D97706';

  const gradientStops = isEligibleActive
    ? { start: '#22C55E', mid: '#2E7D5E', end: '#15803D' }
    : isPaused
    ? { start: '#94A3B8', mid: '#64748B', end: '#475569' }
    : { start: '#F59E0B', mid: '#D97706', end: '#B92F45' };

  // Rotation angle in degrees for the glowing arc tip dot (0% = top 12 o'clock)
  const tipAngleDeg = (clampedPercent / 100) * 360;

  const pad2 = (n: number) => String(n).padStart(2, '0');

  const handleDownloadReminder = () => {
    if (!countdown.nextEligibleDateIso) return;
    const ics = buildEligibilityIcs(donor.fullName, countdown.nextEligibleDateIso, intervalDays);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sondhani-next-donation-${countdown.nextEligibleDateIso}.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 3000);
  };

  const milestones = [
    { label: 'Plasma', day: 2 },
    { label: 'RBC Rebuild', day: 42 },
    { label: 'Iron Stores', day: 75 },
    { label: 'Eligible', day: intervalDays },
  ];

  const statusTone = countdown.isEligibleNow
    ? isPaused
      ? 'neutral'
      : 'success'
    : 'warning';

  const statusBadgeText = countdown.isEligibleNow
    ? isPaused
      ? 'Directory Paused'
      : 'Eligible Now'
    : 'Recovery Cooldown';

  const ringSpringTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 52, damping: 16, mass: 0.9 };

  return (
    <Card padding="lg" className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
            <h3 className="font-display font-bold text-base sm:text-lg text-[var(--text-primary)] tracking-tight">
              Smart Donation Eligibility Countdown
            </h3>
            <span className="inline-flex items-center gap-1.5">
              {isEligibleActive && (
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  {!prefersReducedMotion && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                  )}
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600 dark:bg-emerald-400" />
                </span>
              )}
              <StatusBadge label={statusBadgeText} tone={statusTone} />
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            {countdown.resolvedLastDonationDate
              ? `Calculated from your latest verified donation on ${formatReadableDate(
                  countdown.resolvedLastDonationDate
                )}`
              : 'Calculated from your Sondhani donor profile and verified donation history'}
          </p>
        </div>

        {/* Interval Selector */}
        <div
          role="group"
          aria-label="Rest interval standard"
          className="inline-flex items-center p-1 rounded-[var(--radius-md)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] self-start sm:self-auto shrink-0"
        >
          {INTERVAL_OPTIONS.map((opt) => {
            const active = intervalDays === opt.days;
            return (
              <button
                key={opt.days}
                type="button"
                onClick={() => setIntervalDays(opt.days)}
                aria-pressed={active}
                className={`px-2.5 py-1.5 rounded-[var(--radius-sm)] text-[11px] font-mono font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Countdown Hero Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center rounded-[var(--radius-card)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-4 sm:p-5">
        {/* Left: Smooth Circular Progress Gauge + Eligibility Pulse Animation */}
        <div className="lg:col-span-5 flex items-center gap-4 sm:gap-5">
          <div
            className="relative flex items-center justify-center shrink-0"
            style={{ width: size, height: size }}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={clampedPercent}
            aria-label={`Recovery progress ${clampedPercent}%, ${countdown.exactDaysRemaining} days remaining`}
          >
            {/* Eligibility-Reached Multi-Layer Pulse Aura & Expanding Halo Rings */}
            {isEligibleActive && (
              <>
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1 rounded-full bg-emerald-500/20 dark:bg-emerald-400/20 blur-md"
                  animate={
                    prefersReducedMotion
                      ? { opacity: 0.3 }
                      : { scale: [0.96, 1.09, 0.96], opacity: [0.22, 0.45, 0.22] }
                  }
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                />
                {!prefersReducedMotion && (
                  <>
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-emerald-500/55 dark:border-emerald-400/55"
                      initial={{ scale: 0.94, opacity: 0.6 }}
                      animate={{ scale: 1.24, opacity: 0 }}
                      transition={{ duration: 2.2, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <motion.span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-emerald-500/40 dark:border-emerald-400/40"
                      initial={{ scale: 0.94, opacity: 0.5 }}
                      animate={{ scale: 1.24, opacity: 0 }}
                      transition={{
                        duration: 2.2,
                        delay: 1.1,
                        repeat: Infinity,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    />
                  </>
                )}
              </>
            )}

            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="relative z-10 -rotate-90 overflow-visible"
            >
              <defs>
                <linearGradient id={`elig-grad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={gradientStops.start} />
                  <stop offset="55%" stopColor={gradientStops.mid} />
                  <stop offset="100%" stopColor={gradientStops.end} />
                </linearGradient>
              </defs>

              {/* Subtle inner precision dial ticks */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={innerTickRadius}
                fill="none"
                stroke="var(--border-subtle)"
                strokeOpacity={0.7}
                strokeWidth={1.5}
                strokeDasharray="2 5.5"
              />

              {/* Background Track */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="var(--border-subtle)"
                strokeOpacity={0.85}
                strokeWidth={strokeWidth}
              />

              {/* Smooth Spring-Animated Gradient Progress Arc */}
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={`url(#elig-grad-${uid})`}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: prefersReducedMotion ? targetOffset : circumference }}
                animate={{ strokeDashoffset: targetOffset }}
                transition={ringSpringTransition}
                style={{
                  filter: isEligibleActive
                    ? 'drop-shadow(0 0 6px rgba(34, 197, 94, 0.42))'
                    : 'drop-shadow(0 0 4px rgba(217, 119, 6, 0.25))',
                }}
              />
            </svg>

            {/* Smoothly Orbiting Glowing Arc Tip Marker (during active progress) */}
            {clampedPercent > 0 && clampedPercent < 100 && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                initial={{ rotate: prefersReducedMotion ? tipAngleDeg : 0 }}
                animate={{ rotate: tipAngleDeg }}
                transition={ringSpringTransition}
              >
                <span
                  className="absolute left-1/2 -translate-x-1/2 rounded-full border-2 border-[var(--bg-canvas)] shadow-sm"
                  style={{
                    top: strokeWidth / 2 - 5,
                    width: 10,
                    height: 10,
                    backgroundColor: gradientStops.start,
                    boxShadow: `0 0 8px ${gradientStops.start}`,
                  }}
                />
              </motion.div>
            )}

            {/* Center Gauge Readout */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center leading-none">
              {isEligibleActive ? (
                <motion.div
                  className="flex flex-col items-center"
                  animate={prefersReducedMotion ? undefined : { scale: [1, 1.045, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-0.5" />
                  <span className="font-display text-lg font-extrabold text-[var(--status-success-text)] tabular-nums">
                    0d
                  </span>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mt-0.5">
                    Ready
                  </span>
                </motion.div>
              ) : (
                <>
                  <span className="font-display text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
                    {countdown.exactDaysRemaining}
                  </span>
                  <span className="text-[9px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-1">
                    {countdown.exactDaysRemaining === 1 ? 'Day Left' : 'Days Left'}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[var(--accent-primary)] dark:text-[#F4A5B5] mt-0.5 tabular-nums">
                    {clampedPercent}%
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="min-w-0 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
              {countdown.isEligibleNow ? (
                isPaused ? (
                  <PauseCircle className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-sage-ink)] shrink-0" />
                )
              ) : (
                <HeartPulse className="w-4 h-4 text-[var(--status-warning-text)] shrink-0" />
              )}
              <span className="truncate">{countdown.recoveryStage.label}</span>
            </div>

            {countdown.isEligibleNow ? (
              <p className="font-display text-xl sm:text-2xl font-bold text-[var(--status-success-text)] leading-tight">
                {countdown.hasDonationHistory ? 'Ready to Donate' : 'Ready for 1st Donation'}
              </p>
            ) : (
              <div>
                <p className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] tabular-nums leading-tight">
                  {countdown.exactDaysRemaining}{' '}
                  <span className="text-sm font-semibold text-[var(--text-muted)]">
                    {countdown.exactDaysRemaining === 1 ? 'day' : 'days'} until eligible
                  </span>
                </p>
                <p className="mt-1 font-mono text-[11px] font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] tabular-nums">
                  {countdown.liveCountdown.days}d : {pad2(countdown.liveCountdown.hours)}h :{' '}
                  {pad2(countdown.liveCountdown.minutes)}m : {pad2(countdown.liveCountdown.seconds)}s
                </p>
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-snug">
              {countdown.recoveryStage.detail}
            </p>
          </div>
        </div>

        {/* Right: Key Dates + Smart Recovery Timeline + Action */}
        <div className="lg:col-span-7 space-y-3.5 lg:border-l lg:border-[var(--border-subtle)] lg:pl-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            <div className="rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Next Eligible
              </span>
              <p className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] tabular-nums truncate">
                {countdown.isEligibleNow
                  ? 'Available Now'
                  : formatReadableDate(countdown.nextEligibleDateIso)}
              </p>
            </div>

            <div className="rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                <Droplet className="w-3 h-3" />
                Days Recovered
              </span>
              <p className="mt-0.5 text-xs font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {countdown.hasDonationHistory
                  ? `${Math.min(countdown.daysElapsed, intervalDays)} / ${intervalDays}d (${countdown.progressPercent}%)`
                  : 'No Cooldown'}
              </p>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Blood Group
              </span>
              <p className="mt-0.5 text-xs font-mono font-bold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                {donor.bloodGroup} · {donor.donationCount} verified
              </p>
            </div>
          </div>

          {/* Biological Recovery Progress Bar + Milestones */}
          <div className="space-y-1.5">
            <div className="h-2 w-full rounded-full bg-[var(--bg-inset)] overflow-hidden border border-[var(--border-subtle)]">
              <div
                className="h-full rounded-full transition-[width] duration-700 ease-out"
                style={{
                  width: `${countdown.progressPercent}%`,
                  backgroundColor: strokeColor,
                }}
              />
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-mono">
              {milestones.map((m) => {
                const reached = !countdown.hasDonationHistory || countdown.daysElapsed >= m.day;
                return (
                  <div
                    key={m.label}
                    className={`flex flex-col ${
                      m.day === intervalDays
                        ? 'items-end text-right'
                        : m.day === 2
                        ? 'items-start text-left'
                        : 'items-center text-center'
                    }`}
                  >
                    <span
                      className={`font-semibold ${
                        reached ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {m.label}
                    </span>
                    <span className="text-[var(--text-muted)] tabular-nums">Day {m.day}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contextual Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {countdown.pendingDonationDate ? (
              <span className="text-[11px] font-medium text-[var(--status-warning-text)]">
                Pending verification submission from {countdown.pendingDonationDate}
              </span>
            ) : (
              <span className="text-[11px] text-[var(--text-muted)]">
                {countdown.isEligibleNow
                  ? 'You can schedule or log a new SZMC donation anytime.'
                  : `Rest window completes in ${Math.floor(countdown.exactDaysRemaining / 7)}w ${
                      countdown.exactDaysRemaining % 7
                    }d.`}
              </span>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {!countdown.isEligibleNow && countdown.nextEligibleDateIso && (
                <Button variant="secondary" size="sm" onClick={handleDownloadReminder}>
                  <CalendarPlus className="w-3.5 h-3.5" />
                  <span>{calendarSaved ? 'Reminder Saved (.ics)' : 'Add to Calendar'}</span>
                </Button>
              )}

              {countdown.statusMismatch === 'marked_available_during_cooldown' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onStatusChange('ineligible')}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Switch to Cooldown</span>
                </Button>
              )}

              {countdown.isEligibleNow && donor.availabilityStatus !== 'available' && (
                <Button variant="sage" size="sm" onClick={() => onStatusChange('available')}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Mark Myself Available</span>
                </Button>
              )}

              {countdown.isEligibleNow && donor.availabilityStatus === 'available' && (
                <Button variant="primary" size="sm" onClick={onOpenRecordDonation}>
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Record Donation</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Mismatch Safety Callout */}
      {countdown.statusMismatch === 'marked_available_during_cooldown' && (
        <div
          role="alert"
          className="p-3 rounded-[var(--radius-md)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)] flex items-start gap-2.5 text-xs"
        >
          <AlertTriangle className="w-4 h-4 text-[var(--status-danger-text)] shrink-0 mt-0.5" />
          <p className="text-[var(--status-danger-text)] text-[11px] leading-relaxed">
            <strong>Cooldown Safety Alert:</strong> Your directory status is currently set to{' '}
            <strong>Available</strong>, but only {countdown.daysElapsed} days have passed since your{' '}
            {countdown.resolvedLastDonationDate} donation ({countdown.exactDaysRemaining} days left
            for a {intervalDays}-day rest interval). Consider switching to Cooldown until{' '}
            {formatReadableDate(countdown.nextEligibleDateIso)}.
          </p>
        </div>
      )}

      {/* Mandatory Medical Screening Notice */}
      <div className="p-3 rounded-[var(--radius-md)] bg-[var(--status-warning-bg)] border border-[var(--status-warning-border)] flex items-start gap-2.5 text-xs">
        <AlertTriangle className="w-4 h-4 text-[var(--status-warning-text)] shrink-0 mt-0.5" />
        <p className="text-[var(--status-warning-text)] text-[11px] leading-relaxed">
          <strong>Mandatory Medical Notice:</strong> This countdown is an informational estimate
          based on standard {intervalDays}-day rest intervals. The system does NOT present software
          calculations as medical clearance. Actual donation eligibility is determined by physical
          medical screening, hemoglobin estimation, and blood bank safety protocols at SZMC
          Hospital.
        </p>
      </div>
    </Card>
  );
};
