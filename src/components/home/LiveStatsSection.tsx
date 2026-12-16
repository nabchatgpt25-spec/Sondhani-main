import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { StatsSummary } from '../../types';

interface LiveStatsSectionProps {
  statsSummary?: StatsSummary;
  isLoading?: boolean;
}

type OrbKind = 'donors' | 'donations' | 'units' | 'requests';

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
    const delayTimer = window.setTimeout(() => {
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
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, shouldStart, delayMs, durationMs, prefersReduced]);

  return display;
}

const FloatingRedBloodCell: React.FC<{
  className: string;
  size: number;
  rotate?: number;
  delay?: string;
  opacity?: number;
  uid: string;
}> = ({ className, size, rotate = 0, delay = '0s', opacity = 0.85, uid }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={Math.round(size * 0.72)}
    viewBox="0 0 80 58"
    className={`blood-cell-float pointer-events-none select-none ${className}`}
    style={{ animationDelay: delay, opacity }}
  >
    <defs>
      <radialGradient id={`rbc-outer-${uid}`} cx="32%" cy="28%" r="72%">
        <stop offset="0%" stopColor="#FF8FA3" />
        <stop offset="42%" stopColor="#E11D48" />
        <stop offset="85%" stopColor="#9F1239" />
        <stop offset="100%" stopColor="#6D0824" />
      </radialGradient>
      <radialGradient id={`rbc-dimple-${uid}`} cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#6B051F" stopOpacity="0.88" />
        <stop offset="68%" stopColor="#BE123C" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#FB7185" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g transform={`rotate(${rotate} 40 29)`}>
      <ellipse cx="40" cy="29" rx="34" ry="22" fill={`url(#rbc-outer-${uid})`} />
      <ellipse cx="40" cy="30" rx="19" ry="11" fill={`url(#rbc-dimple-${uid})`} />
      <ellipse
        cx="27"
        cy="17"
        rx="10"
        ry="4.5"
        transform="rotate(-14 27 17)"
        fill="#FFFFFF"
        fillOpacity="0.42"
      />
    </g>
  </svg>
);

const GlossyStatOrb: React.FC<{ kind: OrbKind; uid: string }> = ({ kind, uid }) => {
  const palette: Record<OrbKind, { from: string; mid: string; to: string; shadow: string }> = {
    donors: {
      from: '#FF8A9E',
      mid: '#E11D48',
      to: '#881337',
      shadow: 'rgba(225, 29, 72, 0.42)',
    },
    donations: {
      from: '#FB7185',
      mid: '#DC2626',
      to: '#7F1D1D',
      shadow: 'rgba(220, 38, 38, 0.42)',
    },
    units: {
      from: '#F472B6',
      mid: '#BE185D',
      to: '#701A45',
      shadow: 'rgba(190, 24, 93, 0.40)',
    },
    requests: {
      from: '#FDA4AF',
      mid: '#C81E37',
      to: '#6B0F23',
      shadow: 'rgba(200, 30, 55, 0.42)',
    },
  };
  const c = palette[kind];

  return (
    <div
      className="relative w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105"
      style={{
        background: `radial-gradient(circle at 32% 24%, ${c.from} 0%, ${c.mid} 48%, ${c.to} 100%)`,
        boxShadow: `0 10px 20px -6px ${c.shadow}, inset 0 2px 4px rgba(255,255,255,0.62), inset 0 -3px 6px rgba(68,4,20,0.48)`,
      }}
    >
      {/* Top specular jelly highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 left-2.5 w-5 h-2.5 rounded-full bg-white/45 blur-[1px] -rotate-12"
      />
      <svg
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="relative w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(70,5,18,0.4)]"
        fill="none"
      >
        <defs>
          <linearGradient id={`orb-icon-${uid}-${kind}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFE4E8" />
          </linearGradient>
        </defs>
        {kind === 'donors' && (
          <>
            <circle cx="13" cy="11.5" r="4" fill={`url(#orb-icon-${uid}-${kind})`} />
            <path
              d="M6.5 23.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"
              stroke={`url(#orb-icon-${uid}-${kind})`}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M22.5 9.5c0 0-3.2 4-3.2 6.2a3.2 3.2 0 1 0 6.4 0c0-2.2-3.2-6.2-3.2-6.2Z"
              fill="#FFF1F2"
            />
          </>
        )}
        {kind === 'donations' && (
          <path
            d="M16 25.5s-8.5-5.2-8.5-11.2A4.8 4.8 0 0 1 16 11a4.8 4.8 0 0 1 8.5 3.3c0 6-8.5 11.2-8.5 11.2Z"
            fill={`url(#orb-icon-${uid}-${kind})`}
          />
        )}
        {kind === 'units' && (
          <>
            <path
              d="M16 5.5c0 0-7.5 8.8-7.5 13.8a7.5 7.5 0 1 0 15 0c0-5-7.5-13.8-7.5-13.8Z"
              fill={`url(#orb-icon-${uid}-${kind})`}
            />
            <path
              d="M16 14.5v5.5M13.25 17.25h5.5"
              stroke="#B91C2E"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </>
        )}
        {kind === 'requests' && (
          <path
            d="M5.5 16.5h4.8l2.5-6.5 3.6 12 2.8-7.2 2 1.7h5.3"
            stroke={`url(#orb-icon-${uid}-${kind})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
};

const ImpactStatCard: React.FC<{
  label: string;
  value: number;
  kind: OrbKind;
  index: number;
  inView: boolean;
  dataReady: boolean;
  uid: string;
}> = ({ label, value, kind, index, inView, dataReady, uid }) => {
  const animated = useStaggeredCountUp(value, inView && dataReady, index * 110);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.42, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="group relative rounded-2xl p-4 sm:p-5 bg-white/85 dark:bg-[#1B0D14]/82 backdrop-blur-xl border border-white/95 dark:border-rose-200/15 shadow-[0_12px_28px_-12px_rgba(190,24,78,0.18),0_4px_10px_-4px_rgba(190,24,78,0.08),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)] dark:shadow-[0_14px_32px_-12px_rgba(0,0,0,0.65)] hover:-translate-y-1 transition-transform duration-300 flex flex-col items-center text-center gap-2.5"
    >
      <GlossyStatOrb kind={kind} uid={uid} />

      <div className="space-y-0.5">
        {!dataReady ? (
          <div className="h-8 w-16 mx-auto rounded-lg sdn-skeleton" />
        ) : (
          <p className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#881337] dark:text-[#FFE4EC] tabular-nums">
            {animated.toLocaleString()}
            {kind !== 'requests' && animated > 0 ? '+' : ''}
          </p>
        )}
        <p className="text-xs font-bold tracking-tight text-[#5F2536] dark:text-[#F4C4D2]">
          {label}
        </p>
      </div>
    </motion.div>
  );
};

export const LiveStatsSection: React.FC<LiveStatsSectionProps> = ({
  statsSummary,
  isLoading = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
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
      label: 'Total Donations',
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
      {/* Ambient Swooping Silk Ribbons */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-55 dark:opacity-20"
      >
        <defs>
          <linearGradient id={`silk-a-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#FFF1F2" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.28" />
          </linearGradient>
        </defs>
        <path
          d="M-60 280 C 260 110, 560 360, 920 175 C 1180 42, 1340 165, 1500 95 L 1500 380 L -60 380 Z"
          fill={`url(#silk-a-${uid})`}
        />
        <path
          d="M-40 120 C 310 250, 740 20, 1140 210 C 1280 275, 1400 220, 1500 185"
          fill="none"
          stroke="#FB7185"
          strokeOpacity="0.28"
          strokeWidth="2.5"
        />
      </svg>

      {/* Floating 3D Red Blood Cells */}
      <FloatingRedBloodCell
        uid={`${uid}-1`}
        size={56}
        rotate={-18}
        delay="0s"
        opacity={0.78}
        className="absolute top-6 left-[4%] hidden sm:block"
      />
      <FloatingRedBloodCell
        uid={`${uid}-2`}
        size={38}
        rotate={22}
        delay="1.1s"
        opacity={0.62}
        className="absolute bottom-8 left-[11%] hidden lg:block"
      />
      <FloatingRedBloodCell
        uid={`${uid}-3`}
        size={50}
        rotate={15}
        delay="0.6s"
        opacity={0.74}
        className="absolute top-8 right-[5%] hidden sm:block"
      />
      <FloatingRedBloodCell
        uid={`${uid}-4`}
        size={36}
        rotate={-24}
        delay="1.7s"
        opacity={0.6}
        className="absolute bottom-7 right-[12%] hidden lg:block"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-9 space-y-5">
        {/* Centered Header */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/85 dark:bg-[#2A101B]/85 border border-rose-200/80 dark:border-rose-300/20 shadow-[0_6px_18px_-6px_rgba(225,29,72,0.22)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] animate-breathing-dot" />
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9F1239] dark:text-[#FDA4AF]">
              Our Impact
            </span>
          </div>

          <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#5E0D24] dark:text-[#FFF0F4]">
            Live SZMC Voluntary Blood Impact
          </h2>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[linear-gradient(90deg,rgba(255,255,255,0.88),rgba(255,236,242,0.92),rgba(255,255,255,0.88))] dark:bg-white/[0.08] border border-rose-200/85 dark:border-rose-300/20 shadow-xs">
            <svg viewBox="0 0 38 14" aria-hidden="true" className="w-7 h-3 text-[#E11D48]">
              <path
                d="M1 7 H10 L13.5 2 L17.5 12 L21 5 L23.5 7 H37"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[11.5px] font-semibold text-[#881337] dark:text-[#FBCFE8]">
              Because every drop counts
            </span>
            <svg viewBox="0 0 38 14" aria-hidden="true" className="w-7 h-3 text-[#E11D48]">
              <path
                d="M1 7 H10 L13.5 2 L17.5 12 L21 5 L23.5 7 H37"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* 4 Tight Glossy Stat Cards in a Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {counters.map((item, idx) => (
            <ImpactStatCard
              key={item.kind}
              label={item.label}
              value={item.value}
              kind={item.kind}
              index={idx}
              inView={inView}
              dataReady={dataReady}
              uid={uid}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
