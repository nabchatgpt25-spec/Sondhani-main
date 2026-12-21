import React, { useEffect, useRef, useState } from 'react';
import { StatsSummary } from '../../types';
import stageBg from '../../assets/images/impact_counter_stage_bg.png';
import rbcLeftLarge from '../../assets/images/rbc_left_large_v2.png';
import rbcLeftSmall from '../../assets/images/rbc_left_small.png';
import rbcBottomLeft from '../../assets/images/rbc_bottom_left.png';
import rbcTopRight from '../../assets/images/rbc_top_right.png';
import rbcRightTilted from '../../assets/images/rbc_right_tilted.png';
import rbcRightLarge from '../../assets/images/rbc_right_large.png';
import rbcBottomRight from '../../assets/images/rbc_bottom_right.png';

interface LiveStatsSectionProps {
  statsSummary?: StatsSummary;
  isLoading?: boolean;
}

function useStaggeredCountUp(
  target: number,
  shouldStart: boolean,
  delayMs: number,
  durationMs = 1100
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
      hasCompletedRef.current = true;
      return;
    }

    let rafId = 0;
    const delayTimer = window.setTimeout(() => {
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 4);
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

const EXACT_SLOTS: ReadonlyArray<{
  key: 'donors' | 'donations' | 'units' | 'requests';
  label: string;
  leftPct: number;
  widthPct: number;
  topPct: number;
}> = [
  { key: 'donors', label: 'Verified Donors', leftPct: 20.873, widthPct: 16.0, topPct: 58.3 },
  { key: 'donations', label: 'Total Donations', leftPct: 40.072, widthPct: 16.0, topPct: 58.3 },
  { key: 'units', label: 'Total Units Donated', leftPct: 59.51, widthPct: 16.0, topPct: 58.3 },
  { key: 'requests', label: 'Active Requests', leftPct: 79.336, widthPct: 16.0, topPct: 58.3 },
];

const RBC_SPRITES: ReadonlyArray<{
  id: string;
  src: string;
  left: string;
  top: string;
  width: string;
  height: string;
  animClass: string;
  duration: string;
  delay: string;
  shadow: string;
  sparkle?: { x: string; y: string; size: string; delay: string };
}> = [
  {
    id: 'left-large',
    src: rbcLeftLarge,
    left: '0%',
    top: '15.83%',
    width: '7.72%',
    height: '17.85%',
    animClass: 'rbc-hero-float-a',
    duration: '5.2s',
    delay: '0s',
    shadow: 'drop-shadow(0 10px 14px rgba(140, 8, 34, 0.24))',
    sparkle: { x: '6.2%', y: '17.2%', size: '1.65cqw', delay: '0.2s' },
  },
  {
    id: 'left-small',
    src: rbcLeftSmall,
    left: '6.16%',
    top: '28.91%',
    width: '4.43%',
    height: '7.55%',
    animClass: 'rbc-tilt-sway',
    duration: '4.2s',
    delay: '0.6s',
    shadow: 'drop-shadow(0 8px 10px rgba(140, 8, 34, 0.2))',
    sparkle: { x: '9.4%', y: '28.4%', size: '1.1cqw', delay: '1.8s' },
  },
  {
    id: 'bottom-left',
    src: rbcBottomLeft,
    left: '0.36%',
    top: '63.97%',
    width: '4.49%',
    height: '7.55%',
    animClass: 'rbc-tilt-sway',
    duration: '5.6s',
    delay: '1.1s',
    shadow: 'drop-shadow(0 6px 8px rgba(140, 8, 34, 0.14))',
  },
  {
    id: 'top-right',
    src: rbcTopRight,
    left: '71.77%',
    top: '1.7%',
    width: '7.6%',
    height: '10.95%',
    animClass: 'rbc-hero-float-b',
    duration: '5.9s',
    delay: '0.5s',
    shadow: 'drop-shadow(0 8px 12px rgba(140, 8, 34, 0.15))',
  },
  {
    id: 'right-tilted',
    src: rbcRightTilted,
    left: '86%',
    top: '15.41%',
    width: '6.46%',
    height: '9.99%',
    animClass: 'rbc-tilt-sway',
    duration: '4.5s',
    delay: '0.9s',
    shadow: 'drop-shadow(0 8px 12px rgba(140, 8, 34, 0.2))',
    sparkle: { x: '87.4%', y: '16.8%', size: '1.2cqw', delay: '2.4s' },
  },
  {
    id: 'right-large',
    src: rbcRightLarge,
    left: '92.94%',
    top: '29.54%',
    width: '7.06%',
    height: '17.96%',
    animClass: 'rbc-hero-float-b',
    duration: '5.4s',
    delay: '0.3s',
    shadow: 'drop-shadow(0 10px 14px rgba(140, 8, 34, 0.24))',
    sparkle: { x: '94.3%', y: '32.0%', size: '1.6cqw', delay: '1.1s' },
  },
  {
    id: 'bottom-right',
    src: rbcBottomRight,
    left: '95.57%',
    top: '68.23%',
    width: '4.43%',
    height: '11.58%',
    animClass: 'rbc-hero-float-a',
    duration: '6.1s',
    delay: '1.5s',
    shadow: 'drop-shadow(0 6px 8px rgba(140, 8, 34, 0.14))',
  },
];

const CUTE_MICRO_ORBS: ReadonlyArray<{
  id: string;
  left: string;
  top: string;
  size: string;
  duration: string;
  delay: string;
  variant: 'ruby' | 'pearl';
}> = [
  { id: 'tl-ruby', left: '11.8%', top: '13.5%', size: '1.0cqw', duration: '5.0s', delay: '0s', variant: 'ruby' },
  { id: 'ml-pearl', left: '5.8%', top: '44.5%', size: '0.78cqw', duration: '5.8s', delay: '1.0s', variant: 'pearl' },
  { id: 'bl-pearl', left: '8.6%', top: '76.5%', size: '0.88cqw', duration: '5.6s', delay: '2.0s', variant: 'pearl' },
  { id: 'tr-ruby', left: '82.6%', top: '11.8%', size: '0.9cqw', duration: '5.2s', delay: '0.7s', variant: 'ruby' },
  { id: 'mr-ruby', left: '92.4%', top: '54.2%', size: '0.8cqw', duration: '6.0s', delay: '1.6s', variant: 'ruby' },
  { id: 'br-pearl', left: '91.6%', top: '66.4%', size: '0.72cqw', duration: '4.9s', delay: '2.6s', variant: 'pearl' },
];

const CuteSparkleIcon: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
    <path
      d="M12 1.5C12.5 7.4 16.6 11.5 22.5 12C16.6 12.5 12.5 16.6 12 22.5C11.5 16.6 7.4 12.5 1.5 12C7.4 11.5 11.5 7.4 12 1.5Z"
      fill="#FFFFFF"
    />
  </svg>
);

const LiveSlotValue: React.FC<{
  label: string;
  value: number;
  leftPct: number;
  widthPct: number;
  topPct: number;
  index: number;
  inView: boolean;
  dataReady: boolean;
}> = ({ label, value, leftPct, widthPct, topPct, index, inView, dataReady }) => {
  const animated = useStaggeredCountUp(value, inView && dataReady, index * 95);

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-20"
      style={{
        left: `${leftPct}%`,
        top: `${topPct}%`,
        width: `${widthPct}%`,
      }}
      aria-label={`${label}: ${value.toLocaleString()}`}
    >
      {!dataReady ? (
        <span className="inline-block h-[3.2cqw] w-[7cqw] rounded-md bg-[#EED6DD]/70 animate-pulse" />
      ) : (
        <span
          className="font-jakarta font-extrabold leading-none tracking-[-0.03em] tabular-nums whitespace-nowrap select-none text-[3.45cqw] bg-[linear-gradient(180deg,#6E061B_0%,#4A0312_100%)] bg-clip-text text-transparent"
          title={`${label}: ${value.toLocaleString()}`}
        >
          {animated.toLocaleString()}
        </span>
      )}
    </div>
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
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dataReady = Boolean(statsSummary) || !isLoading;

  const valuesByKey: Record<'donors' | 'donations' | 'units' | 'requests', number> = {
    donors: statsSummary?.verifiedDonors ?? statsSummary?.totalDonors ?? 0,
    donations: statsSummary?.totalDonations ?? statsSummary?.totalVerifiedDonations ?? 0,
    units: statsSummary?.totalUnitsDonated ?? statsSummary?.totalVerifiedDonations ?? 0,
    requests: statsSummary?.openRequests ?? 0,
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Sondhani Impact Statistics"
      className="group relative w-full overflow-hidden scroll-mt-20 bg-[linear-gradient(180deg,#fddce3_0%,#fce9ee_52%,#fce6ec_85%,#7c031b_88%,#650117_100%)]"
    >
      {/* Seamless full-bleed crimson edge curve continuation on wide desktops */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-x-0 bottom-0 h-[15%] bg-[linear-gradient(180deg,transparent_0%,#f7bcc8_16%,#8c0420_34%,#650117_100%)]"
      />

      {/* Compact, desktop-friendly stage keeping exact uncropped 1672:941 pixel ratio */}
      <div className="relative w-full max-w-[920px] xl:max-w-[980px] mx-auto aspect-[1672/941] [container-type:inline-size]">
        <img
          src={stageBg}
          alt="Together for a Healthier Tomorrow — Verified Donors, Total Donations, Total Units Donated, and Active Requests"
          className="block w-full h-full object-fill select-none pointer-events-none lg:[mask-image:linear-gradient(to_right,transparent_0%,black_3.5%,black_96.5%,transparent_100%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_3.5%,black_96.5%,transparent_100%)]"
          draggable={false}
        />

        {/* Real extracted RBC blood cells floating, tilting, swaying & softly glowing */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
          {RBC_SPRITES.map((cell) => (
            <React.Fragment key={cell.id}>
              <img
                src={cell.src}
                alt=""
                draggable={false}
                className={`${cell.animClass} absolute select-none transition-[filter] duration-500 group-hover:saturate-125 group-hover:brightness-105`}
                style={{
                  left: cell.left,
                  top: cell.top,
                  width: cell.width,
                  height: cell.height,
                  animationDuration: cell.duration,
                  animationDelay: cell.delay,
                  filter: cell.shadow,
                  transformOrigin: 'center center',
                }}
              />

              {cell.sparkle && (
                <div
                  className="rbc-sparkle-twinkle absolute drop-shadow-[0_0_6px_rgba(255,120,155,0.85)]"
                  style={{
                    left: cell.sparkle.x,
                    top: cell.sparkle.y,
                    width: cell.sparkle.size,
                    height: cell.sparkle.size,
                    animationDelay: cell.sparkle.delay,
                  }}
                >
                  <CuteSparkleIcon />
                </div>
              )}
            </React.Fragment>
          ))}

          {/* Cute floating ruby & pearl-rose micro-bubbles strictly along outer margins */}
          {CUTE_MICRO_ORBS.map((orb) => (
            <span
              key={orb.id}
              className="rbc-cute-bob absolute rounded-full"
              style={{
                left: orb.left,
                top: orb.top,
                width: orb.size,
                height: orb.size,
                animationDuration: orb.duration,
                animationDelay: orb.delay,
                background:
                  orb.variant === 'ruby'
                    ? 'radial-gradient(circle at 32% 28%, #FFBACB 0%, #F43F5E 42%, #9F1239 88%)'
                    : 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #FFD6E2 58%, #F8A3BA 100%)',
                boxShadow:
                  orb.variant === 'ruby'
                    ? '0 0 10px rgba(244,63,94,0.48), inset 0 1px 2px rgba(255,255,255,0.8)'
                    : '0 0 8px rgba(255,180,200,0.58), inset 0 1px 2px rgba(255,255,255,0.9)',
                opacity: orb.variant === 'ruby' ? 0.88 : 0.8,
              }}
            />
          ))}
        </div>

        {/* Exact pixel-locked live database numbers */}
        {EXACT_SLOTS.map((slot, idx) => (
          <LiveSlotValue
            key={slot.key}
            label={slot.label}
            value={valuesByKey[slot.key]}
            leftPct={slot.leftPct}
            widthPct={slot.widthPct}
            topPct={slot.topPct}
            index={idx}
            inView={inView}
            dataReady={dataReady}
          />
        ))}
      </div>
    </section>
  );
};
