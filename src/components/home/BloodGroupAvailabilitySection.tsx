import React, { useEffect, useId, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { BloodGroup, StatsSummary } from '../../types';

interface BloodGroupAvailabilitySectionProps {
  statsSummary?: StatsSummary;
  isLoading?: boolean;
  onSelectBloodGroup: (bloodGroup: BloodGroup) => void;
}

const ORDERED_BLOOD_GROUPS: BloodGroup[] = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

interface GlassPalette {
  surfaceGradient: string;
  baseShadow: string;
  hoverShadow: string;
  glowAccent: string;
}

const BLOOD_GLASS_PALETTES: Record<BloodGroup, GlassPalette> = {
  'O+': {
    // Vibrant Crimson Red
    surfaceGradient:
      'linear-gradient(135deg, rgba(255, 59, 48, 0.92) 0%, rgba(217, 30, 42, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(235, 38, 44, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(235, 38, 44, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'O-': {
    // Deep Rose Magenta
    surfaceGradient:
      'linear-gradient(135deg, rgba(240, 40, 110, 0.92) 0%, rgba(209, 18, 80, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(225, 29, 96, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(225, 29, 96, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'A+': {
    // Electric Royal Blue
    surfaceGradient:
      'linear-gradient(135deg, rgba(43, 127, 255, 0.92) 0%, rgba(21, 93, 252, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(32, 110, 254, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(32, 110, 254, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'A-': {
    // Deep Violet Purple
    surfaceGradient:
      'linear-gradient(135deg, rgba(139, 61, 255, 0.92) 0%, rgba(91, 26, 230, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(115, 44, 242, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(115, 44, 242, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'B+': {
    // Warm Amber Gold
    surfaceGradient:
      'linear-gradient(135deg, rgba(255, 192, 36, 0.94) 0%, rgba(245, 143, 0, 0.90) 100%)',
    baseShadow: '0 14px 32px -10px rgba(245, 158, 11, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(245, 158, 11, 0.62)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'B-': {
    // Bright Coral Orange
    surfaceGradient:
      'linear-gradient(135deg, rgba(255, 106, 43, 0.92) 0%, rgba(242, 61, 24, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(248, 84, 34, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(248, 84, 34, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'AB+': {
    // Emerald Mint Green
    surfaceGradient:
      'linear-gradient(135deg, rgba(42, 209, 119, 0.92) 0%, rgba(14, 166, 90, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(24, 185, 104, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(24, 185, 104, 0.62)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'AB-': {
    // Vivid Cyan Teal
    surfaceGradient:
      'linear-gradient(135deg, rgba(46, 214, 238, 0.92) 0%, rgba(6, 167, 206, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(20, 188, 222, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(20, 188, 222, 0.62)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
};

function useCardCountUp(target: number, active: boolean, durationMs = 400): number {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [display, setDisplay] = useState<number>(prefersReduced ? target : 0);
  const lastTargetRef = useRef<number>(0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target);
      lastTargetRef.current = target;
      return;
    }
    if (!active) return;
    if (target <= 0) {
      setDisplay(0);
      lastTargetRef.current = 0;
      return;
    }

    const startVal =
      lastTargetRef.current > 0 && lastTargetRef.current !== target
        ? lastTargetRef.current
        : 0;
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        lastTargetRef.current = target;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, durationMs, prefersReduced]);

  return display;
}

interface BloodGlassCardProps {
  group: BloodGroup;
  availableCount: number;
  totalCount: number;
  isLoading: boolean;
  index: number;
  inView: boolean;
  onSelect: (group: BloodGroup) => void;
}

const BloodGlassCard: React.FC<BloodGlassCardProps> = ({
  group,
  availableCount,
  totalCount,
  isLoading,
  index,
  inView,
  onSelect,
}) => {
  const [hovered, setHovered] = useState(false);
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const uid = useId().replace(/:/g, '');
  const palette = BLOOD_GLASS_PALETTES[group];
  const isActive = !isLoading && availableCount > 0;
  const animatedAvailable = useCardCountUp(availableCount, inView, 400);

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Spring-driven 3D magnetic tilt & cursor specular spotlight (zero React re-renders on move)
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const smoothSpotX = useSpring(spotX, { stiffness: 320, damping: 32 });
  const smoothSpotY = useSpring(spotY, { stiffness: 320, damping: 32 });

  const cursorSpotlight = useMotionTemplate`radial-gradient(230px circle at ${smoothSpotX}% ${smoothSpotY}%, rgba(255, 255, 255, 0.28), transparent 68%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (prefersReduced || e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    spotX.set(px);
    spotY.set(py);

    // Subtle ±4.5° magnetic glass tilt
    const nx = (px - 50) / 50; // -1 to 1
    const ny = (py - 50) / 50; // -1 to 1
    rawRotateX.set(-ny * 4.5);
    rawRotateY.set(nx * 4.5);
  };

  const handlePointerEnter = () => {
    setHovered(true);
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
    spotX.set(50);
    spotY.set(50);
  };

  const ratioPct =
    !isLoading && totalCount > 0 && availableCount > 0
      ? Math.max(12, Math.min(100, Math.round((availableCount / totalCount) * 100)))
      : 0;

  return (
    <div style={{ perspective: 950 }}>
      <motion.button
        ref={cardRef}
        type="button"
        initial={{ opacity: 0, y: 18 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        transition={{
          duration: 0.45,
          delay: index * 0.05,
          ease: [0.16, 1, 0.3, 1],
        }}
        whileHover={prefersReduced ? undefined : { y: -5, scale: 1.015 }}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        onPointerMove={handlePointerMove}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onClick={() => onSelect(group)}
        style={{
          background: palette.surfaceGradient,
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
          transformStyle: 'preserve-3d',
          boxShadow: hovered
            ? `${palette.hoverShadow}, inset 0 1px 1.5px rgba(255,255,255,0.52), inset 0 -1px 1.5px rgba(255,255,255,0.16)`
            : `${palette.baseShadow}, inset 0 1px 1px rgba(255,255,255,0.36), inset 0 -1px 1px rgba(255,255,255,0.12)`,
        }}
        className="group relative w-full overflow-hidden text-left rounded-[20px] px-5 pt-5 pb-4 sm:px-6 sm:pt-6 sm:pb-5 min-h-[164px] sm:min-h-[176px] flex flex-col justify-between backdrop-blur-xl backdrop-saturate-150 border border-white/30 hover:border-white/50 transition-[box-shadow,border-color] duration-300 will-change-transform"
      >
        {/* Subtle Top Specular Glass Edge Reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/18 to-transparent"
        />

        {/* Cursor-Following Liquid-Glass Specular Spotlight */}
        {!prefersReduced && (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              background: cursorSpotlight,
              opacity: hovered ? 1 : 0,
            }}
          />
        )}

        {/* Bottom-Left Soft Translucent Glass Orb Accent with Subtle Hover Parallax */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-9 -left-9 w-28 h-28 rounded-full bg-white/10 border border-white/15 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 group-hover:-translate-y-1.5 group-hover:scale-110"
        />

        {/* Diagonal White Glass Sheen Sweep on Hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/32 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[360%]"
        />

        {/* Top-Right Large 3D Translucent Glass Circle + 3D Blood Droplet + Dual-Arrow Pass-Through Badge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-2 -right-3 sm:top-2.5 sm:-right-2.5 w-[108px] h-[108px] sm:w-[122px] sm:h-[122px] flex items-center justify-center"
        >
          {/* Subtle Outer Glass Halo */}
          <span className="absolute inset-0 rounded-full bg-white/[0.06] border border-white/15 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105" />

          {/* Active Concentric Ring Pulse (only when available > 0) */}
          {isActive && (
            <span className="sdn-ring-pulse absolute inset-1.5 rounded-full border border-white/45" />
          )}

          {/* Inner 3D Glass Circle */}
          <div
            className="relative w-[92px] h-[92px] sm:w-[104px] sm:h-[104px] rounded-full bg-white/[0.09] backdrop-blur-sm border border-white/25 flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:bg-white/[0.14] group-hover:border-white/40"
            style={{
              boxShadow:
                'inset 0 2px 8px rgba(255,255,255,0.40), inset 0 -6px 12px rgba(0,0,0,0.08)',
            }}
          >
            {/* 3D Translucent Glass Blood Droplet */}
            <svg
              viewBox="0 0 64 64"
              className={`w-12 h-12 sm:w-14 sm:h-14 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:scale-[1.06] ${
                isActive ? 'sdn-droplet-breathe' : ''
              }`}
            >
              <defs>
                <linearGradient id={`drop-${uid}`} x1="20%" y1="5%" x2="85%" y2="95%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.50" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.06" />
                </linearGradient>
                <linearGradient id={`rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.24" />
                </linearGradient>
              </defs>
              <path
                d="M32 7C32 7 14 26.5 14 39.5C14 49.4 22.1 57 32 57C41.9 57 50 49.4 50 39.5C50 26.5 32 7 32 7Z"
                fill={`url(#drop-${uid})`}
                stroke={`url(#rim-${uid})`}
                strokeWidth="1.6"
              />
              {/* Inner Lower-Left Specular Arc */}
              <path
                d="M22.5 34.5C20.8 39 21.6 45 25.5 48.5"
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity="0.78"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Soft Caustic Highlight Dot */}
              <circle cx="24" cy="28" r="1.5" fill="#FFFFFF" fillOpacity="0.72" />
            </svg>
          </div>

          {/* Crisp Overlapping Circular Arrow Badge with Dual-Arrow Pass-Through Micro-Interaction */}
          <div
            className="absolute top-2.5 right-6 sm:top-3 sm:right-6 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/18 backdrop-blur-md border border-white/55 flex items-center justify-center overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:bg-white/30 group-hover:border-white/85"
            style={{
              boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.50), 0 4px 12px rgba(0,0,0,0.10)',
            }}
          >
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[2.2] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-4 group-hover:-translate-y-4 group-hover:opacity-0" />
            <ArrowUpRight className="absolute w-3.5 h-3.5 sm:w-4 sm:h-4 text-white stroke-[2.2] -translate-x-4 translate-y-4 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
          </div>
        </div>

        {/* Top-Left: Bold Sans-Serif Blood Group */}
        <div className="relative z-10">
          <span className="inline-block font-display text-[28px] sm:text-[32px] font-bold tracking-tight text-white leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5">
            {group}
          </span>
        </div>

        {/* Bottom Area: Clean Available Count + Glowing Glass Track (No 2/2 Fraction Text) */}
        <div className="relative z-10 mt-6 space-y-3.5">
          <div>
            <span className="inline-block font-display text-[28px] sm:text-[32px] font-bold text-white tabular-nums leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5">
              {isLoading ? '—' : animatedAvailable.toLocaleString()}
            </span>
          </div>

          {/* Clean Horizontal Glass Track + Glowing White Fill (SVG Liquid Wave when Active) */}
          <div
            aria-hidden="true"
            className="relative h-1.5 sm:h-2 w-full rounded-full bg-white/25 overflow-hidden transition-colors duration-300 group-hover:bg-white/30"
          >
            <div
              className="relative h-full rounded-full overflow-hidden transition-[width,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                width: `${ratioPct}%`,
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                boxShadow: isActive
                  ? hovered
                    ? `0 0 16px ${palette.glowAccent}`
                    : `0 0 12px ${palette.glowAccent}`
                  : 'none',
              }}
            >
              {isActive && (
                <svg
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  className="sdn-wave-slide absolute inset-0 w-[200%] h-full opacity-55"
                >
                  <path
                    d="M0 6 Q 12.5 2, 25 6 T 50 6 T 75 6 T 100 6 T 125 6 T 150 6 T 175 6 T 200 6 L 200 12 L 0 12 Z"
                    fill="#FFFFFF"
                  />
                </svg>
              )}
            </div>
          </div>
        </div>
      </motion.button>
    </div>
  );
};

export const BloodGroupAvailabilitySection: React.FC<BloodGroupAvailabilitySectionProps> = ({
  statsSummary,
  isLoading = false,
  onSelectBloodGroup,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 80) {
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
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const distribution = statsSummary?.bloodGroupDistribution ?? [];
  const distMap = new Map<
    BloodGroup,
    NonNullable<StatsSummary['bloodGroupDistribution']>[number]
  >(distribution.map((item) => [item.group, item]));
  const showPlaceholder = isLoading && !statsSummary;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="blood-group-availability-heading"
      className="relative overflow-hidden py-16 sm:py-24 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)]"
    >
      {/* Surrounding Drifting Ambient Light Orbs for Frosted Glass Refraction */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="sdn-orb-a absolute -top-20 left-[6%] w-80 h-80 sm:w-[420px] sm:h-[420px] rounded-full blur-3xl opacity-55 dark:opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(251, 146, 60, 0.34) 0%, rgba(225, 29, 72, 0.16) 55%, transparent 75%)',
          }}
        />
        <div
          className="sdn-orb-b absolute top-1/3 right-[4%] w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full blur-3xl opacity-55 dark:opacity-30"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.30) 0%, rgba(124, 58, 237, 0.16) 55%, transparent 75%)',
          }}
        />
        <div
          className="sdn-orb-c absolute -bottom-24 left-[36%] w-72 h-72 sm:w-[380px] sm:h-[380px] rounded-full blur-3xl opacity-50 dark:opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(16, 185, 129, 0.26) 0%, rgba(245, 158, 11, 0.16) 55%, transparent 75%)',
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h2
              id="blood-group-availability-heading"
              className="font-display text-3xl sm:text-[36px] font-extrabold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
            >
              Find Hope in Every Blood Group.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
              Explore the availability of voluntary donors across eight blood groups.
            </p>
          </div>
          {statsSummary && (
            <div className="inline-flex items-center self-start md:self-auto px-4 py-1.5 rounded-full bg-white/70 dark:bg-white/10 backdrop-blur-sm border border-black/10 dark:border-white/15 text-xs font-medium text-[var(--text-secondary)] tabular-nums shrink-0">
              {statsSummary.availableDonors.toLocaleString()} available &bull;{' '}
              {statsSummary.totalDonors.toLocaleString()} registered donors
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {ORDERED_BLOOD_GROUPS.map((group, idx) => {
            const entry = distMap.get(group);
            const availableCount = entry?.availableCount ?? 0;
            const totalCount = entry?.count ?? 0;

            return (
              <BloodGlassCard
                key={group}
                group={group}
                availableCount={availableCount}
                totalCount={totalCount}
                isLoading={showPlaceholder}
                index={idx}
                inView={inView}
                onSelect={onSelectBloodGroup}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
