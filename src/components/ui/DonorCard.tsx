import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PhoneCall,
  ArrowRight,
  GraduationCap,
  Droplet,
  UserRound,
  Clock,
  HeartPulse,
  CalendarCheck2,
  CheckCircle2,
  Award,
  ChevronRight,
} from 'lucide-react';
import type { Donor } from '../../types';
import { evaluateDonorEligibility, formatCompactBatch } from '../../utils/bloodUtils';
import { DonorAvatar } from '../common/DonorAvatar';

export interface DonorCardProps {
  donor: Donor;
  onSelect: (donor: Donor) => void;
  onContact?: (donor: Donor) => void;
  contactSent?: boolean;
  layout?: 'grid' | 'list';
  index?: number;
  disableEntranceAnimation?: boolean;
}

function formatShortDate(dateStr?: string): string {
  if (!dateStr) return 'No prior record';
  const trimmed = dateStr.trim();
  if (!trimmed) return 'No prior record';
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const parsed = new Date(`${trimmed.slice(0, 10)}T00:00:00Z`);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      });
    }
  }
  return trimmed;
}

export const DonorCard: React.FC<DonorCardProps> = ({
  donor,
  onSelect,
  onContact,
  contactSent = false,
  layout = 'grid',
  index = 0,
  disableEntranceAnimation = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const cardRef = useRef<HTMLDivElement | null>(null);
  const spotlightRef = useRef<HTMLSpanElement | null>(null);
  const mobileLogoRef = useRef<HTMLDivElement | null>(null);
  const desktopLogoRef = useRef<HTMLDivElement | null>(null);
  const mobileCtaTextRef = useRef<HTMLSpanElement | null>(null);
  const desktopCtaTextRef = useRef<HTMLSpanElement | null>(null);
  const impactTimerRef = useRef<number | null>(null);
  const launchTimerRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [dropFlight, setDropFlight] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    dx: number;
    dy: number;
    targetX: number;
    targetY: number;
    rippleRadius: number;
    key: number;
  } | null>(null);
  const [buttonImpact, setButtonImpact] = useState(false);

  const isAvailable = donor.availabilityStatus === 'available';
  const isCooldown = donor.availabilityStatus === 'ineligible';
  const isPrivate = donor.privacyLevel === 'private';

  const eligibility = useMemo(() => evaluateDonorEligibility(donor), [donor]);

  const lifesaverScore = useMemo(() => {
    const base = donor.donationCount * 100;
    const certPoints = (donor.certificatesCount || 0) * 25;
    const verifyPoints = donor.isVerifiedDonor ? 50 : 0;
    const activePoints = donor.accountStatus === 'active' ? 15 : 0;
    return base + certPoints + verifyPoints + activePoints;
  }, [donor.donationCount, donor.certificatesCount, donor.isVerifiedDonor, donor.accountStatus]);

  const healthLabel = useMemo(() => {
    if (isPrivate) return 'Privacy Shielded';
    if (eligibility.state === 'available' || eligibility.state === 'cooldown_elapsed') {
      return 'Eligible Now';
    }
    if (eligibility.state === 'cooldown') {
      return eligibility.daysRemaining > 0
        ? `${eligibility.daysRemaining}d Cooldown`
        : formatShortDate(eligibility.nextEligibleDate);
    }
    return 'Paused';
  }, [isPrivate, eligibility]);

  const lastDonationLabel = useMemo(() => {
    if (isPrivate) return 'Protected';
    if (!donor.lastDonationDate) return 'First-Time';
    return formatShortDate(donor.lastDonationDate);
  }, [isPrivate, donor.lastDonationDate]);

  const nextEligibleHint = useMemo(() => {
    if (isPrivate) return null;
    if (eligibility.state === 'cooldown' && eligibility.nextEligibleDate !== 'In Cooldown') {
      return `Next: ${formatShortDate(eligibility.nextEligibleDate)}`;
    }
    return null;
  }, [isPrivate, eligibility]);

  useEffect(() => {
    return () => {
      if (impactTimerRef.current !== null) {
        window.clearTimeout(impactTimerRef.current);
      }
      if (launchTimerRef.current !== null) {
        window.clearTimeout(launchTimerRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = cardRef.current?.getBoundingClientRect();
    const spot = spotlightRef.current;
    if (!rect || !spot || rect.width === 0 || rect.height === 0) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    spot.style.background = `radial-gradient(280px circle at ${x}px ${y}px, rgba(184, 33, 67, 0.06), transparent 68%)`;
  };

  const handleContactClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onContact || dropFlight) return;
    if (contactSent) {
      onContact(donor);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (prefersReducedMotion) {
      onContact(donor);
      return;
    }

    const cardRect = cardRef.current?.getBoundingClientRect();
    const mobileLogoRect = mobileLogoRef.current?.getBoundingClientRect();
    const desktopLogoRect = desktopLogoRef.current?.getBoundingClientRect();
    const isMobileVisible = Boolean(mobileLogoRect && mobileLogoRect.width > 0);
    const activeLogoRect = isMobileVisible ? mobileLogoRect : desktopLogoRect;
    const activeTextEl = isMobileVisible ? mobileCtaTextRef.current : desktopCtaTextRef.current;
    const targetRect = activeTextEl?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect();

    if (!cardRect || !activeLogoRect || activeLogoRect.width === 0 || targetRect.width === 0) {
      onContact(donor);
      return;
    }

    const left = activeLogoRect.left - cardRect.left;
    const top = activeLogoRect.top - cardRect.top;
    const originCenterX = left + activeLogoRect.width / 2;
    const originCenterY = top + activeLogoRect.height / 2;
    const targetCenterX = targetRect.left - cardRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top - cardRect.top + targetRect.height / 2;

    if (impactTimerRef.current !== null) window.clearTimeout(impactTimerRef.current);
    if (launchTimerRef.current !== null) window.clearTimeout(launchTimerRef.current);

    setButtonImpact(false);
    setDropFlight({
      left,
      top,
      width: activeLogoRect.width,
      height: activeLogoRect.height,
      dx: targetCenterX - originCenterX,
      dy: targetCenterY - originCenterY,
      targetX: targetCenterX,
      targetY: targetCenterY,
      rippleRadius: Math.hypot(cardRect.width, cardRect.height) * 1.06,
      key: Date.now(),
    });

    impactTimerRef.current = window.setTimeout(() => {
      setButtonImpact(true);
      impactTimerRef.current = null;
    }, 820);

    launchTimerRef.current = window.setTimeout(() => {
      setDropFlight(null);
      setButtonImpact(false);
      launchTimerRef.current = null;
      onContact(donor);
    }, 1540);
  };

  const compactBatch = useMemo(() => formatCompactBatch(donor.batch), [donor.batch]);
  const mobileNameSizeClass = useMemo(() => {
    const len = donor.fullName.trim().length;
    if (len <= 18) return 'text-[15.5px]';
    if (len <= 23) return 'text-[13.5px]';
    if (len <= 28) return 'text-[12px]';
    return 'text-[11px]';
  }, [donor.fullName]);
  const desktopNameSizeClass = useMemo(() => {
    if (layout === 'list') return 'text-[17px] sm:text-[18.5px]';
    const len = donor.fullName.trim().length;
    if (len <= 17) return 'text-[14.5px] xl:text-[15px]';
    if (len <= 22) return 'text-[13px] xl:text-[13.5px]';
    if (len <= 27) return 'text-[11.5px] xl:text-[12px]';
    return 'text-[10.5px] xl:text-[11px]';
  }, [donor.fullName, layout]);
  const staggerDelay = Math.min(index, 8) * 0.045;

  const entranceProps = disableEntranceAnimation
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.15 },
        transition: {
          duration: 0.4,
          delay: staggerDelay,
          ease: [0.16, 1, 0.3, 1] as const,
        },
      };

  return (
    <motion.div
      ref={cardRef}
      {...entranceProps}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      className={`donor-card-shell font-inter group relative overflow-hidden rounded-[24px] md:rounded-[22px] bg-[#F8F8F6]/88 dark:bg-[#141922]/88 backdrop-blur-[22px] border transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 ${
        buttonImpact
          ? 'border-[#C81E37]/35 dark:border-[#FDA4AF]/30 shadow-[0_22px_50px_-14px_rgba(200,30,55,0.28),0_6px_18px_rgba(121,26,53,0.10)] dark:shadow-[0_22px_48px_-14px_rgba(200,30,55,0.35)]'
          : 'border-white/95 dark:border-white/10 shadow-[0_18px_42px_-16px_rgba(121,26,53,0.16),0_4px_14px_rgba(23,42,44,0.04)] dark:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.65)] hover:shadow-[0_26px_56px_-14px_rgba(225,29,72,0.24),0_10px_24px_rgba(121,26,53,0.10)] dark:hover:shadow-[0_26px_54px_-14px_rgba(244,63,94,0.24)]'
      } ${
        layout === 'list'
          ? 'p-4 md:p-5 sm:p-6'
          : 'p-4 md:p-4 xl:p-[18px]'
      }`}
    >
      {/* Continuous Pink-Red Ambient Edge Glow, Softly Pulsing Neon Border & Shimmering Reflection */}
      <span aria-hidden="true" className="donor-card-ambient-glow" />
      <span aria-hidden="true" className="donor-card-neon-border">
        <span className="donor-card-neon-border-spinner" />
      </span>
      <span aria-hidden="true" className="donor-card-shimmer" />

      {/* Animated Crimson Blood Wave Behind & Below Mobile Profile Picture (md:hidden) */}
      <div
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute -left-2 bottom-0 top-0 w-36 overflow-hidden rounded-l-[24px]"
      >
        {/* Soft Left-Edge Blood Glow */}
        <div
          className="absolute inset-y-2 -left-4 w-20 rounded-full blur-md opacity-80"
          style={{
            background:
              'linear-gradient(180deg, rgba(251, 182, 206, 0.45) 0%, rgba(200, 30, 55, 0.72) 55%, rgba(121, 26, 53, 0.55) 100%)',
          }}
        />
        {/* Undulating Primary Blood Wave Below Avatar */}
        <div className="donor-blood-wave absolute bottom-0 left-0 w-[260px] h-[68px]">
          <svg viewBox="0 0 260 68" preserveAspectRatio="none" className="w-full h-full">
            <defs>
              <linearGradient id={`card-wave-a-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.86" />
                <stop offset="55%" stopColor="#B82143" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#791A35" stopOpacity="0.88" />
              </linearGradient>
            </defs>
            <path
              d="M0 30 Q 32 10, 65 28 T 130 30 T 195 28 T 260 30 L 260 68 L 0 68 Z"
              fill={`url(#card-wave-a-${uid})`}
            />
            <path
              d="M0 31 Q 32 11, 65 29 T 130 31 T 195 29 T 260 31"
              fill="none"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="2"
            />
          </svg>
        </div>
        {/* Secondary Counter-Drifting Translucent Wave */}
        <div className="donor-blood-wave-slow absolute bottom-0 left-0 w-[260px] h-[52px] opacity-65">
          <svg viewBox="0 0 260 52" preserveAspectRatio="none" className="w-full h-full">
            <path
              d="M0 24 Q 32 38, 65 22 T 130 24 T 195 22 T 260 24 L 260 52 L 0 52 Z"
              fill="#880E20"
            />
          </svg>
        </div>
      </div>

      {/* Desktop Signature Left-Edge Translucent Wine-to-Ruby Glass Bleed */}
      <span
        aria-hidden="true"
        className="hidden md:block pointer-events-none absolute -left-3 top-5 bottom-5 w-7 rounded-r-full blur-[2px] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'linear-gradient(180deg, rgba(248, 233, 237, 0.45) 0%, rgba(184, 33, 67, 0.56) 50%, rgba(121, 26, 53, 0.34) 100%)',
        }}
      />

      {/* Crisp Top Rim Specular Edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-20"
      />

      {/* Cursor-Following Specular Spotlight */}
      <span
        ref={spotlightRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{ opacity: hovered ? 1 : 0 }}
      />

      {/* Full Blood Group Logo Falling Into "Request Contact" + Card-Wide Water Ripple Effect */}
      <AnimatePresence>
        {dropFlight && (
          <div
            key={dropFlight.key}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[inherit]"
          >
            {/* 1. Dual Liquid Detach Ripples at Original Logo Slot */}
            <motion.span
              initial={{ scale: 0.65, opacity: 0.8 }}
              animate={{ scale: 1.95, opacity: 0 }}
              transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
              style={{
                left: dropFlight.left,
                top: dropFlight.top,
                width: dropFlight.width,
                height: dropFlight.height,
              }}
              className="absolute rounded-full border border-[#C81E37]/50 bg-[radial-gradient(circle,transparent_42%,rgba(225,29,72,0.20)_72%,transparent_100%)]"
            />
            <motion.span
              initial={{ scale: 0.5, opacity: 0.65 }}
              animate={{ scale: 2.5, opacity: 0 }}
              transition={{ duration: 0.82, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              style={{
                left: dropFlight.left,
                top: dropFlight.top,
                width: dropFlight.width,
                height: dropFlight.height,
              }}
              className="absolute rounded-full border border-white/80 dark:border-white/30"
            />

            {/* 2. Card-Wide Slow-Motion Water Ripple Effect Radiating From Impact Point */}
            {buttonImpact && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
                {/* Soft Surface Refraction Wash Across Card */}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0.28, 0.12, 0] }}
                  transition={{ duration: 0.78, ease: 'easeOut' }}
                  className="absolute inset-0 bg-[radial-gradient(circle_at_75%_85%,rgba(225,29,72,0.24),rgba(255,255,255,0.18)_48%,transparent_78%)]"
                />

                {/* Central Impact Splash Bloom */}
                <motion.span
                  initial={{ scale: 0.12, opacity: 0.95 }}
                  animate={{ scale: 1.85, opacity: 0 }}
                  transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    left: dropFlight.targetX - 78,
                    top: dropFlight.targetY - 78,
                    width: 156,
                    height: 156,
                  }}
                  className="absolute rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.82)_0%,rgba(225,29,72,0.32)_42%,transparent_74%)]"
                />

                {/* Primary Water Crest Wave */}
                <motion.span
                  initial={{ scale: 0.03, opacity: 0 }}
                  animate={{ scale: 1.08, opacity: [0, 0.98, 0.72, 0] }}
                  transition={{
                    duration: 0.86,
                    times: [0, 0.16, 0.56, 1],
                    ease: [0.14, 0.84, 0.28, 1],
                  }}
                  style={{
                    left: dropFlight.targetX - dropFlight.rippleRadius,
                    top: dropFlight.targetY - dropFlight.rippleRadius,
                    width: dropFlight.rippleRadius * 2,
                    height: dropFlight.rippleRadius * 2,
                  }}
                  className="absolute rounded-full bg-[radial-gradient(circle,transparent_53%,rgba(200,30,55,0.20)_62%,rgba(255,255,255,0.82)_68%,rgba(225,29,72,0.16)_72%,transparent_78%)] shadow-[inset_0_0_28px_rgba(255,255,255,0.42)]"
                />

                {/* Secondary Harmonic Water Ripple */}
                <motion.span
                  initial={{ scale: 0.03, opacity: 0 }}
                  animate={{ scale: 1.0, opacity: [0, 0.86, 0.52, 0] }}
                  transition={{
                    duration: 0.84,
                    delay: 0.16,
                    times: [0, 0.18, 0.58, 1],
                    ease: [0.14, 0.84, 0.28, 1],
                  }}
                  style={{
                    left: dropFlight.targetX - dropFlight.rippleRadius,
                    top: dropFlight.targetY - dropFlight.rippleRadius,
                    width: dropFlight.rippleRadius * 2,
                    height: dropFlight.rippleRadius * 2,
                  }}
                  className="absolute rounded-full bg-[radial-gradient(circle,transparent_57%,rgba(184,33,67,0.16)_65%,rgba(255,255,255,0.62)_70%,rgba(200,30,55,0.10)_74%,transparent_79%)]"
                />

                {/* Outer Calm Water Echo */}
                <motion.span
                  initial={{ scale: 0.03, opacity: 0 }}
                  animate={{ scale: 0.92, opacity: [0, 0.7, 0.34, 0] }}
                  transition={{
                    duration: 0.78,
                    delay: 0.3,
                    times: [0, 0.2, 0.62, 1],
                    ease: [0.14, 0.84, 0.28, 1],
                  }}
                  style={{
                    left: dropFlight.targetX - dropFlight.rippleRadius,
                    top: dropFlight.targetY - dropFlight.rippleRadius,
                    width: dropFlight.rippleRadius * 2,
                    height: dropFlight.rippleRadius * 2,
                  }}
                  className="absolute rounded-full bg-[radial-gradient(circle,transparent_61%,rgba(255,255,255,0.50)_70%,rgba(225,29,72,0.11)_74%,transparent_79%)]"
                />
              </div>
            )}

            {/* 3. Trailing Liquid Ribbon Wake + Micro Blood Beads Behind Falling Logo */}
            <motion.div
              initial={{ x: 0, y: 0, scale: 0.88, opacity: 0.42 }}
              animate={{
                x: [0, dropFlight.dx * 0.04, dropFlight.dx * 0.3, dropFlight.dx * 0.7, dropFlight.dx],
                y: [0, -9, dropFlight.dy * 0.14, dropFlight.dy * 0.64, dropFlight.dy],
                scale: [0.88, 1.0, 0.84, 0.58, 0.2],
                opacity: [0.42, 0.38, 0.28, 0.16, 0],
              }}
              transition={{
                duration: 0.88,
                delay: 0.07,
                times: [0, 0.24, 0.5, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                left: dropFlight.left,
                top: dropFlight.top,
                width: dropFlight.width,
                height: dropFlight.height,
              }}
              className="absolute rounded-full bg-[radial-gradient(circle,rgba(225,29,72,0.48)_0%,rgba(184,33,67,0.20)_55%,transparent_78%)] blur-[4px]"
            />
            <motion.span
              initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }}
              animate={{
                x: [0, dropFlight.dx * 0.04, dropFlight.dx * 0.32, dropFlight.dx * 0.72, dropFlight.dx],
                y: [0, -7, dropFlight.dy * 0.15, dropFlight.dy * 0.66, dropFlight.dy],
                scale: [0.25, 0.38, 0.34, 0.24, 0.1],
                opacity: [0, 0.85, 0.78, 0.48, 0],
              }}
              transition={{
                duration: 0.86,
                delay: 0.12,
                times: [0, 0.24, 0.5, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                left: dropFlight.left + dropFlight.width / 2 - 5,
                top: dropFlight.top + dropFlight.height / 2 - 5,
              }}
              className="absolute w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#FF5A6E] to-[#9E1B3A] shadow-[0_2px_8px_rgba(225,29,72,0.5)]"
            />
            <motion.span
              initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
              animate={{
                x: [0, dropFlight.dx * 0.03, dropFlight.dx * 0.28, dropFlight.dx * 0.68, dropFlight.dx],
                y: [0, -5, dropFlight.dy * 0.12, dropFlight.dy * 0.62, dropFlight.dy],
                scale: [0.2, 0.3, 0.26, 0.18, 0.08],
                opacity: [0, 0.72, 0.62, 0.35, 0],
              }}
              transition={{
                duration: 0.86,
                delay: 0.2,
                times: [0, 0.24, 0.5, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                left: dropFlight.left + dropFlight.width / 2 - 3.5,
                top: dropFlight.top + dropFlight.height / 2 - 3.5,
              }}
              className="absolute w-2 h-2 rounded-full bg-gradient-to-br from-[#FDA4AF] to-[#C81E37] shadow-[0_2px_6px_rgba(225,29,72,0.4)]"
            />

            {/* 4. Full 3D Blood Group Droplet Logo Arcing Gracefully Into Request Contact Text */}
            <motion.div
              initial={{
                x: 0,
                y: 0,
                scale: 1,
                rotate: 0,
                opacity: 1,
              }}
              animate={{
                x: [0, dropFlight.dx * 0.05, dropFlight.dx * 0.34, dropFlight.dx * 0.74, dropFlight.dx],
                y: [0, -11, dropFlight.dy * 0.18, dropFlight.dy * 0.68, dropFlight.dy],
                scale: [1, 1.24, 1.14, 0.88, 0.34],
                rotate: [0, -11, -5, 7, 0],
                opacity: [1, 1, 1, 0.98, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 0.88,
                times: [0, 0.24, 0.5, 0.8, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                left: dropFlight.left,
                top: dropFlight.top,
                width: dropFlight.width,
                height: dropFlight.height,
              }}
              className="absolute flex items-center justify-center origin-center"
            >
              <span className="absolute -inset-1.5 rounded-full bg-[radial-gradient(circle,rgba(254,205,211,0.82)_0%,rgba(244,63,94,0.42)_55%,transparent_78%)] blur-md" />
              <svg
                viewBox="0 0 64 78"
                className="relative w-full h-full drop-shadow-[0_10px_20px_rgba(153,0,16,0.55)]"
              >
                <defs>
                  <radialGradient id={`fly-donor-drop-${uid}`} cx="30%" cy="32%" r="72%">
                    <stop offset="0%" stopColor="#FF2E43" />
                    <stop offset="32%" stopColor="#E10018" />
                    <stop offset="68%" stopColor="#9E0010" />
                    <stop offset="100%" stopColor="#520007" />
                  </radialGradient>
                  <linearGradient id={`fly-donor-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FF8A95" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#5E0009" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                <path
                  d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z"
                  fill={`url(#fly-donor-drop-${uid})`}
                  stroke={`url(#fly-donor-rim-${uid})`}
                  strokeWidth="1.2"
                />
                <path
                  d="M24 14C17.5 24 12.5 34 11 44"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.88"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <path
                  d="M47 55C44 62 39 66.5 33 69"
                  fill="none"
                  stroke="#FECDD3"
                  strokeOpacity="0.58"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <span
                className={`font-jakarta absolute pt-4 font-extrabold tracking-tight text-white tabular-nums drop-shadow-[0_2px_4px_rgba(69,0,8,0.68)] ${
                  donor.bloodGroup.length >= 3 ? 'text-[13px]' : 'text-[16px]'
                }`}
              >
                {donor.bloodGroup}
              </span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dedicated Mobile Donor Card Presentation (md:hidden) */}
      <div className="md:hidden relative z-10 flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          {/* Avatar with Pro Animated Lighting Ring for Verified Members Only */}
          <button
            type="button"
            onClick={() => onSelect(donor)}
            aria-label={`View ${donor.fullName} profile`}
            className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[#791A35] focus-visible:outline-offset-2"
          >
            {donor.isVerifiedDonor ? (
              <div className="donor-avatar-breath relative transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95">
                <span aria-hidden="true" className="verified-pro-aura">
                  <span className="verified-pro-ring-spinner" />
                </span>
                <div className="verified-pro-ring shadow-[0_0_18px_rgba(66,133,244,0.42)]">
                  <span aria-hidden="true" className="verified-pro-ring-spinner" />
                  <DonorAvatar
                    src={donor.avatarUrl}
                    name={donor.fullName}
                    className="relative z-10 w-[58px] h-[58px] rounded-full border-2 border-white dark:border-[#141922]"
                    textClassName="text-base"
                  />
                </div>
              </div>
            ) : (
              <div className="donor-avatar-breath rounded-full p-[1.5px] bg-white/80 dark:bg-white/15 shadow-sm">
                <DonorAvatar
                  src={donor.avatarUrl}
                  name={donor.fullName}
                  className="w-[58px] h-[58px] rounded-full border-2 border-white dark:border-[#141922]"
                  textClassName="text-base"
                />
              </div>
            )}

            {/* Bottom-Right Availability Breathing Indicator */}
            <span
              aria-hidden="true"
              className={`absolute bottom-0.5 right-0.5 z-20 w-4 h-4 rounded-full border-2 border-white dark:border-[#141922] shadow-sm flex items-center justify-center ${
                isAvailable
                  ? 'bg-[#10B981]'
                  : isCooldown
                  ? 'bg-[#F59E0B]'
                  : 'bg-slate-400'
              }`}
            >
              {isAvailable && (
                <>
                  <span className="donor-avail-halo" />
                  <span className="relative w-full h-full rounded-full bg-[#10B981] animate-breathing-dot" />
                </>
              )}
            </span>
          </button>

          {/* Identity + Tightly Stacked Batch/Donation (Left) & Blood Droplet + Status (Right) */}
          <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 flex flex-col gap-0.5">
              {/* Single-line Full Name + Tick on the right */}
              <button
                type="button"
                onClick={() => onSelect(donor)}
                className="min-w-0 w-full flex items-center gap-1 overflow-x-auto no-scrollbar text-left rounded-lg focus-visible:outline-2 focus-visible:outline-[#791A35] focus-visible:outline-offset-2"
              >
                <h3
                  className={`font-jakarta font-bold whitespace-nowrap leading-none tracking-tight text-[#172A2C] dark:text-white ${mobileNameSizeClass}`}
                >
                  {donor.fullName}
                </h3>
                {donor.isVerifiedDonor ? (
                  <svg
                    viewBox="0 0 24 24"
                    aria-label="Verified Donor"
                    role="img"
                    className="w-[16px] h-[16px] shrink-0 text-[#3B82F6] drop-shadow-[0_1px_3px_rgba(59,130,246,0.35)]"
                  >
                    <title>Verified Donor</title>
                    <path
                      fill="currentColor"
                      d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                    />
                    <path
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.8 12.2L11 14.4L15.6 9.8"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    aria-label="Registered Member"
                    role="img"
                    className="w-[16px] h-[16px] shrink-0 drop-shadow-[0_1px_2px_rgba(15,23,42,0.12)]"
                  >
                    <title>Registered Member</title>
                    <path
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                      d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                    />
                    <path
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.8 12.2L11 14.4L15.6 9.8"
                    />
                  </svg>
                )}
              </button>

              {/* Stacked Batch & Donation Count Compressed Below Name */}
              <button
                type="button"
                onClick={() => onSelect(donor)}
                className="min-w-0 flex flex-col items-start gap-0.5 text-[11.5px] leading-tight text-[#374151] dark:text-[#D4D8D5] text-left"
              >
                <span className="inline-flex items-center gap-1 shrink-0 font-jakarta font-semibold tracking-tight">
                  <GraduationCap className="w-3 h-3 text-[#4B5563] dark:text-[#9BA6A3] shrink-0" />
                  <span>{compactBatch}</span>
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums shrink-0 whitespace-nowrap font-semibold text-[#C81E37] dark:text-[#FDA4AF]">
                  <Droplet className="w-3 h-3 text-[#C81E37] fill-[#C81E37] shrink-0" />
                  <span>
                    {donor.donationCount} {donor.donationCount === 1 ? 'donation' : 'donations'}
                  </span>
                </span>
              </button>
            </div>

            {/* Right Stack: Blood Droplet + Status Pill */}
            <div className="shrink-0 flex flex-col items-end gap-1">

              <button
                type="button"
                onClick={() => onSelect(donor)}
                aria-label={`View ${donor.fullName} profile`}
                className="flex items-center gap-0.5 shrink-0 focus-visible:outline-2 focus-visible:outline-[#791A35] rounded-xl"
              >
                <div
                  ref={mobileLogoRef}
                  className={`relative transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    dropFlight
                      ? 'opacity-15 scale-75 blur-[1px]'
                      : 'group-hover:scale-105'
                  }`}
                >
                  <span aria-hidden="true" className="blood-orb-aura opacity-75" />
                  <div className="relative w-[54px] h-[54px] flex items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,rgba(255,244,246,0.94)_0%,rgba(255,220,226,0.8)_58%,rgba(252,186,198,0.74)_100%)] dark:bg-[radial-gradient(circle_at_35%_28%,rgba(255,214,220,0.24)_0%,rgba(244,63,94,0.22)_65%,rgba(136,19,55,0.34)_100%)] border border-[#FDA4AF]/45 dark:border-[#FDA4AF]/25 shadow-[0_4px_14px_-2px_rgba(244,63,94,0.24),inset_0_2px_6px_rgba(255,255,255,0.9),inset_0_-2px_6px_rgba(244,63,94,0.18)] backdrop-blur-sm"
                    />
                    <div className={`relative z-10 -translate-y-1 flex items-center justify-center ${dropFlight ? '' : 'donor-droplet-float'}`}>
                      <svg
                        viewBox="0 0 64 78"
                        aria-hidden="true"
                        className="relative w-[46px] h-[56px] drop-shadow-[0_6px_12px_rgba(128,0,12,0.45)]"
                      >
                        <defs>
                          <radialGradient id={`m-donor-drop-${uid}`} cx="30%" cy="32%" r="72%">
                            <stop offset="0%" stopColor="#FF2E43" />
                            <stop offset="32%" stopColor="#E10018" />
                            <stop offset="68%" stopColor="#9E0010" />
                            <stop offset="100%" stopColor="#520007" />
                          </radialGradient>
                          <linearGradient id={`m-donor-wave-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#C80014" stopOpacity="0.62" />
                            <stop offset="55%" stopColor="#8A000C" stopOpacity="0.72" />
                            <stop offset="100%" stopColor="#4A0006" stopOpacity="0.85" />
                          </linearGradient>
                          <linearGradient id={`m-donor-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FF8A95" stopOpacity="0.85" />
                            <stop offset="100%" stopColor="#5E0009" stopOpacity="0.9" />
                          </linearGradient>
                          <clipPath id={`m-donor-clip-${uid}`}>
                            <path d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z" />
                          </clipPath>
                        </defs>
                        <g clipPath={`url(#m-donor-clip-${uid})`}>
                          <path
                            d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z"
                            fill={`url(#m-donor-drop-${uid})`}
                          />
                          <g>
                            <animateTransform
                              attributeName="transform"
                              type="translate"
                              from="-64 0"
                              to="0 0"
                              dur="3.4s"
                              repeatCount="indefinite"
                            />
                            <path
                              d="M0 44 Q 16 37, 32 44 T 64 44 T 96 44 T 128 44 L 128 78 L 0 78 Z"
                              fill="#450006"
                              fillOpacity="0.48"
                            />
                          </g>
                          <g>
                            <animateTransform
                              attributeName="transform"
                              type="translate"
                              from="0 0"
                              to="-64 0"
                              dur="2.3s"
                              repeatCount="indefinite"
                            />
                            <path
                              d="M0 41 Q 16 34, 32 41 T 64 41 T 96 41 T 128 41 L 128 78 L 0 78 Z"
                              fill={`url(#m-donor-wave-${uid})`}
                            />
                            <path
                              d="M0 41 Q 16 34, 32 41 T 64 41 T 96 41 T 128 41"
                              fill="none"
                              stroke="rgba(255, 190, 198, 0.36)"
                              strokeWidth="1.4"
                            />
                          </g>
                        </g>
                        <path
                          d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z"
                          fill="none"
                          stroke={`url(#m-donor-rim-${uid})`}
                          strokeWidth="1.2"
                        />
                        <path
                          d="M24 14C17.5 24 12.5 34 11 44"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeOpacity="0.28"
                          strokeWidth="5.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M24 14C17.5 24 12.5 34 11 44"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeOpacity="0.9"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M47 55C44 62 39 66.5 33 69"
                          fill="none"
                          stroke="#FECDD3"
                          strokeOpacity="0.62"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span
                        className={`font-jakarta absolute pt-4 font-extrabold tracking-tight text-white tabular-nums drop-shadow-[0_2px_4px_rgba(69,0,8,0.65)] ${
                          donor.bloodGroup.length >= 3 ? 'text-[13px]' : 'text-[16px]'
                        }`}
                      >
                        {donor.bloodGroup}
                      </span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#6B7280] dark:text-[#9BA6A3] transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              {isAvailable ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] text-[10.5px] font-semibold whitespace-nowrap shrink-0 shadow-2xs">
                  <span className="relative inline-flex items-center justify-center w-1.5 h-1.5" aria-hidden="true">
                    <span className="donor-avail-halo" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-breathing-dot" />
                  </span>
                  Available
                </span>
              ) : isCooldown ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFEDD5] border border-[#FED7AA] text-[#C2410C] text-[10.5px] font-semibold whitespace-nowrap shrink-0 shadow-2xs">
                  <Clock className="w-2.5 h-2.5 text-[#EA580C]" aria-hidden="true" />
                  Cooldown
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" aria-hidden="true" />
                  Paused
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Bottom Pill Action Buttons — Totally Transparent Liquid Glass */}
        <div className="flex items-center gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={() => onSelect(donor)}
            className="group/btn relative overflow-hidden flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 hover:bg-white/22 dark:bg-white/[0.05] dark:hover:bg-white/[0.11] backdrop-blur-md border border-white/65 dark:border-white/20 px-3.5 py-2 text-[12.5px] font-bold text-[#000000] dark:text-white shadow-[0_8px_20px_-8px_rgba(121,26,53,0.16),inset_0_1px_1px_rgba(255,255,255,0.82)] dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] whitespace-nowrap"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/35 to-transparent"
            />
            <span
              aria-hidden="true"
              className="donor-btn-sweep group-hover/btn:translate-x-[260%] group-hover/btn:opacity-100"
            />
            <UserRound className="relative z-10 w-3.5 h-3.5 text-[#000000] dark:text-[#E5E7EB]" />
            <span className="relative z-10">View Profile</span>
            <ArrowRight className="relative z-10 w-3.5 h-3.5 text-[#000000] dark:text-[#E5E7EB] transition-transform duration-200 group-hover/btn:translate-x-1" />
          </button>

          {onContact && (
            <motion.button
              type="button"
              onClick={handleContactClick}
              animate={
                buttonImpact
                  ? { scale: [1, 0.92, 1.045, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className={`group/cta relative overflow-hidden flex-[1.18] min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full backdrop-blur-md px-3.5 py-2 text-[12.5px] font-bold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] whitespace-nowrap ${
                contactSent
                  ? 'bg-[#B82143]/12 dark:bg-[#791A35]/24 border border-[#B82143]/40 text-[#000000] dark:text-[#FDA4AF] shadow-[0_6px_16px_-6px_rgba(121,26,53,0.18),inset_0_1px_1px_rgba(255,255,255,0.45)]'
                  : 'bg-gradient-to-b from-[#E11D48]/34 via-[#B82143]/42 to-[#791A35]/48 hover:from-[#E11D48]/44 hover:via-[#C8264C]/52 hover:to-[#791A35]/58 border border-white/50 dark:border-[#FDA4AF]/35 text-[#000000] dark:text-white shadow-[0_10px_24px_-6px_rgba(184,33,67,0.32),inset_0_1px_1px_rgba(255,255,255,0.62),inset_0_-1px_4px_rgba(121,26,53,0.22)]'
              }`}
            >
              {!contactSent && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/32 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="donor-btn-sweep donor-btn-sweep-auto group-hover/cta:translate-x-[260%] group-hover/cta:opacity-100"
                  />
                </>
              )}
              {/* Luminous Absorption Ripple + Specular Sheen Inside Button on Logo Landing */}
              {buttonImpact && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 0.2, opacity: 0.92 }}
                    animate={{ scale: 2.35, opacity: 0 }}
                    transition={{ duration: 0.54, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 m-auto w-20 h-20 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.72)_0%,rgba(255,90,110,0.42)_48%,transparent_75%)]"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: '-120%', opacity: 0.85 }}
                    animate={{ x: '160%', opacity: 0 }}
                    transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  />
                </>
              )}
              {contactSent ? (
                <>
                  <CheckCircle2 className="relative z-10 w-3.5 h-3.5 shrink-0" />
                  <span className="relative z-10">Request Sent</span>
                </>
              ) : (
                <>
                  <PhoneCall className="relative z-10 w-3.5 h-3.5 shrink-0" />
                  <span
                    ref={mobileCtaTextRef}
                    className={`relative z-10 transition-all duration-200 ${
                      buttonImpact ? 'drop-shadow-[0_0_10px_rgba(255,255,255,0.95)]' : ''
                    }`}
                  >
                    Request Contact
                  </span>
                </>
              )}
            </motion.button>
          )}
        </div>
      </div>

      {/* Desktop / Tablet 4-Column & List Wrapper (hidden md:flex) */}
      <div
        className={`hidden md:flex flex-col justify-between h-full ${
          layout === 'list' ? 'sm:flex-row sm:items-center sm:gap-6' : 'gap-3'
        }`}
      >
      {/* Main Content Wrapper (List mode keeps identity + telemetry stacked nicely) */}
      <div className={layout === 'list' ? 'relative z-10 flex-1 space-y-3 min-w-0' : 'relative z-10 space-y-3'}>
        {/* Top Row: Secondary Avatar + Single-line Name & Tick + 3D Rotating Blood Droplet & Compact Batch/Status */}
        <div className="flex items-center gap-2.5">
          {/* Secondary Circular Avatar: Animated Pro Lighting Ring for Verified Members Only */}
          <button
            type="button"
            onClick={() => onSelect(donor)}
            aria-label={`View ${donor.fullName} profile`}
            className="relative shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-[#791A35] focus-visible:outline-offset-2"
          >
            {donor.isVerifiedDonor ? (
              <div className="donor-avatar-breath relative transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]">
                <span aria-hidden="true" className="verified-pro-aura">
                  <span className="verified-pro-ring-spinner" />
                </span>
                <div className="verified-pro-ring shadow-[0_0_16px_rgba(66,133,244,0.38)]">
                  <span aria-hidden="true" className="verified-pro-ring-spinner" />
                  <DonorAvatar
                    src={donor.avatarUrl}
                    name={donor.fullName}
                    className={`relative z-10 rounded-full border-2 border-white dark:border-[#141922] ${
                      layout === 'list'
                        ? 'w-[52px] h-[52px] sm:w-[56px] sm:h-[56px]'
                        : 'w-11 h-11 xl:w-12 xl:h-12'
                    }`}
                    textClassName="text-xs xl:text-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="donor-avatar-breath rounded-full p-[1.5px] bg-black/10 dark:bg-white/15 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                <DonorAvatar
                  src={donor.avatarUrl}
                  name={donor.fullName}
                  className={`rounded-full border-2 border-white dark:border-[#141922] ${
                    layout === 'list'
                      ? 'w-[52px] h-[52px] sm:w-[56px] sm:h-[56px]'
                      : 'w-11 h-11 xl:w-12 xl:h-12'
                  }`}
                  textClassName="text-xs xl:text-sm"
                />
              </div>
            )}
            <span
              aria-hidden="true"
              className={`absolute bottom-0 right-0 z-20 rounded-full border-2 border-white dark:border-[#141922] shadow-2xs flex items-center justify-center ${
                layout === 'list' ? 'w-3.5 h-3.5' : 'w-3 h-3'
              } ${
                isAvailable
                  ? 'bg-[#10B981]'
                  : isCooldown
                  ? 'bg-[#F59E0B]'
                  : 'bg-slate-400'
              }`}
            >
              {isAvailable && (
                <>
                  <span className="donor-avail-halo" />
                  <span className="relative w-full h-full rounded-full bg-[#10B981] animate-breathing-dot" />
                </>
              )}
            </span>
          </button>

          {/* Identity, Verified Tick & Compressed Batch/Donation (Left) + Blood Droplet & Status (Right) */}
          <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => onSelect(donor)}
                className="min-w-0 w-full flex items-center gap-1 overflow-x-auto no-scrollbar text-left rounded-lg focus-visible:outline-2 focus-visible:outline-[#791A35] focus-visible:outline-offset-2"
              >
                <h3
                  className={`font-jakarta font-bold whitespace-nowrap leading-none tracking-tight text-[#172A2C] dark:text-white transition-colors duration-200 group-hover:text-[#791A35] dark:group-hover:text-[#FDA4AF] ${desktopNameSizeClass}`}
                >
                  {donor.fullName}
                </h3>
                {donor.isVerifiedDonor ? (
                  <svg
                    viewBox="0 0 24 24"
                    aria-label="Verified Donor"
                    role="img"
                    className="w-[16px] h-[16px] shrink-0 text-[#3B82F6] drop-shadow-[0_1px_3px_rgba(59,130,246,0.35)]"
                  >
                    <title>Verified Donor</title>
                    <path
                      fill="currentColor"
                      d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                    />
                    <path
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.8 12.2L11 14.4L15.6 9.8"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    aria-label="Registered Member"
                    role="img"
                    className="w-[16px] h-[16px] shrink-0 drop-shadow-[0_1px_2px_rgba(15,23,42,0.12)]"
                  >
                    <title>Registered Member</title>
                    <path
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                      d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                    />
                    <path
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8.8 12.2L11 14.4L15.6 9.8"
                    />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelect(donor)}
                className={`text-[#172A2C]/85 dark:text-[#D4D8D5] flex flex-col items-start gap-0.5 min-w-0 leading-tight text-left ${
                  layout === 'list' ? 'text-[12px]' : 'text-[11px] xl:text-[11.5px]'
                }`}
              >
                <span className="inline-flex items-center gap-1 shrink-0 font-medium">
                  <GraduationCap className="w-3 h-3 text-[#172A2C]/70 dark:text-[#9BA6A3] shrink-0" />
                  <span>{compactBatch}</span>
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums shrink-0 whitespace-nowrap font-semibold text-[#791A35] dark:text-[#FDA4AF]">
                  <Droplet className="w-3 h-3 text-[#B82143] fill-[#B82143] shrink-0" />
                  <span>
                    {donor.donationCount} {donor.donationCount === 1 ? 'donation' : 'donations'}
                  </span>
                </span>
              </button>
            </div>

            <div className="shrink-0 flex flex-col items-end gap-1">

              {/* Top-Right Large Luminous Bloody Wave Droplet Inside Glowing Round Circle */}
              <div
                ref={desktopLogoRef}
                className={`relative shrink-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  dropFlight
                    ? 'opacity-15 scale-75 blur-[1px]'
                    : 'group-hover:scale-105'
                }`}
              >
                <span aria-hidden="true" className="blood-orb-aura opacity-75" />
                <div
                  className={`relative flex items-center justify-center ${
                    layout === 'list' ? 'w-16 h-16 sm:w-[68px] sm:h-[68px]' : 'w-[54px] h-[54px] xl:w-[58px] xl:h-[58px]'
                  }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_28%,rgba(255,244,246,0.94)_0%,rgba(255,220,226,0.8)_58%,rgba(252,186,198,0.74)_100%)] dark:bg-[radial-gradient(circle_at_35%_28%,rgba(255,214,220,0.24)_0%,rgba(244,63,94,0.22)_65%,rgba(136,19,55,0.34)_100%)] border border-[#FDA4AF]/45 dark:border-[#FDA4AF]/25 shadow-[0_4px_14px_-2px_rgba(244,63,94,0.24),inset_0_2px_6px_rgba(255,255,255,0.9),inset_0_-2px_6px_rgba(244,63,94,0.18)] backdrop-blur-sm"
                  />
                  <div className={`relative z-10 -translate-y-1 flex items-center justify-center ${dropFlight ? '' : 'donor-droplet-float'}`}>
                    <svg
                      viewBox="0 0 64 78"
                      aria-hidden="true"
                      className={`relative drop-shadow-[0_6px_12px_rgba(128,0,12,0.45)] ${
                        layout === 'list' ? 'w-[54px] h-[66px] sm:w-[58px] sm:h-[70px]' : 'w-[46px] h-[56px] xl:w-[50px] xl:h-[60px]'
                      }`}
                    >
                      <defs>
                        <radialGradient id={`donor-drop-${uid}`} cx="30%" cy="32%" r="72%">
                          <stop offset="0%" stopColor="#FF2E43" />
                          <stop offset="32%" stopColor="#E10018" />
                          <stop offset="68%" stopColor="#9E0010" />
                          <stop offset="100%" stopColor="#520007" />
                        </radialGradient>
                        <linearGradient id={`donor-wave-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#C80014" stopOpacity="0.62" />
                          <stop offset="55%" stopColor="#8A000C" stopOpacity="0.72" />
                          <stop offset="100%" stopColor="#4A0006" stopOpacity="0.85" />
                        </linearGradient>
                        <linearGradient id={`donor-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FF8A95" stopOpacity="0.85" />
                          <stop offset="100%" stopColor="#5E0009" stopOpacity="0.9" />
                        </linearGradient>
                        <clipPath id={`donor-clip-${uid}`}>
                          <path d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z" />
                        </clipPath>
                      </defs>
                      <g clipPath={`url(#donor-clip-${uid})`}>
                        <path
                          d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z"
                          fill={`url(#donor-drop-${uid})`}
                        />
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="translate"
                            from="-64 0"
                            to="0 0"
                            dur="3.4s"
                            repeatCount="indefinite"
                          />
                          <path
                            d="M0 44 Q 16 37, 32 44 T 64 44 T 96 44 T 128 44 L 128 78 L 0 78 Z"
                            fill="#450006"
                            fillOpacity="0.48"
                          />
                        </g>
                        <g>
                          <animateTransform
                            attributeName="transform"
                            type="translate"
                            from="0 0"
                            to="-64 0"
                            dur="2.3s"
                            repeatCount="indefinite"
                          />
                          <path
                            d="M0 41 Q 16 34, 32 41 T 64 41 T 96 41 T 128 41 L 128 78 L 0 78 Z"
                            fill={`url(#donor-wave-${uid})`}
                          />
                          <path
                            d="M0 41 Q 16 34, 32 41 T 64 41 T 96 41 T 128 41"
                            fill="none"
                            stroke="rgba(255, 190, 198, 0.36)"
                            strokeWidth="1.4"
                          />
                        </g>
                      </g>
                      <path
                        d="M32 1.5C29 8.5 11.5 29.5 6.5 44.5C3 57.5 14.5 74.5 32 74.5C49.5 74.5 61 57.5 57.5 44.5C52.5 29.5 35 8.5 32 1.5Z"
                        fill="none"
                        stroke={`url(#donor-rim-${uid})`}
                        strokeWidth="1.2"
                      />
                      <path
                        d="M24 14C17.5 24 12.5 34 11 44"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.28"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M24 14C17.5 24 12.5 34 11 44"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.9"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M47 55C44 62 39 66.5 33 69"
                        fill="none"
                        stroke="#FECDD3"
                        strokeOpacity="0.62"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                    </svg>
                    <span
                      className={`font-jakarta absolute pt-4 font-extrabold tracking-tight text-white tabular-nums drop-shadow-[0_2px_4px_rgba(69,0,8,0.65)] ${
                        layout === 'list'
                          ? donor.bloodGroup.length >= 3
                            ? 'text-[15.5px] sm:text-[16.5px] pt-4.5'
                            : 'text-[19px] sm:text-[20px] pt-4.5'
                          : donor.bloodGroup.length >= 3
                          ? 'text-[13px] xl:text-[14px]'
                          : 'text-[16px] xl:text-[17px]'
                      }`}
                    >
                      {donor.bloodGroup}
                    </span>
                  </div>
                </div>
              </div>

              {isAvailable ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] text-[10px] xl:text-[10.5px] font-semibold whitespace-nowrap shrink-0 shadow-2xs">
                  <span className="relative inline-flex items-center justify-center w-1.5 h-1.5" aria-hidden="true">
                    <span className="donor-avail-halo" />
                    <span className="relative w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-breathing-dot" />
                  </span>
                  Available
                </span>
              ) : isCooldown ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFEDD5] border border-[#FED7AA] text-[#C2410C] text-[10px] xl:text-[10.5px] font-semibold whitespace-nowrap shrink-0 shadow-2xs">
                  <Clock className="w-2.5 h-2.5 text-[#EA580C]" aria-hidden="true" />
                  Cooldown
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-[10px] xl:text-[10.5px] font-semibold whitespace-nowrap shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" aria-hidden="true" />
                  Paused
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Data-Driven Trust, Eligibility & Contribution Strip */}
        <div
          className={`grid grid-cols-3 rounded-2xl bg-white/34 dark:bg-white/[0.04] backdrop-blur-md border border-white/65 dark:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)] dark:shadow-none ${
            layout === 'list' ? 'gap-2 px-3 py-2' : 'gap-1.5 px-2.5 py-2'
          }`}
        >
          <div className="min-w-0" title="Health Status">
            <span className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.03em] text-[#172A2C]/60 dark:text-[#9BA6A3]">
              <HeartPulse className="w-2.5 h-2.5 text-[#B82143] shrink-0" />
              <span className="truncate">{layout === 'list' ? 'Health Status' : 'Health'}</span>
            </span>
            <p className="mt-0.5 text-[11px] xl:text-[11.5px] font-semibold text-[#172A2C] dark:text-white truncate tabular-nums">
              {healthLabel}
            </p>
          </div>

          <div
            className="min-w-0 border-l border-[#172A2C]/10 dark:border-white/10 pl-2"
            title="Last Donation"
          >
            <span className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.03em] text-[#172A2C]/60 dark:text-[#9BA6A3]">
              <CalendarCheck2 className="w-2.5 h-2.5 text-[#791A35] dark:text-[#FDA4AF] shrink-0" />
              <span className="truncate">{layout === 'list' ? 'Last Donation' : 'Last Gift'}</span>
            </span>
            <p
              className="mt-0.5 text-[11px] xl:text-[11.5px] font-semibold text-[#172A2C] dark:text-white truncate tabular-nums"
              title={nextEligibleHint || lastDonationLabel}
            >
              {lastDonationLabel}
            </p>
          </div>

          <div
            className="min-w-0 border-l border-[#172A2C]/10 dark:border-white/10 pl-2"
            title="Lifesaver Score"
          >
            <span className="flex items-center gap-1 text-[9.5px] font-semibold uppercase tracking-[0.03em] text-[#172A2C]/60 dark:text-[#9BA6A3]">
              <Award className="w-2.5 h-2.5 text-[#B82143] shrink-0" />
              <span className="truncate">Lifesaver</span>
            </span>
            <p className="mt-0.5 text-[11px] xl:text-[11.5px] font-bold text-[#791A35] dark:text-[#FDA4AF] truncate tabular-nums">
              {lifesaverScore.toLocaleString()} pts
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Pill Action Buttons — Totally Transparent Liquid Glass */}
      <div
        className={`relative z-10 flex items-center ${
          layout === 'list' ? 'gap-3 sm:w-[310px] shrink-0' : 'gap-2 pt-0.5'
        }`}
      >
          <button
            type="button"
            onClick={() => onSelect(donor)}
            className={`group/btn relative overflow-hidden flex-1 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/22 dark:bg-white/[0.05] dark:hover:bg-white/[0.11] backdrop-blur-md border border-white/65 dark:border-white/20 font-bold text-[#000000] dark:text-white shadow-[0_8px_20px_-8px_rgba(121,26,53,0.16),inset_0_1px_1px_rgba(255,255,255,0.82)] dark:shadow-[0_8px_20px_-8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-white/85 active:scale-[0.96] whitespace-nowrap ${
              layout === 'list'
                ? 'min-h-[42px] gap-2 px-4 py-2.5 text-[13px]'
                : 'min-h-[38px] gap-1.5 px-2.5 xl:px-3 py-2 text-[11.5px] xl:text-[12px]'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/35 to-transparent"
            />
            <span
              aria-hidden="true"
              className="donor-btn-sweep group-hover/btn:translate-x-[260%] group-hover/btn:opacity-100"
            />
            <UserRound
              className={`relative z-10 text-[#000000] dark:text-[#E5E7EB] shrink-0 ${
                layout === 'list' ? 'w-3.5 h-3.5' : 'w-3 h-3 lg:hidden xl:inline-block'
              }`}
            />
            <span className="relative z-10">
              <span className={layout === 'list' ? '' : 'sm:inline lg:hidden xl:inline'}>View </span>
              Profile
            </span>
            <ArrowRight className="relative z-10 w-3 h-3 xl:w-3.5 xl:h-3.5 text-[#000000] dark:text-[#E5E7EB] shrink-0 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </button>

          {onContact && (
            <motion.button
              type="button"
              onClick={handleContactClick}
              animate={
                buttonImpact
                  ? { scale: [1, 0.92, 1.045, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className={`group/cta relative overflow-hidden inline-flex items-center justify-center rounded-full backdrop-blur-md font-bold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.96] whitespace-nowrap ${
                layout === 'list'
                  ? 'flex-1 min-h-[42px] gap-2 px-4 py-2.5 text-[13px]'
                  : 'flex-[1.2] min-h-[38px] gap-1.5 px-2.5 xl:px-3 py-2 text-[11.5px] xl:text-[12px]'
              } ${
                contactSent
                  ? 'bg-[#B82143]/12 dark:bg-[#791A35]/24 border border-[#B82143]/40 text-[#000000] dark:text-[#FDA4AF] shadow-[0_6px_16px_-6px_rgba(121,26,53,0.18),inset_0_1px_1px_rgba(255,255,255,0.45)]'
                  : 'bg-gradient-to-b from-[#E11D48]/34 via-[#B82143]/42 to-[#791A35]/48 hover:from-[#E11D48]/44 hover:via-[#C8264C]/52 hover:to-[#791A35]/58 border border-white/50 dark:border-[#FDA4AF]/35 text-[#000000] dark:text-white shadow-[0_10px_24px_-6px_rgba(184,33,67,0.32),inset_0_1px_1px_rgba(255,255,255,0.62),inset_0_-1px_4px_rgba(121,26,53,0.22)] hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-6px_rgba(184,33,67,0.44)]'
              }`}
            >
              {!contactSent && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-0 h-1/2 rounded-full bg-gradient-to-b from-white/32 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="donor-btn-sweep donor-btn-sweep-auto group-hover/cta:translate-x-[260%] group-hover/cta:opacity-100"
                  />
                </>
              )}
            {/* Luminous Absorption Ripple + Specular Sheen Inside Button on Logo Landing */}
            {buttonImpact && (
              <>
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.2, opacity: 0.92 }}
                  animate={{ scale: 2.35, opacity: 0 }}
                  transition={{ duration: 0.54, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 m-auto w-20 h-20 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.72)_0%,rgba(255,90,110,0.42)_48%,transparent_75%)]"
                />
                <motion.span
                  aria-hidden="true"
                  initial={{ x: '-120%', opacity: 0.85 }}
                  animate={{ x: '160%', opacity: 0 }}
                  transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />
              </>
            )}
            {contactSent ? (
              <>
                <CheckCircle2 className="relative z-10 w-3.5 h-3.5 shrink-0" />
                <span className="relative z-10">Request Sent</span>
              </>
            ) : (
              <>
                <PhoneCall className="relative z-10 w-3 h-3 xl:w-3.5 xl:h-3.5 shrink-0" />
                <span
                  ref={desktopCtaTextRef}
                  className={`relative z-10 transition-all duration-200 ${
                    buttonImpact ? 'drop-shadow-[0_0_10px_rgba(255,255,255,0.95)]' : ''
                  }`}
                >
                  Request
                  <span className={layout === 'list' ? '' : 'sm:inline lg:hidden xl:inline'}>
                    {' '}
                    Contact
                  </span>
                </span>
                <ArrowRight className="relative z-10 w-3 h-3 xl:w-3.5 xl:h-3.5 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-1" />
              </>
            )}
          </motion.button>
        )}
      </div>
      </div>
    </motion.div>
  );
};
