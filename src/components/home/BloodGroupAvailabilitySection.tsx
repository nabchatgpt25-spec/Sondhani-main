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
    surfaceGradient:
      'linear-gradient(135deg, rgba(255, 59, 48, 0.92) 0%, rgba(217, 30, 42, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(235, 38, 44, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(235, 38, 44, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'O-': {
    surfaceGradient:
      'linear-gradient(135deg, rgba(240, 40, 110, 0.92) 0%, rgba(209, 18, 80, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(225, 29, 96, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(225, 29, 96, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'A+': {
    surfaceGradient:
      'linear-gradient(135deg, rgba(43, 127, 255, 0.92) 0%, rgba(21, 93, 252, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(32, 110, 254, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(32, 110, 254, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'A-': {
    surfaceGradient:
      'linear-gradient(135deg, rgba(139, 61, 255, 0.92) 0%, rgba(91, 26, 230, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(115, 44, 242, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(115, 44, 242, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'B+': {
    surfaceGradient:
      'linear-gradient(135deg, rgba(255, 192, 36, 0.94) 0%, rgba(245, 143, 0, 0.90) 100%)',
    baseShadow: '0 14px 32px -10px rgba(245, 158, 11, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(245, 158, 11, 0.62)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'B-': {
    surfaceGradient:
      'linear-gradient(135deg, rgba(255, 106, 43, 0.92) 0%, rgba(242, 61, 24, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(248, 84, 34, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(248, 84, 34, 0.65)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'AB+': {
    surfaceGradient:
      'linear-gradient(135deg, rgba(42, 209, 119, 0.92) 0%, rgba(14, 166, 90, 0.88) 100%)',
    baseShadow: '0 14px 32px -10px rgba(24, 185, 104, 0.42)',
    hoverShadow: '0 24px 48px -8px rgba(24, 185, 104, 0.62)',
    glowAccent: 'rgba(255, 255, 255, 0.88)',
  },
  'AB-': {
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
      lastTargetRef.current > 0 && lastTargetRef.current !== target ? lastTargetRef.current : 0;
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
        setDisplay(target);
        lastTargetRef.current = target;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, active, durationMs, prefersReduced]);

  return display;
}

interface VibrantBloodCardProps {
  bloodGroup: BloodGroup;
  availableCount: number;
  totalCount: number;
  index: number;
  inView: boolean;
  dataReady: boolean;
  uid: string;
  onSelect: (bg: BloodGroup) => void;
}

const VibrantBloodCard: React.FC<VibrantBloodCardProps> = ({
  bloodGroup,
  availableCount,
  totalCount,
  index,
  inView,
  dataReady,
  uid,
  onSelect,
}) => {
  const palette = BLOOD_GLASS_PALETTES[bloodGroup];
  const displayCount = useCardCountUp(availableCount, inView && dataReady);
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const rotateXRaw = useMotionValue(0);
  const rotateYRaw = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(30);

  const rotateX = useSpring(rotateXRaw, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 220, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(240px circle at ${spotX}% ${spotY}%, rgba(255,255,255,0.34), transparent 65%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rotateYRaw.set((px - 0.5) * 10);
    rotateXRaw.set((0.5 - py) * 10);
    spotX.set(Math.round(px * 100));
    spotY.set(Math.round(py * 100));
  };

  const handlePointerLeave = () => {
    setHovered(false);
    rotateXRaw.set(0);
    rotateYRaw.set(0);
    spotX.set(50);
    spotY.set(30);
  };

  return (
    <motion.button
      ref={cardRef}
      type="button"
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.44, delay: (index % 4) * 0.06, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: palette.surfaceGradient,
        boxShadow: hovered ? palette.hoverShadow : palette.baseShadow,
        rotateX,
        rotateY,
        transformPerspective: 900,
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => onSelect(bloodGroup)}
      aria-label={`Browse ${bloodGroup} donors — ${availableCount} available`}
      className="group relative rounded-2xl p-4 sm:p-4.5 text-left text-white overflow-hidden border border-white/40 backdrop-blur-xl transition-shadow duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 min-h-[138px] sm:min-h-[148px] flex flex-col justify-between"
    >
      {/* Dynamic Pointer Spotlight */}
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: spotlight }}
      />

      {/* Specular Glass Top Rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent"
      />

      {/* Liquid Wave Background Layer */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 60"
        preserveAspectRatio="none"
        className="sdn-wave-slide pointer-events-none absolute -bottom-1 left-0 w-[200%] h-12 opacity-22"
      >
        <path
          d="M0 28 Q 30 10, 60 28 T 120 28 T 180 28 T 240 28 L 240 60 L 0 60 Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Top Row: Breathing Droplet + Action Arrow */}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="sdn-droplet-breathe w-8 h-8 rounded-xl bg-white/22 border border-white/35 backdrop-blur-md flex items-center justify-center shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.55)]">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="w-4 h-4">
              <defs>
                <linearGradient id={`drop-${uid}-${bloodGroup}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="rgba(255,255,255,0.75)" />
                </linearGradient>
              </defs>
              <path
                d="M12 3 C12 3 5.5 10.7 5.5 15.1 C5.5 18.7 8.4 21.5 12 21.5 C15.6 21.5 18.5 18.7 18.5 15.1 C18.5 10.7 12 3 12 3 Z"
                fill={`url(#drop-${uid}-${bloodGroup})`}
              />
            </svg>
          </span>
          <span className="font-display text-2xl sm:text-[28px] font-extrabold tracking-tight leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)]">
            {bloodGroup}
          </span>
        </div>

        <span className="w-7 h-7 rounded-full bg-white/20 group-hover:bg-white/32 border border-white/30 flex items-center justify-center transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          <ArrowUpRight className="w-3.5 h-3.5 text-white" />
        </span>
      </div>

      {/* Bottom: Frosted Donor Count + Status */}
      <div className="relative z-10 pt-3.5 space-y-1.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/18 backdrop-blur-md border border-white/25">
          <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
          <span className="text-[11.5px] sm:text-xs font-bold tabular-nums tracking-tight">
            {!dataReady
              ? 'Loading...'
              : `${displayCount} ${displayCount === 1 ? 'Donor Ready' : 'Donors Ready'}`}
          </span>
        </div>
        <p className="text-[11px] font-medium text-white/85 tabular-nums pl-0.5 truncate">
          {totalCount} registered · Tap to filter
        </p>
      </div>
    </motion.button>
  );
};

export const BloodGroupAvailabilitySection: React.FC<BloodGroupAvailabilitySectionProps> = ({
  statsSummary,
  isLoading = false,
  onSelectBloodGroup,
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
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const dataReady = Boolean(statsSummary) || !isLoading;
  const distribution = statsSummary?.bloodGroupDistribution ?? [];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="blood-group-availability-heading"
      className="relative overflow-hidden py-9 sm:py-12 bg-[var(--bg-canvas)]"
    >
      {/* Drifting Ambient Blobs */}
      <div
        aria-hidden="true"
        className="sdn-orb-a pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-rose-400/18 dark:bg-rose-500/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="sdn-orb-b pointer-events-none absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-sky-400/15 dark:bg-blue-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="sdn-orb-c pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-violet-400/14 dark:bg-purple-500/10 blur-3xl"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#C81E2B] dark:text-[#F4A5B5]">
            Live Blood Group Availability
          </p>
          <h2
            id="blood-group-availability-heading"
            className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            Find Ready Donors by Blood Group
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            Tap any blood group card to immediately filter verified SZMC student donors ready for emergency transfusion.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {ORDERED_BLOOD_GROUPS.map((bg, idx) => {
            const entry = distribution.find((item) => item.group === bg);
            return (
              <VibrantBloodCard
                key={bg}
                bloodGroup={bg}
                availableCount={entry?.availableCount ?? 0}
                totalCount={entry?.count ?? 0}
                index={idx}
                inView={inView}
                dataReady={dataReady}
                uid={uid}
                onSelect={onSelectBloodGroup}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
