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

/**
 * Photorealistic 3D biconcave red blood cell rendered with layered specular
 * radial gradients and optional depth-of-field blur to match the soft macro
 * photography aesthetic of the Impact Counter reference.
 */
const RealisticRedBloodCell: React.FC<{
  className: string;
  size: number;
  rotate?: number;
  blurClass?: string;
  opacity?: number;
  delay?: string;
  tiltY?: number;
  uid: string;
}> = ({
  className,
  size,
  rotate = 0,
  blurClass = '',
  opacity = 0.95,
  delay = '0s',
  tiltY = 0.82,
  uid,
}) => {
  const height = Math.round(size * tiltY);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${blurClass} ${className}`}
      style={{ opacity }}
    >
      <svg
        width={size}
        height={height}
        viewBox="0 0 140 120"
        className="blood-cell-float block overflow-visible"
        style={{
          animationDelay: delay,
          filter: 'drop-shadow(0 18px 22px rgba(105, 8, 28, 0.24))',
        }}
      >
        <defs>
          {/* Outer glossy ruby torus body */}
          <radialGradient id={`rbc-body-${uid}`} cx="36%" cy="28%" r="72%" fx="30%" fy="22%">
            <stop offset="0%" stopColor="#FF7A96" />
            <stop offset="18%" stopColor="#E11D48" />
            <stop offset="52%" stopColor="#B80D30" />
            <stop offset="82%" stopColor="#7C0620" />
            <stop offset="100%" stopColor="#4F0314" />
          </radialGradient>

          {/* Soft inner biconcave depression */}
          <radialGradient id={`rbc-dimple-${uid}`} cx="48%" cy="54%" r="54%">
            <stop offset="0%" stopColor="#4D0415" stopOpacity="0.88" />
            <stop offset="48%" stopColor="#7D0824" stopOpacity="0.62" />
            <stop offset="78%" stopColor="#C8163A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FF6B8A" stopOpacity="0" />
          </radialGradient>

          {/* Opposite rim pink bounce light */}
          <radialGradient id={`rbc-bounce-${uid}`} cx="68%" cy="76%" r="48%">
            <stop offset="0%" stopColor="#FF8CA3" stopOpacity="0.48" />
            <stop offset="65%" stopColor="#E11D48" stopOpacity="0" />
          </radialGradient>

          {/* Dimple inner catchlight */}
          <linearGradient id={`rbc-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.78" />
            <stop offset="45%" stopColor="#FFD1DC" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g transform={`rotate(${rotate} 70 60)`}>
          {/* Lower torus shadow thickness for 3D angle */}
          <ellipse cx="72" cy="64" rx="58" ry="48" fill="#5D0418" opacity="0.52" />

          {/* Main disc */}
          <ellipse cx="70" cy="59" rx="59" ry="49" fill={`url(#rbc-body-${uid})`} />

          {/* Soft pink bounce light on bottom-right rim */}
          <ellipse cx="70" cy="59" rx="58" ry="48" fill={`url(#rbc-bounce-${uid})`} />

          {/* Biconcave central dimple */}
          <ellipse cx="70" cy="60" rx="33" ry="25" fill={`url(#rbc-dimple-${uid})`} />

          {/* Subtle bright curved specular ridge on upper-left rim */}
          <path
            d="M32 39 C 43 22, 68 15, 92 22"
            fill="none"
            stroke={`url(#rbc-rim-${uid})`}
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.72"
          />
          <ellipse
            cx="45"
            cy="31"
            rx="16"
            ry="6.5"
            transform="rotate(-24 45 31)"
            fill="#FFFFFF"
            fillOpacity="0.48"
          />
          {/* Small specular catchlight along lower inner dimple edge */}
          <path
            d="M54 76 C 65 81, 80 80, 90 73"
            fill="none"
            stroke="#FF9CB0"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeOpacity="0.38"
          />
        </g>
      </svg>
    </div>
  );
};

const HeartIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M12 20.6c-.3 0-.6-.1-.8-.3C7.2 17 3 13.4 3 8.9 3 6 5.3 3.7 8.1 3.7c1.6 0 3.1.8 3.9 2 .8-1.2 2.3-2 3.9-2 2.8 0 5.1 2.3 5.1 5.2 0 4.5-4.2 8.1-8.2 11.4-.2.2-.5.3-.8.3Z" />
  </svg>
);

const EcgPulseSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-5' }) => (
  <svg
    viewBox="0 0 72 24"
    aria-hidden="true"
    className={className}
    fill="none"
  >
    <path
      d="M1 12.5 H19 L23.5 9.5 L27 12.5 H31.5 L36.5 2.5 L42 21.5 L46.5 8 L50 12.5 H71"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Large translucent porcelain-pink 3D circular icon orb matching the
 * reference screenshot with crisp crimson icon inside.
 */
const PorcelainStatOrb: React.FC<{ kind: OrbKind; uid: string }> = ({ kind, uid }) => (
  <div
    className="relative w-[78px] h-[78px] sm:w-[92px] sm:h-[92px] lg:w-[104px] lg:h-[104px] rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-0.5"
    style={{
      background:
        'radial-gradient(circle at 34% 24%, rgba(255,255,255,0.99) 0%, rgba(255,248,250,0.96) 52%, rgba(252,223,231,0.95) 86%, rgba(249,205,218,0.98) 100%)',
      boxShadow:
        '0 18px 34px -14px rgba(175, 22, 66, 0.24), 0 6px 14px -6px rgba(175, 22, 66, 0.12), inset 0 2px 5px rgba(255,255,255,1), inset 0 -10px 18px rgba(244,173,192,0.42)',
      border: '1.5px solid rgba(255,255,255,0.96)',
    }}
  >
    {/* Subtle top specular glass arc */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-2 left-4 right-4 h-7 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0)_100%)]"
    />
    {/* Crisp bottom inner blush rim */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-1.5 left-5 right-5 h-3.5 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.75)_0%,rgba(255,255,255,0)_72%)]"
    />

    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-11 lg:h-11 drop-shadow-[0_4px_8px_rgba(148,14,44,0.22)]"
      fill="none"
    >
      <defs>
        <linearGradient id={`porcelain-icon-${uid}-${kind}`} x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E11D48" />
          <stop offset="55%" stopColor="#BD0E30" />
          <stop offset="100%" stopColor="#820722" />
        </linearGradient>
      </defs>

      {kind === 'donors' && (
        <g fill={`url(#porcelain-icon-${uid}-${kind})`}>
          {/* Left flanking person */}
          <circle cx="13" cy="20.5" r="4.1" opacity="0.88" />
          <path d="M5.8 33.8c0-3.9 3.1-6.5 7.2-6.5 1.1 0 2.1.2 3 .6-1.5 1.6-2.4 3.6-2.6 5.9H5.8Z" opacity="0.88" />
          {/* Right flanking person */}
          <circle cx="35" cy="20.5" r="4.1" opacity="0.88" />
          <path d="M42.2 33.8c0-3.9-3.1-6.5-7.2-6.5-1.1 0-2.1.2-3 .6 1.5 1.6 2.4 3.6 2.6 5.9h7.6Z" opacity="0.88" />
          {/* Center main person */}
          <circle cx="24" cy="17" r="5.4" />
          <path d="M14.2 35.5c0-5.1 4.2-8.4 9.8-8.4s9.8 3.3 9.8 8.4a1.5 1.5 0 0 1-1.5 1.5H15.7a1.5 1.5 0 0 1-1.5-1.5Z" />
        </g>
      )}

      {kind === 'donations' && (
        <g>
          <path
            d="M24 8.5c0 0-12 13.8-12 22a12 12 0 1 0 24 0c0-8.2-12-22-12-22Z"
            fill={`url(#porcelain-icon-${uid}-${kind})`}
          />
          <path
            d="M17.2 29.8c0 3.7 2.2 6.8 5.2 7.8"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
        </g>
      )}

      {kind === 'units' && (
        <g>
          {/* Blood collection bag tubing */}
          <path
            d="M19.5 8.5v5M28.5 8.5v5M24 36.5v4"
            stroke={`url(#porcelain-icon-${uid}-${kind})`}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Bag body */}
          <rect
            x="13"
            y="13"
            width="22"
            height="24"
            rx="6"
            fill={`url(#porcelain-icon-${uid}-${kind})`}
          />
          {/* White liquid level mark & medical cross */}
          <path
            d="M18 20.5h12"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
          <path
            d="M24 23.2v7.6M20.2 27h7.6"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {kind === 'requests' && (
        <path
          d="M24 11.5v25M11.5 24h25"
          stroke={`url(#porcelain-icon-${uid}-${kind})`}
          strokeWidth="6.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  </div>
);

const ImpactStatCard: React.FC<{
  label: string;
  value: number;
  kind: OrbKind;
  index: number;
  inView: boolean;
  dataReady: boolean;
  uid: string;
  showDivider: boolean;
}> = ({ label, value, kind, index, inView, dataReady, uid, showDivider }) => {
  const animated = useStaggeredCountUp(value, inView && dataReady, index * 110);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.48, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col items-center text-center"
    >
      {/* Subtle vertical hairline separator between cards on desktop */}
      {showDivider && (
        <span
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute -right-2 top-12 bottom-6 w-px bg-[linear-gradient(180deg,transparent_0%,rgba(225,140,164,0.42)_30%,rgba(225,140,164,0.42)_70%,transparent_100%)] dark:bg-[linear-gradient(180deg,transparent_0%,rgba(255,180,200,0.16)_50%,transparent_100%)]"
        />
      )}

      <div className="relative w-full max-w-[260px] mx-auto px-3 sm:px-5 pt-3 pb-6 rounded-[28px] bg-white/30 hover:bg-white/52 dark:bg-[#230B15]/48 dark:hover:bg-[#2E0E1C]/62 backdrop-blur-[6px] border border-white/60 hover:border-white/90 dark:border-rose-200/12 shadow-[0_18px_38px_-26px_rgba(165,18,58,0.14)] hover:shadow-[0_22px_44px_-22px_rgba(165,18,58,0.24)] transition-all duration-300 flex flex-col items-center">
        <PorcelainStatOrb kind={kind} uid={uid} />

        <div className="mt-5 sm:mt-6 lg:mt-7 flex flex-col items-center gap-2">
          {!dataReady ? (
            <div className="h-12 sm:h-14 w-24 mx-auto rounded-xl sdn-skeleton" />
          ) : (
            <p className="font-jakarta text-[2.5rem] sm:text-[3.15rem] lg:text-[3.6rem] font-extrabold leading-none tracking-[-0.03em] text-[#8E0B2A] dark:text-[#FFE4EC] tabular-nums">
              {animated.toLocaleString()}
            </p>
          )}
          <p className="text-[13px] sm:text-[14.5px] lg:text-[15.5px] font-bold tracking-[-0.01em] text-[#1A1216] dark:text-[#FBE6EE] leading-snug">
            {label}
          </p>
          <span
            aria-hidden="true"
            className="mt-1.5 w-11 sm:w-12 h-[4px] rounded-full bg-gradient-to-r from-[#8E0B2A] via-[#DC143C] to-[#FB5D7A] shadow-[0_4px_10px_-2px_rgba(204,18,58,0.48)] transition-all duration-300 group-hover:w-14"
          />
        </div>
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
      className="relative overflow-hidden min-h-[560px] sm:min-h-[630px] lg:min-h-[690px] flex flex-col justify-between bg-[linear-gradient(180deg,#FDF0F5_0%,#FFF7FA_36%,#FFFFFF_62%,#FBE7EF_100%)] dark:bg-[linear-gradient(145deg,#1A0810_0%,#260B17_48%,#13050C_100%)]"
    >
      {/* Layered Luminous Blush & Ivory Radial Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark:opacity-35"
        style={{
          background:
            'radial-gradient(62% 58% at 6% 18%, rgba(252,213,227,0.72) 0%, rgba(255,244,248,0) 70%), radial-gradient(58% 55% at 95% 18%, rgba(251,210,225,0.68) 0%, rgba(255,244,248,0) 70%), radial-gradient(52% 48% at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 74%), radial-gradient(55% 42% at 14% 88%, rgba(248,196,214,0.45) 0%, transparent 72%), radial-gradient(55% 42% at 88% 86%, rgba(248,196,214,0.45) 0%, transparent 72%)',
        }}
      />

      {/* Subtle decorative dot matrix accents tucked near outer edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute top-14 left-8 w-44 h-44 opacity-[0.22] dark:opacity-[0.1]"
        style={{
          backgroundImage: 'radial-gradient(#D9163B 1.25px, transparent 1.25px)',
          backgroundSize: '16px 16px',
          maskImage: 'radial-gradient(circle at center, black 10%, transparent 74%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 10%, transparent 74%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block absolute bottom-28 right-8 w-48 h-48 opacity-[0.2] dark:opacity-[0.1]"
        style={{
          backgroundImage: 'radial-gradient(#D9163B 1.25px, transparent 1.25px)',
          backgroundSize: '16px 16px',
          maskImage: 'radial-gradient(circle at center, black 10%, transparent 74%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 10%, transparent 74%)',
        }}
      />

      {/* Subtle Ambient Full-Width Silk Curve & Faint Background ECG Line */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1648 720"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-60 dark:opacity-20"
      >
        <path
          d="M-40 245 C 290 120, 580 355, 920 215 C 1220 92, 1430 165, 1690 108"
          fill="none"
          stroke="#F8B4C6"
          strokeOpacity="0.35"
          strokeWidth="1.8"
        />
        <path
          d="M0 375 H540 L570 358 L595 390 L618 375 H1030 L1052 362 L1076 392 L1100 342 L1128 386 L1148 375 H1648"
          fill="none"
          stroke="#E11D48"
          strokeOpacity="0.085"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* Photorealistic 3D Floating Red Blood Cells around Outer Perimeter */}
      {/* Top-center-right partially cropped RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-top`}
        size={96}
        rotate={-16}
        blurClass="blur-[3px]"
        opacity={0.9}
        delay="0.8s"
        className="hidden md:block absolute -top-9 right-[21%] z-[2]"
      />
      {/* Far upper-left large blurred RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-ul-lg`}
        size={146}
        rotate={-28}
        blurClass="blur-[4px]"
        opacity={0.92}
        delay="0s"
        className="hidden sm:block absolute top-[15%] -left-16 lg:-left-12 z-[2]"
      />
      {/* Upper-left inner crisp small RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-ul-sm`}
        size={56}
        rotate={28}
        opacity={0.96}
        delay="1.4s"
        className="hidden md:block absolute top-[26%] left-[5.5%] lg:left-[6.5%] z-[2]"
      />
      {/* Lower-left mid small blurred RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-ll-sm`}
        size={58}
        rotate={18}
        blurClass="blur-[2.5px]"
        opacity={0.86}
        delay="2.1s"
        className="hidden lg:block absolute bottom-[27%] left-[3%] z-[2]"
      />
      {/* Bottom-left large blurred RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-bl-lg`}
        size={132}
        rotate={-38}
        blurClass="blur-[3.5px]"
        opacity={0.94}
        delay="0.5s"
        className="hidden sm:block absolute bottom-[7%] -left-14 lg:-left-10 z-[2]"
      />
      {/* Bottom-left inner soft blurred RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-bl-in`}
        size={60}
        rotate={14}
        blurClass="blur-[3px]"
        opacity={0.82}
        delay="1.7s"
        className="hidden lg:block absolute bottom-[12%] left-[17%] z-[2]"
      />
      {/* Upper-right huge crisp hero RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-ur-xl`}
        size={168}
        rotate={-32}
        blurClass="blur-[0.6px]"
        opacity={0.96}
        delay="0.3s"
        className="hidden sm:block absolute top-[9%] -right-14 lg:-right-11 z-[2]"
      />
      {/* Right mid-upper small crisp tilted RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-rm-1`}
        size={64}
        rotate={38}
        opacity={0.96}
        delay="1.1s"
        className="hidden md:block absolute top-[27%] right-[4%] lg:right-[5%] z-[2]"
      />
      {/* Right mid tiny crisp angled RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-rm-2`}
        size={48}
        rotate={-36}
        tiltY={0.72}
        opacity={0.96}
        delay="1.9s"
        className="hidden lg:block absolute top-[43%] right-[3.5%] z-[2]"
      />
      {/* Bottom-right large slightly blurred RBC */}
      <RealisticRedBloodCell
        uid={`${uid}-br-lg`}
        size={128}
        rotate={42}
        blurClass="blur-[2.2px]"
        opacity={0.94}
        delay="0.9s"
        className="hidden sm:block absolute bottom-[10%] -right-12 lg:-right-9 z-[2]"
      />

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-[1260px] mx-auto px-4 sm:px-8 lg:px-10 pt-12 sm:pt-14 lg:pt-[4.25rem] pb-20 sm:pb-24 lg:pb-28 flex-1 flex flex-col justify-between gap-10 sm:gap-12 lg:gap-14">
        {/* Heading Area */}
        <div className="flex flex-col items-center text-center">
          {/* Pill Badge with Flanking Fading Rose Hairlines */}
          <div className="w-full max-w-[540px] flex items-center justify-center gap-0">
            <span
              aria-hidden="true"
              className="hidden sm:block flex-1 h-px bg-gradient-to-l from-[#E89EB0]/60 to-transparent"
            />
            <div className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-white/95 dark:bg-[#2E111E]/92 border border-rose-100/90 dark:border-rose-300/20 shadow-[0_8px_22px_-8px_rgba(180,22,64,0.22),inset_0_1px_0_rgba(255,255,255,1)] shrink-0">
              <HeartIcon className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
              <span className="text-[12.5px] sm:text-[13px] font-bold tracking-[-0.01em] text-[#281A20] dark:text-[#FFE4EC]">
                Our Impact
              </span>
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:block flex-1 h-px bg-gradient-to-r from-[#E89EB0]/60 to-transparent"
            />
          </div>

          <h2 className="mt-5 sm:mt-6 font-jakarta font-extrabold text-[1.95rem] sm:text-[2.65rem] lg:text-[3.1rem] leading-[1.12] tracking-[-0.028em] text-[#140F12] dark:text-[#FFF2F6] max-w-4xl">
            Together for a{' '}
            <span className="text-[#C4122F] dark:text-[#FF5A78]">Healthier</span>{' '}
            Tomorrow
          </h2>

          <p className="mt-3 sm:mt-3.5 text-[14px] sm:text-[15.5px] lg:text-[16px] font-medium text-[#34282E] dark:text-[#E5C5D2] max-w-2xl leading-relaxed">
            Your support helps save lives and build a healthier community.
          </p>
        </div>

        {/* 4 Horizontally Aligned Glassmorphism Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-4 items-stretch">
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
              showDivider={idx < counters.length - 1}
            />
          ))}
        </div>

        {/* Centered Nested Glass Tagline Pill */}
        <div className="flex justify-center pt-1">
          <div className="inline-flex items-center gap-3 sm:gap-5 px-4 sm:px-7 py-2 sm:py-2.5 rounded-full bg-white/78 dark:bg-[#2A0E1B]/78 backdrop-blur-xl border border-white/95 dark:border-rose-200/20 shadow-[0_18px_40px_-14px_rgba(165,18,58,0.2),inset_0_1px_1px_rgba(255,255,255,0.98)] max-w-full">
            <EcgPulseSvg className="w-10 sm:w-14 h-4 sm:h-5 text-[#DC143C] dark:text-[#FF6B88] shrink-0" />
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-5 py-1.5 rounded-full bg-white dark:bg-[#3A1424] border border-rose-100/90 dark:border-rose-200/18 shadow-[0_5px_14px_-6px_rgba(165,18,58,0.18)]">
              <HeartIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D9163B] dark:text-[#FF5A78] shrink-0" />
              <span className="text-[12px] sm:text-[13.5px] font-bold tracking-[-0.01em] text-[#9E1432] dark:text-[#FFD6E2] whitespace-nowrap">
                Because every drop counts
              </span>
            </div>
            <EcgPulseSvg className="w-10 sm:w-14 h-4 sm:h-5 text-[#DC143C] dark:text-[#FF6B88] shrink-0" />
          </div>
        </div>
      </div>

      {/* Bottom Layered Crimson & Translucent Blush Curved Ribbon Waves */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[105px] sm:h-[128px] lg:h-[148px] z-[3]"
      >
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id={`wave-crimson-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8A0622" />
              <stop offset="28%" stopColor="#C8102E" />
              <stop offset="52%" stopColor="#DC143C" />
              <stop offset="78%" stopColor="#BD0D2B" />
              <stop offset="100%" stopColor="#870621" />
            </linearGradient>
            <linearGradient id={`wave-blush-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F5AAB9" stopOpacity="0.88" />
              <stop offset="50%" stopColor="#FBD5DF" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#F29EB0" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id={`wave-floor-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF7F9" />
              <stop offset="50%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#FFF5F8" />
            </linearGradient>
          </defs>

          {/* Foreground rich deep burgundy-crimson wave rising at far left & right */}
          <path
            d="M0,34 C210,82 470,136 720,146 C990,156 1245,92 1440,18 L1440,160 L0,160 Z"
            fill={`url(#wave-crimson-${uid})`}
          />

          {/* Translucent crossing blush-pink ribbon sweep */}
          <path
            d="M0,14 C340,68 690,126 1060,96 C1225,82 1350,52 1440,26 L1440,56 C1255,98 990,148 680,142 C410,137 180,92 0,48 Z"
            fill={`url(#wave-blush-${uid})`}
          />

          {/* Crisp thin white crest highlight along upper ribbon */}
          <path
            d="M0,14 C340,68 690,126 1060,96 C1225,82 1350,52 1440,26"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeOpacity="0.88"
          />
          <path
            d="M0,34 C210,82 470,136 720,146 C990,156 1245,92 1440,18"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeOpacity="0.55"
          />

          {/* Ultra-clean sliver floor line for seamless bottom edge */}
          <rect x="0" y="156" width="1440" height="4" fill={`url(#wave-floor-${uid})`} className="opacity-90 dark:opacity-0" />
        </svg>
      </div>
    </section>
  );
};
