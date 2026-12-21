import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
import {
  Search,
  Droplet,
  GraduationCap,
  ArrowUpDown,
  Users,
  Heart,
  LayoutGrid,
  List,
  SlidersHorizontal,
  X,
  Home,
  ShieldCheck,
  UserRound,
  ChevronDown,
  Check,
  Clock,
} from 'lucide-react';
import { BloodGroup, Donor } from '../../types';
import {
  BLOOD_GROUPS,
  formatCompactBatch,
  getCompatibleDonorsFor,
  isBloodCompatible,
} from '../../utils/bloodUtils';
import { Button, DonorCard, DonorCardSkeleton, EmptyState } from '../ui';

interface FindBloodViewProps {
  donors?: Donor[];
  isLoading?: boolean;
  initialBloodGroup?: BloodGroup | 'ALL';
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  onSelectDonor: (donor: Donor) => void;
  onRequestBlood: () => void;
  onOpenContactModal?: (donor: Donor) => void;
  contactedDonorIds?: string[];
  onNavigate?: (tab: string) => void;
}

const DONOR_ENTRANCE_EASE = [0.16, 1, 0.3, 1] as const;
const MAX_STAGGER_INDEX = 10;

interface CardStaggerMeta {
  index: number;
  viewMode: 'grid' | 'list';
  reduced: boolean;
}

const donorGridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.18,
      ease: DONOR_ENTRANCE_EASE,
    },
  },
};

const donorCardItemVariants: Variants = {
  hidden: ({ viewMode, reduced }: CardStaggerMeta) =>
    reduced
      ? { opacity: 0 }
      : viewMode === 'list'
        ? { opacity: 0, y: 16, x: -8, scale: 0.99 }
        : { opacity: 0, y: 22, scale: 0.96 },
  visible: ({ index, viewMode, reduced }: CardStaggerMeta) => {
    if (reduced) {
      return {
        opacity: 1,
        transition: { duration: 0.15, ease: 'easeOut' },
      };
    }
    const cappedIndex = Math.min(index, MAX_STAGGER_INDEX);
    const staggerStep = viewMode === 'list' ? 0.045 : 0.055;
    const baseDelay = 0.04;
    return {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      transition: {
        duration: viewMode === 'list' ? 0.42 : 0.48,
        delay: baseDelay + cappedIndex * staggerStep,
        ease: DONOR_ENTRANCE_EASE,
      },
    };
  },
};

export const FindBloodView: React.FC<FindBloodViewProps> = ({
  donors = [],
  isLoading = false,
  initialBloodGroup = 'ALL',
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
  onSelectDonor,
  onRequestBlood,
  onOpenContactModal,
  contactedDonorIds = [],
  onNavigate,
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [selectedBloodGroup, setSelectedBloodGroup] = useState<BloodGroup | 'ALL'>(initialBloodGroup);
  const [recipientBloodGroup, setRecipientBloodGroup] = useState<BloodGroup | 'NONE'>('NONE');
  const [selectedArea, setSelectedArea] = useState<string>('ALL');
  const [selectedBatch, setSelectedBatch] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'smart' | 'available_first' | 'most_donations'>('smart');
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [localSearchQuery, setLocalSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFiltersDrawer, setShowFiltersDrawer] = useState<boolean>(false);
  const [typeMenuOpen, setTypeMenuOpen] = useState<boolean>(false);
  const [mobileTypeMenuOpen, setMobileTypeMenuOpen] = useState<boolean>(false);
  const [quickStatusFilter, setQuickStatusFilter] = useState<
    'all' | 'available' | 'cooldown' | 'verified'
  >('all');
  const [dropletRippleKey, setDropletRippleKey] = useState<number>(0);

  const heroRef = useRef<HTMLDivElement | null>(null);
  const typeMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileTypeMenuRef = useRef<HTMLDivElement | null>(null);

  const rawPointerX = useMotionValue(0);
  const rawPointerY = useMotionValue(0);
  const smoothX = useSpring(rawPointerX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(rawPointerY, { stiffness: 120, damping: 20 });

  const dropX = useTransform(smoothX, [-1, 1], [-8, 8]);
  const dropY = useTransform(smoothY, [-1, 1], [-5, 5]);
  const dropRotate = useTransform(smoothX, [-1, 1], [-3.5, 3.5]);
  const orbX = useTransform(smoothX, [-1, 1], [5, -5]);
  const orbY = useTransform(smoothY, [-1, 1], [3, -3]);
  const heartX = useTransform(smoothX, [-1, 1], [-4, 4]);
  const heartY = useTransform(smoothY, [-1, 1], [-3, 3]);

  const searchQuery =
    controlledSearchQuery !== undefined ? controlledSearchQuery : localSearchQuery;
  const setSearchQuery = onSearchQueryChange ?? setLocalSearchQuery;

  useEffect(() => {
    setSelectedBloodGroup(initialBloodGroup);
    if (initialBloodGroup !== 'ALL') {
      setRecipientBloodGroup('NONE');
    }
  }, [initialBloodGroup]);

  useEffect(() => {
    if (!typeMenuOpen && !mobileTypeMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (typeMenuRef.current && !typeMenuRef.current.contains(e.target as Node)) {
        setTypeMenuOpen(false);
      }
      if (mobileTypeMenuRef.current && !mobileTypeMenuRef.current.contains(e.target as Node)) {
        setMobileTypeMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTypeMenuOpen(false);
        setMobileTypeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [typeMenuOpen, mobileTypeMenuOpen]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const rect = heroRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawPointerX.set(Math.max(-1, Math.min(1, nx)));
    rawPointerY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handleHeroPointerLeave = () => {
    rawPointerX.set(0);
    rawPointerY.set(0);
  };

  const safeDonors = donors || [];

  const groupAvailabilityMap = useMemo(() => {
    const map: Record<string, { available: number; total: number }> = {};
    for (const bg of BLOOD_GROUPS) {
      map[bg] = { available: 0, total: 0 };
    }
    for (const donor of safeDonors) {
      const entry = map[donor.bloodGroup];
      if (!entry) continue;
      entry.total += 1;
      if (donor.availabilityStatus === 'available') entry.available += 1;
    }
    return map;
  }, [safeDonors]);

  const compatibleGroupsBreakdown = useMemo(() => {
    if (recipientBloodGroup === 'NONE') return [];
    return getCompatibleDonorsFor(recipientBloodGroup).map((bg) => ({
      group: bg,
      availableCount: safeDonors.filter(
        (d) => d.bloodGroup === bg && d.availabilityStatus === 'available'
      ).length,
      totalCount: safeDonors.filter((d) => d.bloodGroup === bg).length,
    }));
  }, [recipientBloodGroup, safeDonors]);

  const areas = useMemo(() => {
    const list = Array.from(new Set(safeDonors.map((d) => d?.districtArea))).filter(Boolean).sort();
    return ['ALL', ...list];
  }, [safeDonors]);

  const batches = useMemo(() => {
    const list = Array.from(new Set(safeDonors.map((d) => formatCompactBatch(d?.batch))))
      .filter(Boolean)
      .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
    return ['ALL', ...list];
  }, [safeDonors]);

  const filteredDonors = useMemo(() => {
    const list = safeDonors.filter((donor) => {
      if (selectedBloodGroup !== 'ALL' && donor.bloodGroup !== selectedBloodGroup) {
        return false;
      }
      if (recipientBloodGroup !== 'NONE') {
        if (!isBloodCompatible(donor.bloodGroup, recipientBloodGroup)) {
          return false;
        }
      }
      if (selectedArea !== 'ALL' && donor.districtArea !== selectedArea) {
        return false;
      }
      if (selectedBatch !== 'ALL' && formatCompactBatch(donor.batch) !== selectedBatch) {
        return false;
      }
      if (onlyAvailable && donor.availabilityStatus !== 'available') {
        return false;
      }
      if (quickStatusFilter === 'available' && donor.availabilityStatus !== 'available') {
        return false;
      }
      if (quickStatusFilter === 'cooldown' && donor.availabilityStatus !== 'ineligible') {
        return false;
      }
      if (quickStatusFilter === 'verified' && !donor.isVerifiedDonor) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = donor.fullName.toLowerCase().includes(q);
        const matchesBatch =
          donor.batch.toLowerCase().includes(q) ||
          formatCompactBatch(donor.batch).toLowerCase().includes(q);
        const matchesArea = donor.districtArea.toLowerCase().includes(q);
        const matchesGroup = donor.bloodGroup.toLowerCase().includes(q);
        if (!matchesName && !matchesBatch && !matchesArea && !matchesGroup) {
          return false;
        }
      }
      return true;
    });

    const availabilityScore = (status: Donor['availabilityStatus']) =>
      status === 'available' ? 2 : status === 'ineligible' ? 1 : 0;

    return [...list].sort((a, b) => {
      if (sortBy === 'most_donations') {
        if (b.donationCount !== a.donationCount) return b.donationCount - a.donationCount;
        return availabilityScore(b.availabilityStatus) - availabilityScore(a.availabilityStatus);
      }
      if (sortBy === 'available_first') {
        const avDiff = availabilityScore(b.availabilityStatus) - availabilityScore(a.availabilityStatus);
        if (avDiff !== 0) return avDiff;
        return a.fullName.localeCompare(b.fullName);
      }
      const avDiff = availabilityScore(b.availabilityStatus) - availabilityScore(a.availabilityStatus);
      if (avDiff !== 0) return avDiff;
      if (a.isVerifiedDonor !== b.isVerifiedDonor) return a.isVerifiedDonor ? -1 : 1;
      return b.donationCount - a.donationCount;
    });
  }, [
    safeDonors,
    selectedBloodGroup,
    recipientBloodGroup,
    selectedArea,
    selectedBatch,
    sortBy,
    onlyAvailable,
    quickStatusFilter,
    searchQuery,
  ]);

  const activeAdvancedCount =
    (recipientBloodGroup !== 'NONE' ? 1 : 0) +
    (selectedArea !== 'ALL' ? 1 : 0) +
    (selectedBatch !== 'ALL' ? 1 : 0) +
    (onlyAvailable ? 1 : 0) +
    (sortBy !== 'smart' ? 1 : 0);

  const resetFilters = () => {
    setSelectedBloodGroup('ALL');
    setRecipientBloodGroup('NONE');
    setSelectedArea('ALL');
    setSelectedBatch('ALL');
    setOnlyAvailable(false);
    setQuickStatusFilter('all');
    setSortBy('smart');
    setSearchQuery('');
  };

  const selectClass =
    'w-full py-2 rounded-xl bg-white/85 dark:bg-[#0B0E11] border border-white/90 dark:border-white/10 text-[#1F2937] dark:text-[#F4F2ED] text-xs font-medium focus:outline-none focus:border-[#C81E37] transition-colors';

  return (
    <div className="font-inter relative min-h-[calc(100vh-4.75rem)] overflow-hidden bg-transparent">
      {/* Decorative Foreground Bokeh Orbs, Bottom-Left Liquid Ribbon & Bottom-Right Quote */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Floating Blurred Red Blood Cell Bokeh Orbs */}
        <span
          className="absolute top-14 right-[28%] w-16 h-12 rounded-full blur-[6px] opacity-45 rotate-12"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(244, 63, 94, 0.65), rgba(159, 18, 57, 0.85))',
          }}
        />
        <span
          className="hidden sm:block absolute top-4 right-[9%] w-24 h-20 rounded-full blur-[10px] opacity-35 -rotate-12"
          style={{
            background:
              'radial-gradient(circle at 40% 40%, rgba(255, 180, 190, 0.55), rgba(185, 28, 44, 0.75))',
          }}
        />
        <span
          className="hidden md:block absolute top-[54%] left-3 w-12 h-9 rounded-full blur-[5px] opacity-35 rotate-45"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(244, 63, 94, 0.75), rgba(136, 19, 55, 0.9))',
          }}
        />
        <span
          className="hidden md:block absolute bottom-24 right-6 w-14 h-11 rounded-full blur-[6px] opacity-35 -rotate-12"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(244, 63, 94, 0.7), rgba(159, 18, 57, 0.85))',
          }}
        />

        {/* Bottom-Left Sculpted Crimson Liquid Ribbon + Floating Tiny Droplet */}
        <svg
          viewBox="0 0 360 180"
          className="hidden sm:block absolute -bottom-2 -left-6 w-56 md:w-72 h-auto opacity-95 dark:opacity-55"
        >
          <defs>
            <linearGradient id={`ribbon-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="55%" stopColor="#B91C1C" />
              <stop offset="100%" stopColor="#7F1D1D" />
            </linearGradient>
          </defs>
          <path
            d="M-10 35 C 55 85, 115 110, 215 170 L 295 190 L -20 190 Z"
            fill={`url(#ribbon-${uid})`}
          />
          <path
            d="M-5 55 C 55 102, 118 128, 195 175"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M150 58 C150 58 141 68 141 74 C141 79 145 83 150 83 C155 83 159 79 159 74 C159 68 150 58 150 58Z"
            fill="#C81E37"
          />
          <circle cx="147" cy="72" r="1.5" fill="rgba(255,255,255,0.75)" />
        </svg>

        {/* Bottom-Right Editorial Quote Watermark */}
        <div className="hidden lg:flex items-center gap-2 absolute bottom-6 right-8 text-[#B91C32] dark:text-[#FDA4AF]/80">
          <div className="text-right font-editorial italic text-[14px] leading-snug">
            <div>Donate Blood...</div>
            <div>Spread Hope...</div>
          </div>
          <Heart className="w-4 h-4 text-[#C81E37] dark:text-[#FDA4AF] stroke-[1.75]" />
        </div>
      </div>

      {/* Foreground Content Container */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-1 sm:pt-5 pb-40 lg:pb-10 space-y-4 sm:space-y-6 lg:space-y-7">
        {/* Page Hero Header + Sweeping ECG + 3D Droplet + Heart Loop + View/Filter Controls */}
        <div
          ref={heroRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="relative pt-1 pb-1"
        >
          {/* Mobile Hero Right Illustration: Floating Cells + 3D Droplet with Traveling ECG + Heart Loop */}
          <div
            aria-hidden="true"
            className="md:hidden pointer-events-none absolute -top-5 -right-4 w-[195px] h-[145px]"
          >
            <svg viewBox="0 0 210 155" className="w-full h-full overflow-visible">
              <defs>
                <radialGradient id={`m-drop-${uid}`} cx="34%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#FF6B7B" />
                  <stop offset="44%" stopColor="#DC142F" />
                  <stop offset="82%" stopColor="#990B20" />
                  <stop offset="100%" stopColor="#5C0512" />
                </radialGradient>
                <linearGradient id={`m-ribbon-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#B91C32" stopOpacity="0.88" />
                  <stop offset="65%" stopColor="#E11D48" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Soft Out-of-focus Blood Cells */}
              <ellipse
                cx="42"
                cy="38"
                rx="16"
                ry="12"
                fill="rgba(185, 28, 44, 0.32)"
                transform="rotate(-18 42 38)"
              />
              <circle cx="72" cy="56" r="6" fill="rgba(225, 29, 72, 0.38)" />

              {/* Translucent Glass Ribbon Sweeping into Heart Loop */}
              <path
                d="M 55 104 C 95 128, 146 112, 184 74"
                fill="none"
                stroke="rgba(255,255,255,0.62)"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <path
                d="M 55 104 C 95 128, 146 112, 184 74"
                fill="none"
                stroke={`url(#m-ribbon-${uid})`}
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              {/* Delicate Glowing Heart Loop */}
              <motion.path
                d="M 183 56 C 174 42, 155 45, 155 60 C 155 75, 174 86, 182 92 C 190 86, 209 75, 209 60 C 209 45, 190 42, 183 56 Z"
                fill="rgba(225, 29, 72, 0.16)"
                stroke="rgba(255, 255, 255, 0.88)"
                strokeWidth="2.2"
                style={{ transformOrigin: '182px 68px' }}
                animate={{ scale: [1, 1.06, 1, 1.03, 1] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Glossy 3D Droplet + Inner Glowing White ECG Pulse */}
              <motion.g
                key={dropletRippleKey}
                initial={dropletRippleKey > 0 ? { scale: 0.92, y: 3 } : false}
                animate={{ scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                style={{ transformOrigin: '124px 74px' }}
              >
                <g transform="translate(82, 18)">
                  <ellipse cx="42" cy="108" rx="28" ry="6.5" fill="rgba(120, 12, 30, 0.22)" />
                  <path
                    d="M42 4 C42 4 8 46 8 72 C8 91.5 23.2 106 42 106 C60.8 106 76 91.5 76 72 C76 46 42 4 42 4Z"
                    fill={`url(#m-drop-${uid})`}
                    stroke="rgba(255,255,255,0.58)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M25 50 C19 61 20 75 27 84"
                    fill="none"
                    stroke="rgba(255,255,255,0.68)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                  <circle cx="29" cy="38" r="2.8" fill="rgba(255,255,255,0.85)" />
                  {/* Inner Base ECG Line across the Droplet */}
                  <path
                    d="M 8 73 L 22 73 L 27 65 L 32 82 L 38 54 L 44 90 L 50 67 L 55 73 L 76 73"
                    fill="none"
                    stroke="rgba(255,255,255,0.38)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Traveling Luminous White ECG Pulse */}
                  <motion.path
                    d="M 8 73 L 22 73 L 27 65 L 32 82 L 38 54 L 44 90 L 50 67 L 55 73 L 76 73"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0.28, pathOffset: 0, opacity: 0.2 }}
                    animate={{ pathOffset: [0, 0.72], opacity: [0.35, 1, 1, 0.35] }}
                    transition={{
                      duration: 2.2,
                      repeat: Infinity,
                      repeatDelay: 0.35,
                      ease: 'easeInOut',
                    }}
                  />
                </g>
              </motion.g>
            </svg>
          </div>

          {/* Decorative Desktop ECG Pulse -> Cursor-Parallax 3D Glossy Blood Droplet -> Heart Loop */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:flex items-center justify-end absolute -top-9 right-[-4%] left-[22%] h-44"
          >
            <svg viewBox="0 0 760 175" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id={`ecg-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E11D48" stopOpacity="0.02" />
                  <stop offset="28%" stopColor="#E11D48" stopOpacity="0.85" />
                  <stop offset="70%" stopColor="#B91C32" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#FDA4AF" stopOpacity="0.7" />
                </linearGradient>
                <radialGradient id={`hero-drop-${uid}`} cx="34%" cy="30%" r="70%">
                  <stop offset="0%" stopColor="#FF6B7B" />
                  <stop offset="40%" stopColor="#DC142F" />
                  <stop offset="80%" stopColor="#990B20" />
                  <stop offset="100%" stopColor="#5C0512" />
                </radialGradient>
                <linearGradient id={`ribbon-stroke-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#B91C32" stopOpacity="0.88" />
                  <stop offset="65%" stopColor="#E11D48" stopOpacity="0.78" />
                  <stop offset="100%" stopColor="#FFF1F2" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Soft Out-of-focus Blood Cell Orb with Counter-Parallax */}
              <motion.g style={{ x: orbX, y: orbY }}>
                <ellipse
                  cx="392"
                  cy="74"
                  rx="22"
                  ry="19"
                  fill="rgba(185, 28, 44, 0.28)"
                  transform="rotate(-14 392 74)"
                />
              </motion.g>

              {/* Base ECG Heartbeat Line leading into the 3D Blood Droplet */}
              <path
                d="M 10 100 L 148 100 L 160 88 L 170 109 L 184 52 L 197 132 L 210 78 L 222 100 L 430 100"
                fill="none"
                stroke={`url(#ecg-${uid})`}
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Luminous Traveling Cardiac Telemetry Pulse */}
              <motion.path
                d="M 10 100 L 148 100 L 160 88 L 170 109 L 184 52 L 197 132 L 210 78 L 222 100 L 430 100"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0.16, pathOffset: 0, opacity: 0 }}
                animate={{ pathOffset: [0, 0.84], opacity: [0, 0.9, 0.9, 0] }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 0.4,
                  ease: 'easeInOut',
                }}
              />

              {/* Sweeping Translucent Tube Ribbon into Heart Loop */}
              <path
                d="M 492 134 C 546 146, 588 86, 658 60 C 696 46, 718 42, 728 34"
                fill="none"
                stroke="rgba(255,255,255,0.68)"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <path
                d="M 492 134 C 546 146, 588 86, 658 60 C 696 46, 718 42, 728 34"
                fill="none"
                stroke={`url(#ribbon-stroke-${uid})`}
                strokeWidth="3.2"
                strokeLinecap="round"
              />

              {/* Delicate Glowing Heart Loop with Subtle Cardiac Beat & Parallax */}
              <motion.g style={{ x: heartX, y: heartY }}>
                <motion.path
                  d="M 730 34 C 718 16, 692 20, 692 39 C 692 58, 718 72, 728 80 C 738 72, 764 58, 764 39 C 764 20, 738 16, 730 34 Z"
                  fill="rgba(225, 29, 72, 0.16)"
                  stroke="rgba(255, 255, 255, 0.88)"
                  strokeWidth="2.6"
                  style={{ transformOrigin: '728px 48px' }}
                  animate={{ scale: [1, 1.05, 1, 1.03, 1] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
              </motion.g>

              {/* Large 3D Hyper-Glossy Crimson Blood Droplet with Cursor Parallax + Filter Ripple */}
              <motion.g style={{ x: dropX, y: dropY, rotate: dropRotate }}>
                <motion.g
                  key={dropletRippleKey}
                  initial={dropletRippleKey > 0 ? { scale: 0.94, y: 3 } : false}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                  style={{ transformOrigin: '468px 70px' }}
                >
                  <g transform="translate(420, 12)">
                    <ellipse cx="48" cy="128" rx="34" ry="8" fill="rgba(120, 12, 30, 0.22)" />
                    <path
                      d="M48 4 C48 4 8 54 8 84 C8 107.2 25.9 125 48 125 C70.1 125 88 107.2 88 84 C88 54 48 4 48 4Z"
                      fill={`url(#hero-drop-${uid})`}
                      stroke="rgba(255,255,255,0.56)"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M28 60 C21 73 22 89 31 100"
                      fill="none"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <circle cx="33" cy="46" r="3.4" fill="rgba(255,255,255,0.85)" />
                  </g>
                </motion.g>
              </motion.g>
            </svg>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-5">
            {/* Left Heading Block with Staggered Editorial Entrance & Lub-Dub Heartbeat */}
            <div className="space-y-1.5 sm:space-y-2 max-w-[70%] md:max-w-none">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="group/badge relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1 rounded-full bg-[#FDECEF]/92 md:bg-gradient-to-r md:from-[#C81E37] md:to-[#9E142A] border border-white/90 md:border-transparent text-[#9E142A] md:text-white text-[11px] sm:text-[11.5px] font-semibold shadow-[0_6px_16px_-4px_rgba(185,28,44,0.22)] md:shadow-[0_6px_16px_-4px_rgba(185,28,44,0.45)] cursor-default"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-10 w-8 bg-white/40 blur-[2px] -skew-x-12 transition-transform duration-700 group-hover/badge:translate-x-[180px]"
                />
                <Users className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">Our Donors</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="font-jakarta text-[36px] sm:text-[42px] md:text-[48px] font-extrabold tracking-[-0.03em] leading-[1.04] text-[#171E26] dark:text-white whitespace-nowrap"
              >
                Find a{' '}
                <span className="inline-block text-[#C81E37] dark:text-[#FF5A72] transition-transform duration-300 hover:scale-[1.03]">
                  Donor
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="text-[13.5px] sm:text-[15.5px] text-[#374151] dark:text-[#D4D8D5] flex items-center gap-1.5"
              >
                <span>Together we can save lives</span>
                <motion.span
                  aria-hidden="true"
                  className="inline-flex"
                  animate={{ scale: [1, 1.24, 1, 1.15, 1] }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <Heart className="w-4 h-4 text-[#C81E37] fill-[#C81E37]" />
                </motion.span>
              </motion.p>
            </div>

            {/* Mobile Search Row + Circular Sliders Toggle & Quick Filter Chip Bar */}
            <div className="md:hidden space-y-2.5 pt-1">
              <div className="flex items-center gap-2.5">
                <div className="flex-1 h-[44px] rounded-full bg-white/78 dark:bg-[#141922]/88 backdrop-blur-xl border border-white/95 dark:border-white/15 shadow-[0_12px_30px_-10px_rgba(121,26,53,0.18),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)] px-4 flex items-center gap-2.5 transition-all duration-200 focus-within:bg-white/95 dark:focus-within:bg-[#141922] focus-within:shadow-[0_14px_34px_-10px_rgba(185,28,44,0.24)]">
                  <Search className="w-[18px] h-[18px] text-[#4B5563] dark:text-[#9BA6A3] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for donors..."
                    aria-label="Search for donors"
                    className="w-full bg-transparent text-[14px] font-medium text-[#172A2C] dark:text-white placeholder-[#6B7280] dark:placeholder-[#9BA6A3] border-0 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="p-1 rounded-full text-[#6B7280] hover:text-[#111827] dark:hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => setShowFiltersDrawer((prev) => !prev)}
                  aria-label="Toggle advanced donor filters"
                  aria-expanded={showFiltersDrawer}
                  className={`relative w-[44px] h-[44px] rounded-full backdrop-blur-xl border flex items-center justify-center shrink-0 shadow-[0_12px_26px_-8px_rgba(121,26,53,0.2),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)] transition-colors duration-200 ${
                    showFiltersDrawer || activeAdvancedCount > 0
                      ? 'bg-gradient-to-b from-[#B82143] to-[#791A35] border-[#B82143] text-white'
                      : 'bg-white/82 dark:bg-[#141922]/90 border-white/95 dark:border-white/15 text-[#9E142A] dark:text-[#FDA4AF]'
                  }`}
                >
                  <SlidersHorizontal
                    className={`w-[18px] h-[18px] transition-transform duration-300 ${
                      showFiltersDrawer ? 'rotate-90' : ''
                    }`}
                  />
                  {activeAdvancedCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#172A2C] text-white text-[9.5px] font-bold flex items-center justify-center border border-white tabular-nums">
                      {activeAdvancedCount}
                    </span>
                  )}
                </motion.button>
              </div>

              {/* Quick Filter Pill Strip (All Types, Available, Cooldown, Verified) */}
              <div ref={mobileTypeMenuRef} className="relative">
                <div
                  role="group"
                  aria-label="Quick donor filters"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setMobileTypeMenuOpen((prev) => !prev)}
                    aria-haspopup="listbox"
                    aria-expanded={mobileTypeMenuOpen}
                    className="shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full bg-gradient-to-b from-[#B82143] via-[#9E1B3A] to-[#791A35] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-[0_10px_22px_-6px_rgba(121,26,53,0.52),inset_0_1px_1px_rgba(255,255,255,0.38)] whitespace-nowrap"
                  >
                    <Droplet className="w-3.5 h-3.5 fill-white shrink-0" />
                    <span>{selectedBloodGroup === 'ALL' ? 'All Types' : selectedBloodGroup}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        mobileTypeMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setQuickStatusFilter((prev) => (prev === 'available' ? 'all' : 'available'));
                      setDropletRippleKey((k) => k + 1);
                    }}
                    aria-pressed={quickStatusFilter === 'available'}
                    className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full backdrop-blur-xl border text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 ${
                      quickStatusFilter === 'available'
                        ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#15803D] shadow-[0_8px_18px_-6px_rgba(22,163,74,0.3)]'
                        : 'bg-white/85 dark:bg-[#141922]/88 border-white/95 dark:border-white/15 text-[#172A2C] dark:text-white shadow-[0_8px_20px_-8px_rgba(121,26,53,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-breathing-dot shrink-0"
                    />
                    <span>Available</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setQuickStatusFilter((prev) => (prev === 'cooldown' ? 'all' : 'cooldown'));
                      setDropletRippleKey((k) => k + 1);
                    }}
                    aria-pressed={quickStatusFilter === 'cooldown'}
                    className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full backdrop-blur-xl border text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 ${
                      quickStatusFilter === 'cooldown'
                        ? 'bg-[#FFEDD5] border-[#FDBA74] text-[#C2410C] shadow-[0_8px_18px_-6px_rgba(234,88,12,0.28)]'
                        : 'bg-white/85 dark:bg-[#141922]/88 border-white/95 dark:border-white/15 text-[#172A2C] dark:text-white shadow-[0_8px_20px_-8px_rgba(121,26,53,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                    <span>Cooldown</span>
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setQuickStatusFilter((prev) => (prev === 'verified' ? 'all' : 'verified'));
                      setDropletRippleKey((k) => k + 1);
                    }}
                    aria-pressed={quickStatusFilter === 'verified'}
                    className={`shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full backdrop-blur-xl border text-[12px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all duration-200 ${
                      quickStatusFilter === 'verified'
                        ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#1D4ED8] shadow-[0_8px_18px_-6px_rgba(59,130,246,0.28)]'
                        : 'bg-white/85 dark:bg-[#141922]/88 border-white/95 dark:border-white/15 text-[#172A2C] dark:text-white shadow-[0_8px_20px_-8px_rgba(121,26,53,0.16),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1E293B] dark:text-[#60A5FA] shrink-0" />
                    <span>Verified</span>
                  </motion.button>
                </div>

                {/* Mobile Blood Group Frosted Popover (rendered outside overflow-x-auto track) */}
                <AnimatePresence>
                  {mobileTypeMenuOpen && (
                    <motion.div
                      role="listbox"
                      aria-label="Select blood group"
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute left-0 top-full mt-2 w-64 rounded-2xl bg-white/95 dark:bg-[#141922]/96 backdrop-blur-2xl border border-white dark:border-white/15 p-2.5 shadow-[0_22px_50px_-12px_rgba(121,26,53,0.28),inset_0_1px_1px_rgba(255,255,255,0.9)] z-40"
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={selectedBloodGroup === 'ALL'}
                        onClick={() => {
                          setSelectedBloodGroup('ALL');
                          setRecipientBloodGroup('NONE');
                          setMobileTypeMenuOpen(false);
                          setDropletRippleKey((k) => k + 1);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors mb-1.5 ${
                          selectedBloodGroup === 'ALL'
                            ? 'bg-gradient-to-r from-[#B82143] to-[#791A35] text-white shadow-sm'
                            : 'text-[#172A2C] dark:text-white hover:bg-[#F8E9ED]/65 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Droplet className="w-3.5 h-3.5" />
                          <span>All Blood Types</span>
                        </span>
                        <span className="tabular-nums text-[11px] opacity-85">
                          {safeDonors.length}
                        </span>
                      </button>

                      <div className="grid grid-cols-2 gap-1">
                        {BLOOD_GROUPS.map((bg) => {
                          const active = selectedBloodGroup === bg;
                          const counts = groupAvailabilityMap[bg] || { available: 0, total: 0 };
                          return (
                            <button
                              key={bg}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                setSelectedBloodGroup(bg);
                                setRecipientBloodGroup('NONE');
                                setMobileTypeMenuOpen(false);
                                setDropletRippleKey((k) => k + 1);
                              }}
                              className={`relative px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                                active
                                  ? 'bg-[#F8E9ED] dark:bg-[#791A35]/40 text-[#791A35] dark:text-[#FDA4AF] border border-[#B82143]/30'
                                  : 'text-[#172A2C] dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 font-jakarta font-bold">
                                {active && <Check className="w-3 h-3 text-[#B82143]" />}
                                <span>{bg}</span>
                              </span>
                              <span className="tabular-nums text-[10.5px] opacity-75">
                                {counts.available}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Controls (Desktop): Tactile Grid/List Switcher + Custom Frosted All Types Popover + Filters */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="hidden md:flex flex-wrap items-center gap-2.5 self-start sm:self-end sm:pt-12"
            >
              {/* Animated Glass View Switcher Pill */}
              <div
                role="group"
                aria-label="Donor layout view"
                className="relative inline-flex items-center gap-1 rounded-full bg-white/84 dark:bg-[#141922]/90 backdrop-blur-xl border border-white/95 dark:border-white/10 p-1 shadow-[0_10px_24px_-6px_rgba(23,42,44,0.12),inset_0_1.5px_1px_rgba(255,255,255,0.95)]"
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    setViewMode('grid');
                    setDropletRippleKey((k) => k + 1);
                  }}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`relative z-10 px-3 py-1.5 rounded-full transition-colors duration-200 flex items-center justify-center ${
                    viewMode === 'grid'
                      ? 'text-white'
                      : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#172A2C] dark:hover:text-white'
                  }`}
                >
                  {viewMode === 'grid' && (
                    <motion.span
                      layoutId={`view-pill-${uid}`}
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-b from-[#B82143] to-[#791A35] shadow-sm -z-10"
                    />
                  )}
                  <LayoutGrid className="w-4 h-4" />
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    setViewMode('list');
                    setDropletRippleKey((k) => k + 1);
                  }}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`relative z-10 px-3 py-1.5 rounded-full transition-colors duration-200 flex items-center justify-center ${
                    viewMode === 'list'
                      ? 'text-white'
                      : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#172A2C] dark:hover:text-white'
                  }`}
                >
                  {viewMode === 'list' && (
                    <motion.span
                      layoutId={`view-pill-${uid}`}
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-b from-[#B82143] to-[#791A35] shadow-sm -z-10"
                    />
                  )}
                  <List className="w-4 h-4" />
                </motion.button>
              </div>

              {/* Custom Frosted Liquid-Glass Blood Group Dropdown Pill */}
              <div ref={typeMenuRef} className="relative">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setTypeMenuOpen((prev) => !prev)}
                  aria-haspopup="listbox"
                  aria-expanded={typeMenuOpen}
                  aria-label="Filter by blood group"
                  className={`inline-flex items-center gap-2 rounded-full backdrop-blur-xl border pl-4 pr-3.5 py-2 text-xs font-semibold shadow-[0_10px_24px_-6px_rgba(120,20,40,0.14),inset_0_1.5px_1px_rgba(255,255,255,0.95)] transition-all duration-200 ${
                    selectedBloodGroup !== 'ALL'
                      ? 'bg-[#F8E9ED]/95 dark:bg-[#791A35]/35 border-[#B82143]/30 text-[#791A35] dark:text-[#FDA4AF]'
                      : 'bg-white/88 dark:bg-[#141922]/90 border-white/95 dark:border-white/10 text-[#1E242B] dark:text-white hover:bg-white'
                  }`}
                >
                  {selectedBloodGroup !== 'ALL' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B82143] animate-breathing-dot" />
                  )}
                  <span>{selectedBloodGroup === 'ALL' ? 'All Types' : selectedBloodGroup}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      typeMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </motion.button>

                <AnimatePresence>
                  {typeMenuOpen && (
                    <motion.div
                      role="listbox"
                      aria-label="Select blood group"
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-white/92 dark:bg-[#141922]/95 backdrop-blur-2xl border border-white/95 dark:border-white/15 p-2 shadow-[0_22px_50px_-12px_rgba(121,26,53,0.24),inset_0_1px_1px_rgba(255,255,255,0.9)] z-40"
                    >
                      <button
                        type="button"
                        role="option"
                        aria-selected={selectedBloodGroup === 'ALL'}
                        onClick={() => {
                          setSelectedBloodGroup('ALL');
                          setRecipientBloodGroup('NONE');
                          setTypeMenuOpen(false);
                          setDropletRippleKey((k) => k + 1);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors mb-1.5 ${
                          selectedBloodGroup === 'ALL'
                            ? 'bg-gradient-to-r from-[#B82143] to-[#791A35] text-white shadow-sm'
                            : 'text-[#172A2C] dark:text-white hover:bg-[#F8E9ED]/65 dark:hover:bg-white/10'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Droplet className="w-3.5 h-3.5" />
                          <span>All Blood Types</span>
                        </span>
                        <span className="tabular-nums text-[11px] opacity-85">
                          {safeDonors.length}
                        </span>
                      </button>

                      <div className="grid grid-cols-2 gap-1">
                        {BLOOD_GROUPS.map((bg) => {
                          const active = selectedBloodGroup === bg;
                          const counts = groupAvailabilityMap[bg] || { available: 0, total: 0 };
                          return (
                            <button
                              key={bg}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                setSelectedBloodGroup(bg);
                                setRecipientBloodGroup('NONE');
                                setTypeMenuOpen(false);
                                setDropletRippleKey((k) => k + 1);
                              }}
                              className={`relative px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                                active
                                  ? 'bg-[#F8E9ED] dark:bg-[#791A35]/40 text-[#791A35] dark:text-[#FDA4AF] border border-[#B82143]/30'
                                  : 'text-[#172A2C] dark:text-white hover:bg-black/5 dark:hover:bg-white/10'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 font-jakarta font-bold">
                                {active && <Check className="w-3 h-3 text-[#B82143]" />}
                                <span>{bg}</span>
                              </span>
                              <span
                                className="tabular-nums text-[10.5px] opacity-75"
                                title={`${counts.available} available of ${counts.total}`}
                              >
                                {counts.available}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Compact Filters Drawer Trigger */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFiltersDrawer((prev) => !prev)}
                aria-label="Toggle advanced donor filters"
                aria-expanded={showFiltersDrawer}
                className={`inline-flex items-center gap-1.5 rounded-full backdrop-blur-xl border px-3.5 py-2 text-xs font-semibold shadow-[0_10px_24px_-6px_rgba(15,23,42,0.10),inset_0_1.5px_1px_rgba(255,255,255,0.9)] transition-all duration-200 ${
                  showFiltersDrawer || activeAdvancedCount > 0
                    ? 'bg-gradient-to-b from-[#B82143] to-[#791A35] border-[#B82143] text-white'
                    : 'bg-white/88 dark:bg-[#141922]/90 border-white/95 dark:border-white/10 text-[#1E242B] dark:text-white hover:bg-white'
                }`}
              >
                <SlidersHorizontal
                  className={`w-3.5 h-3.5 transition-transform duration-300 ${
                    showFiltersDrawer ? 'rotate-90' : ''
                  }`}
                />
                <span className="hidden sm:inline">Filters</span>
                <AnimatePresence>
                  {activeAdvancedCount > 0 && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="px-1.5 py-0.2 rounded-full bg-white/25 text-[10px] font-bold tabular-nums"
                    >
                      {activeAdvancedCount}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>
          </div>
        </div>

        {/* Collapsible Advanced Frosted Filter Panel */}
        <AnimatePresence>
          {showFiltersDrawer && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.985 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-[24px] bg-white/82 dark:bg-[#141922]/90 backdrop-blur-xl border border-white/90 dark:border-white/10 p-5 shadow-[0_18px_42px_-16px_rgba(165,24,48,0.14)] space-y-4"
            >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-semibold text-[#6B7280] dark:text-[#9BA6A3] uppercase tracking-[0.06em] mb-1.5">
                  Campus Hostel / Area
                </label>
                <select
                  aria-label="Filter by hostel or area"
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className={`${selectClass} px-3`}
                >
                  <option value="ALL">All Campus Hostels / Areas</option>
                  {areas
                    .filter((a) => a !== 'ALL')
                    .map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-semibold text-[#6B7280] dark:text-[#9BA6A3] uppercase tracking-[0.06em] mb-1.5">
                  SZMC Batch
                </label>
                <div className="relative">
                  <GraduationCap className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    aria-label="Filter by SZMC batch or year"
                    value={selectedBatch}
                    onChange={(e) => setSelectedBatch(e.target.value)}
                    className={`${selectClass} pl-8 pr-3`}
                  >
                    <option value="ALL">All SZMC Batches</option>
                    {batches
                      .filter((b) => b !== 'ALL')
                      .map((batch) => (
                        <option key={batch} value={batch}>
                          {batch}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-semibold text-[#6B7280] dark:text-[#9BA6A3] uppercase tracking-[0.06em] mb-1.5">
                  Patient Compatibility
                </label>
                <select
                  aria-label="Patient blood group compatibility filter"
                  value={recipientBloodGroup}
                  onChange={(e) => {
                    setRecipientBloodGroup(e.target.value as BloodGroup | 'NONE');
                    setSelectedBloodGroup('ALL');
                  }}
                  className={`${selectClass} px-3`}
                >
                  <option value="NONE">Select Patient Group</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      Patient is {bg} (Compatible)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-semibold text-[#6B7280] dark:text-[#9BA6A3] uppercase tracking-[0.06em] mb-1.5">
                  Sort Order
                </label>
                <div className="relative">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    aria-label="Sort donors"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className={`${selectClass} pl-8 pr-3`}
                  >
                    <option value="smart">Ready &amp; Verified First</option>
                    <option value="available_first">Available Now First</option>
                    <option value="most_donations">Most Donations</option>
                  </select>
                </div>
              </div>
            </div>

            {compatibleGroupsBreakdown.length > 0 && (
              <div className="pt-3 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-[#4B5563] dark:text-[#9BA6A3]">
                  Compatible donor groups for {recipientBloodGroup}:
                </span>
                {compatibleGroupsBreakdown.map((item) => (
                  <button
                    key={item.group}
                    type="button"
                    onClick={() => {
                      setSelectedBloodGroup(item.group);
                      setRecipientBloodGroup('NONE');
                    }}
                    className="px-2.5 py-1 rounded-full bg-[#C81E37]/10 hover:bg-[#C81E37]/15 border border-[#C81E37]/25 text-[11px] font-mono font-bold text-[#B91C32] dark:text-[#FDA4AF] flex items-center gap-1"
                  >
                    <span>{item.group}</span>
                    <span className="font-normal opacity-75 tabular-nums">
                      ({item.availableCount} ready)
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="pt-2 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Availability filter"
                className="relative inline-flex items-center gap-1 rounded-full bg-white/75 dark:bg-white/5 border border-white/90 dark:border-white/10 p-1"
              >
                {[
                  { value: false, label: 'All Donors' },
                  { value: true, label: 'Available Now' },
                ].map((opt) => {
                  const active = onlyAvailable === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => setOnlyAvailable(opt.value)}
                      aria-pressed={active}
                      className={`relative z-10 px-3 py-1 rounded-full text-xs font-semibold transition-colors duration-200 ${
                        active
                          ? 'text-white'
                          : 'text-[#172A2C]/75 dark:text-[#9BA6A3] hover:text-[#172A2C] dark:hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={`avail-pill-${uid}`}
                          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-b from-[#B82143] to-[#791A35] shadow-sm -z-10"
                        />
                      )}
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="text-[#6B7280] dark:text-[#9BA6A3] tabular-nums">
                  Showing{' '}
                  <strong className="text-[#111827] dark:text-white">
                    {filteredDonors.length}
                  </strong>{' '}
                  donors
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-semibold text-[#C81E37] dark:text-[#FDA4AF] hover:underline"
                >
                  Reset Filters
                </button>
              </div>
            </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Donor Cards Grid / List */}
        {isLoading && safeDonors.length === 0 ? (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 xl:gap-5'
                : 'grid grid-cols-1 gap-4'
            }
          >
            <DonorCardSkeleton />
            <DonorCardSkeleton />
            <DonorCardSkeleton />
            <DonorCardSkeleton />
          </div>
        ) : filteredDonors.length === 0 ? (
          <EmptyState
            icon={<Droplet className="w-7 h-7 text-[#C81E37] dark:text-[#FDA4AF]" />}
            title="No Matching SZMC Donors Found"
            description="No donors match your current blood group, batch, or hostel filter parameters. Reset filters to view all registered donors."
            action={
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset All Filters
              </Button>
            }
            className="max-w-lg mx-auto bg-white/82 dark:bg-[#141922]/85 backdrop-blur-xl rounded-[24px] border-white/90"
          />
        ) : (
          <motion.div
            key={`${viewMode}-${selectedBloodGroup}-${recipientBloodGroup}-${selectedArea}-${selectedBatch}-${sortBy}-${onlyAvailable}-${quickStatusFilter}`}
            variants={donorGridContainerVariants}
            initial="hidden"
            animate="visible"
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 xl:gap-5'
                : 'grid grid-cols-1 gap-4'
            }
          >
            {filteredDonors.map((donor, idx) => (
              <motion.div
                key={donor.id}
                custom={{ index: idx, viewMode, reduced: prefersReducedMotion }}
                variants={donorCardItemVariants}
                className="grid h-full"
              >
                <DonorCard
                  donor={donor}
                  layout={viewMode}
                  index={idx}
                  disableEntranceAnimation
                  contactSent={contactedDonorIds.includes(donor.id)}
                  onSelect={onSelectDonor}
                  onContact={onOpenContactModal}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Desktop Floating Frosted Glass Bottom Dock (lg+ only so MobileNav owns < lg cleanly) */}
        <div className="hidden lg:flex justify-center pt-5">
          <nav
            aria-label="Quick directory navigation"
            className="relative inline-flex items-center gap-5 px-7 py-2.5 rounded-full bg-white/80 dark:bg-[#141922]/88 backdrop-blur-xl border border-white/95 dark:border-white/10 shadow-[0_18px_40px_-14px_rgba(120,20,40,0.18),0_4px_12px_rgba(15,23,42,0.05)]"
          >
            <button
              type="button"
              onClick={() => onNavigate?.('home')}
              className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-full text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="text-[11px] font-medium">Home</span>
            </button>

            <button
              type="button"
              aria-current="page"
              className="relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-full text-[#C81E37] dark:text-[#FF5A72]"
            >
              <Users className="w-4 h-4" />
              <span className="text-[11px] font-semibold">Donors</span>
              <span className="absolute -bottom-2.5 inset-x-1 h-[2.5px] rounded-full bg-[#C81E37]" />
            </button>

            {/* Center Elevated 3D Crimson Blood Request FAB */}
            <button
              type="button"
              onClick={onRequestBlood}
              title="Post Blood Request"
              aria-label="Post Blood Request"
              className="-mt-7 mx-1 w-14 h-14 rounded-full bg-white/90 dark:bg-[#1B222D] p-1 shadow-[0_12px_28px_-6px_rgba(185,28,44,0.52)] border border-white transition-transform duration-200 hover:scale-105 active:scale-95"
            >
              <span className="w-full h-full rounded-full bg-gradient-to-b from-[#EF4444] via-[#C81E37] to-[#880E20] flex items-center justify-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.45)]">
                <Droplet className="w-5 h-5 text-white fill-white" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('blood_requests')}
              className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-full text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="text-[11px] font-medium">Requests</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('community')}
              className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-full text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              <Users className="w-4 h-4" />
              <span className="text-[11px] font-medium">Feed</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('profile')}
              className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-full text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white transition-colors"
            >
              <UserRound className="w-4 h-4" />
              <span className="text-[11px] font-medium">Profile</span>
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile Building Skyline Silhouette + Sculpted Crimson Liquid Footer Border (behind MobileNav) */}
      <div
        aria-hidden="true"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[156px] pointer-events-none select-none overflow-hidden"
      >
        {/* Soft Feathered Rose-Mist Horizon Scrim so scrolling cards transition smoothly behind the skyline */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#F5E4E9]/95 via-[#F7ECEF]/68 to-transparent dark:from-[#0B0E11]/95 dark:via-[#0B0E11]/72 dark:to-transparent" />

        {/* Detailed 3D Erythrocyte Orbs Flanking Left & Right Skyline */}
        <svg
          viewBox="0 0 36 28"
          className="blood-cell-float absolute top-[18px] left-[6%] w-8 h-6 drop-shadow-[0_4px_8px_rgba(121,26,53,0.34)]"
        >
          <defs>
            <radialGradient id={`m-cell-l-${uid}`} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#FF7A8A" />
              <stop offset="48%" stopColor="#C81E37" />
              <stop offset="100%" stopColor="#6B0A1B" />
            </radialGradient>
          </defs>
          <ellipse cx="18" cy="14" rx="15" ry="11" fill={`url(#m-cell-l-${uid})`} />
          <ellipse cx="18" cy="14" rx="8" ry="5" fill="#791A35" opacity="0.55" />
          <path
            d="M9 10 C12 7, 17 7, 21 8.5"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        <svg
          viewBox="0 0 36 28"
          className="blood-cell-float absolute top-[10px] right-[3%] w-7 h-5 drop-shadow-[0_4px_8px_rgba(121,26,53,0.32)]"
          style={{ animationDelay: '-2.1s' }}
        >
          <defs>
            <radialGradient id={`m-cell-r-${uid}`} cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor="#FF7A8A" />
              <stop offset="48%" stopColor="#C81E37" />
              <stop offset="100%" stopColor="#6B0A1B" />
            </radialGradient>
          </defs>
          <ellipse cx="18" cy="14" rx="15" ry="11" fill={`url(#m-cell-r-${uid})`} />
          <ellipse cx="18" cy="14" rx="8" ry="5" fill="#791A35" opacity="0.55" />
          <path
            d="M9 10 C12 7, 17 7, 21 8.5"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Two-Layer Dusty-Rose Medical Campus & City Building Skyline Silhouette */}
        <svg
          viewBox="0 0 430 98"
          preserveAspectRatio="none"
          className="absolute bottom-[44px] inset-x-0 w-full h-[88px]"
        >
          <defs>
            <linearGradient id={`m-sky-far-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DFB4C0" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#E6C2CC" stopOpacity="0.06" />
            </linearGradient>
            <linearGradient id={`m-sky-near-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#C98899" stopOpacity="0.62" />
              <stop offset="72%" stopColor="#D7A1B0" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#E9C7D1" stopOpacity="0.05" />
            </linearGradient>
          </defs>

          {/* Far Atmospheric Skyline Layer */}
          <path
            fill={`url(#m-sky-far-${uid})`}
            d="M0 98 L0 74 L22 74 L22 52 L34 52 L34 62 L52 62 L52 44 L66 44 L66 60 L88 60 L88 38 L104 38 L104 54 L124 54 L124 34 L142 34 L142 50 L166 50 L166 28 L184 28 L184 46 L208 46 L208 32 L226 32 L226 52 L252 52 L252 36 L272 36 L272 56 L296 56 L296 28 L314 28 L314 48 L338 48 L338 38 L358 38 L358 58 L382 58 L382 42 L404 42 L404 60 L430 60 L430 98 Z"
          />

          {/* Foreground Detailed Hospital & Campus Skyline Silhouette with Spires, Roofs & Windows */}
          <path
            fill={`url(#m-sky-near-${uid})`}
            d="M0 98 L0 68 L14 68 L14 54 L26 54 L26 62 L38 62 L38 42 L45 36 L52 42 L52 60 L66 60 L66 46 L82 46 L82 52 L94 52 L94 38 L102 38 L102 27 L104 20 L106 27 L106 38 L116 38 L116 56 L132 56 L132 42 L148 42 L148 48 L164 48 L164 34 L178 34 L178 44 L194 44 L194 56 L212 56 L212 36 L228 36 L228 48 L244 48 L244 29 L254 29 L254 19 L257 11 L260 19 L260 29 L272 29 L272 50 L290 50 L290 36 L306 36 L306 23 L316 23 L316 14 L318 8 L320 14 L320 23 L328 23 L328 38 L344 38 L344 52 L362 52 L362 36 L378 36 L378 46 L396 46 L396 58 L414 58 L414 42 L430 42 L430 98 Z"
          />

          {/* Subtle Warm Window Grid Cutouts on Major Campus Towers */}
          <g fill="rgba(255,255,255,0.36)">
            <rect x="42" y="45" width="2.5" height="3" rx="0.5" />
            <rect x="47" y="45" width="2.5" height="3" rx="0.5" />
            <rect x="42" y="51" width="2.5" height="3" rx="0.5" />
            <rect x="47" y="51" width="2.5" height="3" rx="0.5" />

            <rect x="100" y="41" width="2.5" height="3.5" rx="0.5" />
            <rect x="105" y="41" width="2.5" height="3.5" rx="0.5" />
            <rect x="100" y="47" width="2.5" height="3.5" rx="0.5" />
            <rect x="105" y="47" width="2.5" height="3.5" rx="0.5" />

            <rect x="250" y="33" width="3" height="3.5" rx="0.5" />
            <rect x="256" y="33" width="3" height="3.5" rx="0.5" />
            <rect x="262" y="33" width="3" height="3.5" rx="0.5" />
            <rect x="250" y="40" width="3" height="3.5" rx="0.5" />
            <rect x="256" y="40" width="3" height="3.5" rx="0.5" />
            <rect x="262" y="40" width="3" height="3.5" rx="0.5" />

            <rect x="312" y="28" width="2.5" height="3.5" rx="0.5" />
            <rect x="317" y="28" width="2.5" height="3.5" rx="0.5" />
            <rect x="322" y="28" width="2.5" height="3.5" rx="0.5" />
            <rect x="312" y="35" width="2.5" height="3.5" rx="0.5" />
            <rect x="317" y="35" width="2.5" height="3.5" rx="0.5" />
            <rect x="322" y="35" width="2.5" height="3.5" rx="0.5" />
          </g>
        </svg>

        {/* Sculpted Glossy Crimson Liquid Footer Border & Ascending Corner Splashes */}
        <svg
          viewBox="0 0 430 108"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-[108px]"
        >
          <defs>
            <linearGradient id={`m-footer-wave-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="38%" stopColor="#B91C32" />
              <stop offset="72%" stopColor="#990B20" />
              <stop offset="100%" stopColor="#650716" />
            </linearGradient>
            <linearGradient id={`m-footer-fold-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7F0D22" />
              <stop offset="50%" stopColor="#A9122A" />
              <stop offset="100%" stopColor="#5B0614" />
            </linearGradient>
            <linearGradient id={`m-footer-shine-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
              <stop offset="22%" stopColor="#FFE4E8" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#FDA4AF" stopOpacity="0.6" />
              <stop offset="78%" stopColor="#FFE4E8" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Left & Right Ascending Crimson Liquid Corner Splashes Framing the Bottom Dock */}
          <path
            d="M0 0 C 12 42, 46 66, 138 70 C 228 74, 336 66, 430 4 L 430 108 L 0 108 Z"
            fill={`url(#m-footer-wave-${uid})`}
          />

          {/* Secondary Layered Fluid Fold Along Lower Border */}
          <path
            d="M0 44 C 72 78, 152 84, 232 76 C 314 68, 378 72, 430 48 L 430 108 L 0 108 Z"
            fill={`url(#m-footer-fold-${uid})`}
            opacity="0.88"
          />

          {/* Deepest Crimson Bottom Fold */}
          <path
            d="M0 78 C 88 94, 174 82, 266 90 C 336 96, 392 90, 430 74 L 430 108 L 0 108 Z"
            fill="#560613"
            opacity="0.78"
          />

          {/* Primary Glossy Specular Edge Rim Sweeping Corner-to-Corner */}
          <path
            d="M2 5 C 16 44, 52 68, 142 72 C 232 76, 338 67, 428 8"
            fill="none"
            stroke={`url(#m-footer-shine-${uid})`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Flowing Inner Liquid Highlight Ribbon */}
          <g className="footer-blood-wave opacity-60">
            <path
              d="M0 64 Q 72 78, 144 64 T 288 64 T 432 64 T 576 64 T 720 64 T 860 64"
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
