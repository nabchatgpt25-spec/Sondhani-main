import React, { useEffect, useRef, useState } from 'react';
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

    // Run the count-up animation only once per page visit.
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
        // Smooth quintic ease-out: fast lift, gradual deceleration into the final number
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

interface StatCounterItemProps {
  label: string;
  value: number;
  index: number;
  inView: boolean;
  dataReady: boolean;
}

const StatCounterItem: React.FC<StatCounterItemProps> = ({
  label,
  value,
  index,
  inView,
  dataReady,
}) => {
  const staggerMs = index * 150;
  const animatedValue = useStaggeredCountUp(value, inView && dataReady, staggerMs);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
      transition={{
        duration: 0.55,
        delay: index * 0.15,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="relative flex flex-col items-center justify-center text-center px-1.5 sm:px-4"
    >
      {/* Subtle crimson ambient glow directly behind the number */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[62%] w-20 h-12 sm:w-32 sm:h-16 rounded-full blur-2xl opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(185, 47, 69, 0.36) 0%, rgba(118, 29, 50, 0.14) 55%, transparent 78%)',
        }}
      />

      <span className="relative font-display text-[28px] sm:text-5xl lg:text-[54px] font-bold tracking-tight text-white tabular-nums leading-none min-h-[1em]">
        {dataReady ? animatedValue.toLocaleString() : '0'}
      </span>

      <span className="relative mt-2 sm:mt-2.5 text-[10px] sm:text-xs font-medium uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#D4D8D5]/80">
        {label}
      </span>
    </motion.div>
  );
};

export const LiveStatsSection: React.FC<LiveStatsSectionProps> = ({
  statsSummary,
  isLoading = false,
}) => {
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
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dataReady = Boolean(statsSummary) || !isLoading;

  const counters = [
    { label: 'Donors', value: statsSummary?.totalDonors ?? 0 },
    { label: 'Donations', value: statsSummary?.totalVerifiedDonations ?? 0 },
    { label: 'Matched', value: statsSummary?.fulfilledRequests ?? 0 },
    { label: 'Active', value: statsSummary?.availableDonors ?? 0 },
  ];

  return (
    <section
      ref={sectionRef}
      aria-label="Sondhani Impact Statistics"
      className="relative overflow-hidden bg-[#0B0E11] text-white border-y border-white/10"
    >
      {/* Wide subtle crimson ambient horizon glow across the dark strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(65% 120% at 50% 50%, rgba(185, 47, 69, 0.16) 0%, rgba(118, 29, 50, 0.06) 45%, transparent 75%)',
        }}
      />

      {/* Subtle crimson top hairline accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-55"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(185, 47, 69, 0.7) 50%, transparent 100%)',
        }}
      />

      <div className="relative max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-4 items-center gap-1 sm:gap-6 lg:gap-10">
          {counters.map((counter, idx) => (
            <StatCounterItem
              key={counter.label}
              label={counter.label}
              value={counter.value}
              index={idx}
              inView={inView}
              dataReady={dataReady}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
