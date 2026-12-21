import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { StatsSummary } from '../../types';

interface LiveStatsSectionProps {
  statsSummary?: StatsSummary;
  isLoading?: boolean;
}

function useStaggeredCountUp(
  target: number,
  shouldStart: boolean,
  delayMs: number,
  durationMs = 1250
): number {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [display, setDisplay] = useState<number>(prefersReduced ? target : 0);
  const hasCompletedRef = useRef<boolean>(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target);
      hasCompletedRef.current = true;
      return;
    }

    if (!shouldStart) {
      return;
    }

    if (hasCompletedRef.current) {
      setDisplay(target);
      return;
    }

    if (target <= 0) {
      setDisplay(0);
      return;
    }

    let rafId = 0;
    let delayTimer = 0;

    delayTimer = window.setTimeout(() => {
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 5);
        setDisplay(Math.round(target * eased));

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          setDisplay(target);
          hasCompletedRef.current = true;
        }
      };

      rafId = requestAnimationFrame(step);
    }, delayMs);

    return () => {
      window.clearTimeout(delayTimer);
      cancelAnimationFrame(rafId);
    };
  }, [target, shouldStart, delayMs, durationMs, prefersReduced]);

  return display;
}

interface RedBloodCellProps {
  className?: string;
  rotate?: number;
  scaleY?: number;
  blur?: string;
  opacity?: number;
}

const RedBloodCell: React.FC<RedBloodCellProps> = ({
  className = '',
  rotate = 0,
  scaleY = 0.78,
  blur = 'blur-[0.5px]',
  opacity = 0.92,
}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute ${blur} ${className}`}
      style={{ opacity }}
    >
      <div
        className="w-full h-full"
        style={{ transform: `rotate(${rotate}deg) scaleY(${scaleY})` }}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_14px_20px_rgba(140,8,34,0.34)]">
          <defs>
            <radialGradient id={`rbc-outer-${uid}`} cx="36%" cy="30%" r="72%">
              <stop offset="0%" stopColor="#FF758F" />
              <stop offset="28%" stopColor="#E11D48" />
              <stop offset="68%" stopColor="#A80726" />
              <stop offset="100%" stopColor="#5C0213" />
            </radialGradient>
            <radialGradient id={`rbc-dimple-${uid}`} cx="54%" cy="56%" r="55%">
              <stop offset="0%" stopColor="#4A0210" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#8A0620" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#DC143C" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`rbc-sheen-${uid}`} x1="15%" y1="10%" x2="75%" y2="85%">
              <stop offset="0%" stopColor="#FFF0F3" stopOpacity="0.82" />
              <stop offset="35%" stopColor="#FF8FA3" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="54" fill={`url(#rbc-outer-${uid})`} />
          <ellipse cx="61" cy="61" rx="34" ry="31" fill={`url(#rbc-dimple-${uid})`} />
          <path
            d="M22 44 C26 24, 52 12, 76 18 C52 20, 32 32, 26 52 Z"
            fill={`url(#rbc-sheen-${uid})`}
          />
          <circle
            cx="60"
            cy="60"
            r="53"
            fill="none"
            stroke="rgba(255, 214, 224, 0.35)"
            strokeWidth="1.4"
          />
        </svg>
      </div>
    </div>
  );
};

const GlossyHeartIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={`heart-3d-${uid}`} cx="35%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#FF6B84" />
          <stop offset="45%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#880823" />
        </radialGradient>
      </defs>
      <path
        fill={`url(#heart-3d-${uid})`}
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      />
      <path
        d="M6.2 6.8C6.9 5.7 8 5.2 9.1 5.4"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
};

type OrbKind = 'donors' | 'donations' | 'units' | 'requests';

const CrystalGlassOrb: React.FC<{ kind: OrbKind }> = ({ kind }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <div
      className="relative w-[82px] h-[82px] sm:w-[92px] sm:h-[92px] rounded-full flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1"
      style={{
        background:
          'radial-gradient(125% 125% at 30% 24%, rgba(255,255,255,0.98) 0%, rgba(255,241,246,0.82) 48%, rgba(251,207,223,0.62) 84%, rgba(255,255,255,0.92) 100%)',
        boxShadow:
          '0 14px 28px -8px rgba(190, 18, 60, 0.2), 0 4px 10px -2px rgba(225, 29, 72, 0.08), inset 0 2px 5px rgba(255, 255, 255, 0.98), inset 0 -6px 12px rgba(244, 63, 94, 0.2)',
      }}
    >
      {/* Outer delicate white-rose rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border border-white/95"
      />
      {/* Top-left glossy glass bubble reflection crescent */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[7px] left-[12px] w-9 h-4 rounded-full -rotate-[24deg] bg-gradient-to-b from-white/95 to-white/0 blur-[0.4px]"
      />
      {/* Bottom-right soft internal rose rim bounce */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[6px] right-[14px] w-8 h-3 rounded-full -rotate-[22deg] bg-gradient-to-t from-white/75 to-transparent"
      />

      {/* Inner 3D Crimson Vector Emblem */}
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="relative z-10 w-10 h-10 sm:w-11 sm:h-11 drop-shadow-[0_3px_5px_rgba(159,18,57,0.28)]"
      >
        <defs>
          <linearGradient id={`orb-icon-${uid}`} x1="25%" y1="5%" x2="78%" y2="95%">
            <stop offset="0%" stopColor="#FF3B61" />
            <stop offset="48%" stopColor="#D90429" />
            <stop offset="100%" stopColor="#880823" />
          </linearGradient>
          <linearGradient id={`orb-icon-soft-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#FF6B88" />
            <stop offset="55%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9E0B2B" />
          </linearGradient>
        </defs>

        {kind === 'donors' && (
          <g>
            {/* Left & right flanking community members */}
            <circle cx="12.5" cy="18.5" r="4.2" fill={`url(#orb-icon-soft-${uid})`} />
            <path
              d="M5.5 32.5c0-3.9 3.1-6.7 7-6.7 1.4 0 2.7.4 3.8 1.1l-1.5 6.8H6.8c-.8 0-1.3-.5-1.3-1.2z"
              fill={`url(#orb-icon-soft-${uid})`}
            />
            <circle cx="35.5" cy="18.5" r="4.2" fill={`url(#orb-icon-soft-${uid})`} />
            <path
              d="M42.5 32.5c0-3.9-3.1-6.7-7-6.7-1.4 0-2.7.4-3.8 1.1l1.5 6.8h8c.8 0 1.3-.5 1.3-1.2z"
              fill={`url(#orb-icon-soft-${uid})`}
            />
            {/* Foreground verified donor center figure */}
            <circle
              cx="24"
              cy="15.5"
              r="5.4"
              fill={`url(#orb-icon-${uid})`}
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="0.6"
            />
            <path
              d="M14.2 33.8c0-5.1 4.2-8.7 9.8-8.7s9.8 3.6 9.8 8.7c0 .9-.7 1.6-1.6 1.6H15.8c-.9 0-1.6-.7-1.6-1.6z"
              fill={`url(#orb-icon-${uid})`}
              stroke="rgba(255,255,255,0.4)"
              strokeWidth="0.6"
            />
          </g>
        )}

        {kind === 'donations' && (
          <g>
            <path
              d="M24 7.5C24 7.5 12.5 21.2 12.5 29.2C12.5 35.6 17.65 40.5 24 40.5C30.35 40.5 35.5 35.6 35.5 29.2C35.5 21.2 24 7.5 24 7.5Z"
              fill={`url(#orb-icon-${uid})`}
            />
            {/* Glossy vertical left highlight crescent */}
            <path
              d="M18.2 25.2C17.2 27.6 17.2 31.1 19 33.8"
              stroke="rgba(255,255,255,0.72)"
              strokeWidth="2.1"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}

        {kind === 'units' && (
          <g>
            {/* Rounded crimson clipboard / verified unit card */}
            <rect
              x="12"
              y="11"
              width="24"
              height="28"
              rx="4.8"
              fill={`url(#orb-icon-${uid})`}
            />
            {/* Top clipboard clasp */}
            <rect
              x="18"
              y="7.5"
              width="12"
              height="5.5"
              rx="2.4"
              fill={`url(#orb-icon-soft-${uid})`}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="0.9"
            />
            {/* Crisp white verification checkmark */}
            <path
              d="M18.2 25.8L22.2 29.8L30.2 21.2"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        )}

        {kind === 'requests' && (
          <g>
            {/* Thick glossy rounded medical plus cross */}
            <path
              d="M20.2 10.5C20.2 9.4 21.1 8.5 22.2 8.5H25.8C26.9 8.5 27.8 9.4 27.8 10.5V20.2H37.5C38.6 20.2 39.5 21.1 39.5 22.2V25.8C39.5 26.9 38.6 27.8 37.5 27.8H27.8V37.5C27.8 38.6 26.9 39.5 25.8 39.5H22.2C21.1 39.5 20.2 38.6 20.2 37.5V27.8H10.5C9.4 27.8 8.5 26.9 8.5 25.8V22.2C8.5 21.1 9.4 20.2 10.5 20.2H20.2V10.5Z"
              fill={`url(#orb-icon-${uid})`}
            />
            <path
              d="M22.2 11.2V18.5"
              stroke="rgba(255,255,255,0.38)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
};

interface StatCounterItemProps {
  label: string;
  value: number;
  kind: OrbKind;
  index: number;
  showRightDividerDesktop: boolean;
  showRightDividerMobile: boolean;
  inView: boolean;
  dataReady: boolean;
}

const StatCounterItem: React.FC<StatCounterItemProps> = ({
  label,
  value,
  kind,
  index,
  showRightDividerDesktop,
  showRightDividerMobile,
  inView,
  dataReady,
}) => {
  const staggerMs = index * 140;
  const animatedValue = useStaggeredCountUp(value, inView && dataReady, staggerMs);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{
        duration: 0.55,
        delay: index * 0.12,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative flex flex-col items-center justify-start text-center px-2 sm:px-5"
    >
      {showRightDividerDesktop && (
        <span
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[1px] h-36 bg-gradient-to-b from-transparent via-[#E11D48]/18 dark:via-rose-300/20 to-transparent"
        />
      )}
      {showRightDividerMobile && (
        <span
          aria-hidden="true"
          className="lg:hidden pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[1px] h-28 bg-gradient-to-b from-transparent via-[#E11D48]/15 dark:via-rose-300/20 to-transparent"
        />
      )}

      <CrystalGlassOrb kind={kind} />

      <span className="mt-4 sm:mt-5 font-display font-extrabold text-[44px] sm:text-[54px] lg:text-[60px] leading-none tracking-[-0.03em] tabular-nums bg-[linear-gradient(135deg,#1D0712_0%,#7C0A24_48%,#E11D48_100%)] dark:bg-[linear-gradient(135deg,#FFFFFF_0%,#FDA4AF_52%,#FB7185_100%)] bg-clip-text text-transparent min-h-[1em]">
        {dataReady ? animatedValue.toLocaleString() : '0'}
      </span>

      <span className="mt-2 sm:mt-2.5 font-display text-[14px] sm:text-[17px] font-bold tracking-[-0.01em] text-[#1E1017] dark:text-rose-50">
        {label}
      </span>

      <span
        aria-hidden="true"
        className="mt-2.5 sm:mt-3 w-9 sm:w-10 h-[3.5px] rounded-full bg-gradient-to-r from-[#D90429] via-[#E11D48] to-[#FB7185] shadow-[0_2px_8px_rgba(225,29,72,0.38)]"
      />
    </motion.div>
  );
};

export const LiveStatsSection: React.FC<LiveStatsSectionProps> = ({
  statsSummary,
  isLoading = false,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const ecgId = useId().replace(/:/g, '');

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dataReady = Boolean(statsSummary) || !isLoading;

  const counters: Array<{ label: string; value: number; kind: OrbKind }> = [
    {
      label: 'Verified Donors',
      value: statsSummary?.verifiedDonors ?? statsSummary?.totalDonors ?? 0,
      kind: 'donors',
    },
    {
      label: 'Total Donation',
      value: statsSummary?.totalDonations ?? statsSummary?.totalVerifiedDonations ?? 0,
      kind: 'donations',
    },
    {
      label: 'Total Units Donated',
      value: statsSummary?.totalUnitsDonated ?? statsSummary?.totalVerifiedDonations ?? 0,
      kind: 'units',
    },
    {
      label: 'Active Requests',
      value: statsSummary?.openRequests ?? 0,
      kind: 'requests',
    },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Sondhani Impact Statistics"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#FADCE7_0%,#FFF4F8_38%,#FFF9FB_55%,#FBE3EC_100%)] dark:bg-[linear-gradient(135deg,#1A0810_0%,#250B16_50%,#14060D_100%)] border-y border-[#F7C6D5]/70 dark:border-white/10"
    >
      {/* Radiant pearlescent spotlight behind center headline & stats */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark:hidden"
        style={{
          background:
            'radial-gradient(64% 58% at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(255,244,248,0.65) 56%, rgba(251,211,226,0.22) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden dark:block"
        style={{
          background:
            'radial-gradient(64% 58% at 50% 48%, rgba(225,29,72,0.18) 0%, rgba(136,19,55,0.08) 55%, transparent 100%)',
        }}
      />

      {/* Ambient luminous rose clouds at outer corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-20 w-96 h-96 rounded-full blur-3xl opacity-70 dark:opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(251,182,206,0.55) 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-16 w-[440px] h-96 rounded-full blur-3xl opacity-70 dark:opacity-25"
        style={{ background: 'radial-gradient(circle, rgba(251,182,206,0.55) 0%, transparent 70%)' }}
      />

      {/* Floating 3D Red Blood Cells matching the reference frame depth-of-field */}
      <RedBloodCell
        className="w-24 h-24 sm:w-32 sm:h-32 -left-10 top-[10%] blood-cell-float"
        rotate={-24}
        scaleY={0.78}
        blur="blur-[3.5px]"
        opacity={0.78}
      />
      <RedBloodCell
        className="hidden sm:block w-10 h-10 sm:w-12 sm:h-12 left-[8%] top-[24%] blood-cell-float"
        rotate={22}
        scaleY={0.82}
        blur="blur-[0.5px]"
        opacity={0.94}
      />
      <RedBloodCell
        className="hidden md:block w-11 h-11 left-[5%] top-[68%]"
        rotate={-15}
        scaleY={0.76}
        blur="blur-[3.5px]"
        opacity={0.55}
      />
      <RedBloodCell
        className="w-20 h-20 sm:w-28 sm:h-28 -left-4 bottom-[8%] sm:bottom-[10%]"
        rotate={26}
        scaleY={0.74}
        blur="blur-[3.5px]"
        opacity={0.82}
      />
      <RedBloodCell
        className="hidden sm:block w-12 h-12 left-[19%] bottom-[12%]"
        rotate={-18}
        scaleY={0.84}
        blur="blur-[3px]"
        opacity={0.62}
      />
      <RedBloodCell
        className="hidden sm:block w-16 h-16 left-[71%] -top-6"
        rotate={12}
        scaleY={0.76}
        blur="blur-[3.5px]"
        opacity={0.82}
      />
      <RedBloodCell
        className="w-28 h-28 sm:w-36 sm:h-36 -right-10 sm:-right-8 top-[4%] blood-cell-float"
        rotate={-28}
        scaleY={0.8}
        blur="blur-[0.6px]"
        opacity={0.95}
      />
      <RedBloodCell
        className="hidden sm:block w-14 h-14 right-[5%] top-[23%] blood-cell-float"
        rotate={38}
        scaleY={0.75}
        blur="blur-[1px]"
        opacity={0.88}
      />
      <RedBloodCell
        className="hidden md:block w-12 h-12 right-[3.5%] top-[38%]"
        rotate={-32}
        scaleY={0.72}
        blur="blur-[0.5px]"
        opacity={0.9}
      />
      <RedBloodCell
        className="w-16 h-16 sm:w-24 sm:h-24 -right-6 bottom-[18%]"
        rotate={28}
        scaleY={0.78}
        blur="blur-[2.8px]"
        opacity={0.86}
      />

      {/* Main Centered Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28">
        {/* Top "Our Impact" Pill + Horizontal Hairlines */}
        <div className="flex items-center justify-center">
          <span
            aria-hidden="true"
            className="hidden sm:block w-24 md:w-44 h-[1px] bg-gradient-to-l from-[#E11D48]/38 via-[#E11D48]/14 to-transparent dark:from-rose-400/40"
          />
          <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-white/85 dark:bg-[#2A0E19]/85 backdrop-blur-md border border-white dark:border-rose-300/20 shadow-[0_8px_22px_-6px_rgba(190,18,60,0.16),0_2px_6px_rgba(190,18,60,0.08),inset_0_1.5px_1px_rgba(255,255,255,1)]">
            <GlossyHeartIcon className="w-4 h-4 shrink-0" />
            <span className="font-display text-[13px] sm:text-sm font-semibold tracking-[-0.01em] text-[#2A0A16] dark:text-rose-50">
              Our Impact
            </span>
          </div>
          <span
            aria-hidden="true"
            className="hidden sm:block w-24 md:w-44 h-[1px] bg-gradient-to-r from-[#E11D48]/38 via-[#E11D48]/14 to-transparent dark:from-rose-400/40"
          />
        </div>

        {/* Heading & Subheadline */}
        <div className="mt-5 text-center space-y-2">
          <h2 className="font-display font-extrabold text-[26px] sm:text-[36px] lg:text-[42px] leading-[1.15] tracking-[-0.025em] text-[#17070F] dark:text-white">
            Together for a{' '}
            <span className="text-[#C8102E] dark:text-[#FB7185]">Healthier</span>{' '}
            Tomorrow
          </h2>
          <p className="text-[13px] sm:text-[15.5px] font-medium text-[#462E3A] dark:text-rose-100/80 max-w-xl mx-auto">
            Your support helps save lives and build a healthier community.
          </p>
        </div>

        {/* 4 Real-Time Counting Columns */}
        <div className="mt-10 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 items-start gap-y-9 gap-x-2 lg:gap-x-0 max-w-5xl mx-auto">
          {counters.map((counter, idx) => (
            <StatCounterItem
              key={counter.label}
              label={counter.label}
              value={counter.value}
              kind={counter.kind}
              index={idx}
              showRightDividerDesktop={idx < 3}
              showRightDividerMobile={idx === 0 || idx === 2}
              inView={inView}
              dataReady={dataReady}
            />
          ))}
        </div>

        {/* Bottom "Because every drop counts" Frosted Capsule with Dual ECG Lines */}
        <div className="mt-10 sm:mt-12 flex justify-center">
          <div className="inline-flex items-center gap-2 sm:gap-4 px-3.5 sm:px-6 py-2 rounded-full bg-white/55 dark:bg-[#2A0E19]/75 backdrop-blur-md border border-white/90 dark:border-rose-300/20 shadow-[0_12px_30px_-8px_rgba(190,18,60,0.16),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)]">
            {/* Left ECG Waveform */}
            <svg
              viewBox="0 0 68 32"
              aria-hidden="true"
              className="w-10 sm:w-16 h-6 sm:h-7 shrink-0 drop-shadow-[0_0_4px_rgba(244,63,94,0.35)]"
            >
              <defs>
                <linearGradient id={`ecg-l-${ecgId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity="0" />
                  <stop offset="30%" stopColor="#F43F5E" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity="1" />
                </linearGradient>
              </defs>
              <path
                d="M0 16 H14 L18 13 L21 18 L25 4 L29 28 L33 11.5 L36 16 H68"
                fill="none"
                stroke={`url(#ecg-l-${ecgId})`}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Inner Luminous Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-1.5 rounded-full bg-white/85 dark:bg-rose-950/65 shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_3px_10px_rgba(225,29,72,0.08)]">
              <GlossyHeartIcon className="w-4 h-4 shrink-0 emergency-heart-bounce" />
              <span className="font-display text-xs sm:text-[14px] font-semibold tracking-[-0.01em] text-[#C8102E] dark:text-rose-200 whitespace-nowrap">
                Because every drop counts
              </span>
            </div>

            {/* Right ECG Waveform */}
            <svg
              viewBox="0 0 68 32"
              aria-hidden="true"
              className="w-10 sm:w-16 h-6 sm:h-7 shrink-0 drop-shadow-[0_0_4px_rgba(244,63,94,0.35)]"
            >
              <defs>
                <linearGradient id={`ecg-r-${ecgId}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E11D48" stopOpacity="1" />
                  <stop offset="70%" stopColor="#F43F5E" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 16 H32 L35 11.5 L39 28 L43 4 L47 18 L50 13 L54 16 H68"
                fill="none"
                stroke={`url(#ecg-r-${ecgId})`}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Sweeping Silk & Glossy Glass Crimson Ribbon Waves */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-[76px] sm:h-[108px] lg:h-[124px]"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id={`wave-left-${ecgId}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#880823" />
              <stop offset="55%" stopColor="#C8102E" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id={`wave-right-${ecgId}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.55" />
              <stop offset="48%" stopColor="#C8102E" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#7A061C" />
            </linearGradient>
            <linearGradient id={`wave-glass-${ecgId}`} x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#FB7185" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#FDA4AF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.28" />
            </linearGradient>
          </defs>

          {/* Back translucent rose ribbon sweeping across */}
          <path
            d="M0 32 C260 40, 520 132, 860 112 C1130 96, 1300 42, 1440 14 L1440 160 L0 160 Z"
            fill={`url(#wave-glass-${ecgId})`}
          />
          <path
            d="M0 32 C260 40, 520 132, 860 112 C1130 96, 1300 42, 1440 14"
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.2"
          />

          {/* Left deep crimson silk curve */}
          <path
            d="M0 52 C210 68, 405 142, 665 160 L0 160 Z"
            fill={`url(#wave-left-${ecgId})`}
          />
          <path
            d="M0 52 C210 68, 405 142, 665 160"
            fill="none"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.8"
          />

          {/* Right deep crimson silk curve rising into right corner */}
          <path
            d="M520 160 C860 156, 1170 98, 1440 36 L1440 160 Z"
            fill={`url(#wave-right-${ecgId})`}
          />
          <path
            d="M520 160 C860 156, 1170 98, 1440 36"
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="2"
          />
        </svg>
      </div>
    </section>
  );
};
