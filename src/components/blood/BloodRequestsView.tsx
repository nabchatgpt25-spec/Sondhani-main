import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Droplet,
  Eye,
  Heart,
  HeartPulse,
  Phone,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { BloodGroup, BloodRequest, RequestStatus, UrgencyLevel } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { isPhoneMasked } from '../../utils/security';
import { Button, EmptyState, Skeleton } from '../ui';
import hospitalCorridorBlur from '../../assets/images/hospital_corridor_blur_1797366048546.jpg';

interface BloodRequestsViewProps {
  requests: BloodRequest[];
  isLoading?: boolean;
  isSignedIn?: boolean;
  onSelectRequest: (request: BloodRequest) => void;
  onPostRequest: () => void;
  onNotify?: (message: string) => void;
  isOffline?: boolean;
}

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Pending Triage',
  verified: 'Verified',
  active: 'Active',
  partially_fulfilled: 'Partial Match',
  fulfilled: 'Fulfilled',
  rejected: 'Closed',
  expired: 'Expired',
};

function formatRelativeAge(isoDate?: string): string {
  if (!isoDate) return 'Active';
  const ts = new Date(isoDate).getTime();
  if (Number.isNaN(ts)) return 'Recent';
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 2) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
}

function useStaggeredCountUp(
  target: number,
  ready: boolean,
  delayMs: number
): { value: number; isDone: boolean } {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [display, setDisplay] = useState<number>(prefersReduced ? target : 0);
  const [isDone, setIsDone] = useState<boolean>(prefersReduced);
  const currentRef = useRef<number>(prefersReduced ? target : 0);
  const hasPlayedInitialRef = useRef<boolean>(prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      currentRef.current = target;
      setDisplay(target);
      setIsDone(true);
      hasPlayedInitialRef.current = true;
      return;
    }

    if (!ready) {
      return;
    }

    const fromValue = hasPlayedInitialRef.current ? currentRef.current : 0;
    const effectiveDelay = hasPlayedInitialRef.current ? 0 : delayMs;

    if (target === fromValue) {
      setDisplay(target);
      if (hasPlayedInitialRef.current || target === 0) {
        setIsDone(true);
        hasPlayedInitialRef.current = true;
      }
      return;
    }

    setIsDone(false);
    const delta = Math.abs(target - fromValue);
    const durationMs = delta <= 3 ? 560 : delta <= 12 ? 780 : delta <= 40 ? 920 : 1080;

    let rafId = 0;
    const timerId = window.setTimeout(() => {
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth ease-out curve tuned so small and large counts step crisply
        const eased = delta <= 12 ? 1 - Math.pow(1 - progress, 2.6) : 1 - Math.pow(1 - progress, 4);
        const next = Math.round(fromValue + (target - fromValue) * eased);

        currentRef.current = next;
        setDisplay(next);

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          currentRef.current = target;
          setDisplay(target);
          setIsDone(true);
          hasPlayedInitialRef.current = true;
        }
      };

      rafId = requestAnimationFrame(step);
    }, effectiveDelay);

    return () => {
      window.clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [target, ready, delayMs, prefersReduced]);

  return { value: display, isDone };
}

function CardDropletEmblem({
  urgency,
  uid,
}: {
  urgency: UrgencyLevel;
  uid: string;
}) {
  const gradId = `card-drop-${urgency}-${uid}`;
  const glowId = `card-glow-${urgency}-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="relative w-[48px] h-[48px] sm:w-[78px] sm:h-[78px] shrink-0 flex items-center justify-center select-none pointer-events-none"
    >
      {/* Concentric Translucent Ripples */}
      <span className="absolute inset-0 rounded-full border border-[#EAB5C3]/55 dark:border-rose-400/15 bg-[radial-gradient(circle,rgba(247,204,217,0.34)_0%,rgba(255,255,255,0.08)_68%,transparent_100%)]" />
      <span className="absolute inset-[5px] sm:inset-[8px] rounded-full border border-[#EAB5C3]/65 dark:border-rose-400/20 bg-[radial-gradient(circle,rgba(255,255,255,0.68)_0%,rgba(246,196,210,0.22)_72%,transparent_100%)] dark:bg-white/[0.03]" />
      <span className="absolute inset-[10px] sm:inset-[16px] rounded-full bg-white/65 dark:bg-white/[0.04] shadow-[inset_0_1px_2px_rgba(255,255,255,0.9)]" />

      {/* 3D Glossy Crimson Droplet */}
      <svg
        viewBox="0 0 64 76"
        className="relative z-10 w-[26px] h-[30px] sm:w-[38px] sm:h-[44px] drop-shadow-[0_8px_14px_rgba(162,18,44,0.34)]"
      >
        <defs>
          <radialGradient id={gradId} cx="35%" cy="32%" r="72%">
            {urgency === 'urgent' ? (
              <>
                <stop offset="0%" stopColor="#FF97A4" />
                <stop offset="48%" stopColor="#E1465E" />
                <stop offset="100%" stopColor="#A61831" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#FF6B7E" />
                <stop offset="44%" stopColor="#D11734" />
                <stop offset="100%" stopColor="#6D0819" />
              </>
            )}
          </radialGradient>
          <linearGradient id={glowId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        <path
          d="M32 4 C32 4 9 30 9 47 C9 60.2 19.3 71 32 71 C44.7 71 55 60.2 55 47 C55 30 32 4 32 4 Z"
          fill={`url(#${gradId})`}
        />
        {/* Specular Rim Highlight */}
        <path
          d="M21 30 C16.8 36.8 16.4 45.2 20.6 52.2"
          fill="none"
          stroke={`url(#${glowId})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {urgency === 'critical' && (
          <path
            d="M14 47 L22 47 L25.5 39.5 L29.5 56 L33.5 35.5 L37.5 52 L40.5 47 L50 47"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.96"
          />
        )}

        {urgency === 'urgent' && (
          <path
            d="M32 22 C32 22 25 36 25 48 C25 53 28 57 32 57 C36 57 39 53 39 48 C39 36 32 22 32 22 Z"
            fill="rgba(255,255,255,0.22)"
          />
        )}

        {urgency === 'normal' && (
          <path
            d="M29 38 H35 V44 H41 V50 H35 V56 H29 V50 H23 V44 H29 Z"
            fill="#FFFFFF"
            opacity="0.96"
          />
        )}
      </svg>
    </div>
  );
}

export const BloodRequestsView: React.FC<BloodRequestsViewProps> = ({
  requests,
  isLoading = false,
  isSignedIn = false,
  onSelectRequest,
  onPostRequest,
  onNotify,
  isOffline,
}) => {
  const uid = useId().replace(/:/g, '');
  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [selectedUrgency, setSelectedUrgency] = useState<UrgencyLevel | 'ALL'>('ALL');
  const [showOpenOnly, setShowOpenOnly] = useState(true);
  const [onlyMyPledges, setOnlyMyPledges] = useState(false);
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const open = (requests || []).filter(
      (r) => r.status !== 'fulfilled' && r.status !== 'rejected' && r.status !== 'expired'
    );
    const critical = open.filter((r) => r.urgency === 'critical').length;
    const totalUnits = open.reduce((sum, r) => sum + (r.unitsRequired || 0), 0);
    const totalPledged = open.reduce((sum, r) => sum + (r.responsesCount || 0), 0);
    const myPledgesCount = (requests || []).filter((r) => r.hasPledged).length;
    return {
      openCount: open.length,
      criticalCount: critical,
      totalUnits,
      totalPledged,
      myPledgesCount,
    };
  }, [requests]);

  const urgencyCounts = useMemo(() => {
    const counts: Record<UrgencyLevel | 'ALL', number> = {
      ALL: 0,
      critical: 0,
      urgent: 0,
      normal: 0,
    };
    const q = query.trim().toLowerCase();
    for (const req of requests || []) {
      if (selectedGroup !== 'ALL' && req.bloodGroup !== selectedGroup) continue;
      if (onlyMyPledges && !req.hasPledged) continue;
      if (
        showOpenOnly &&
        (req.status === 'fulfilled' || req.status === 'rejected' || req.status === 'expired')
      ) {
        continue;
      }
      if (q) {
        const hay = `${req.bloodGroup} ${req.hospitalLocation} ${req.requesterName} ${req.additionalInfo || ''}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      counts.ALL += 1;
      if (req.urgency === 'critical' || req.urgency === 'urgent' || req.urgency === 'normal') {
        counts[req.urgency] += 1;
      }
    }
    return counts;
  }, [requests, selectedGroup, showOpenOnly, onlyMyPledges, query]);

  const handleToggleUrgency = (level: UrgencyLevel | 'ALL') => {
    setSelectedUrgency((prev) => (level !== 'ALL' && prev === level ? 'ALL' : level));
  };

  const statsReady = !isLoading || (requests && requests.length > 0);
  const animatedOpen = useStaggeredCountUp(summary.openCount, statsReady, 0);
  const animatedCritical = useStaggeredCountUp(summary.criticalCount, statsReady, 140);
  const animatedUnits = useStaggeredCountUp(summary.totalUnits, statsReady, 280);
  const animatedPledged = useStaggeredCountUp(summary.totalPledged, statsReady, 420);

  useEffect(() => {
    if (summary.myPledgesCount === 0 && onlyMyPledges) {
      setOnlyMyPledges(false);
    }
  }, [summary.myPledgesCount, onlyMyPledges]);

  const handleCopyAlert = async (req: BloodRequest) => {
    const shareText = [
      `[${req.urgency.toUpperCase()} BLOOD REQUEST — SONDHANI SZMC]`,
      `Blood Group: ${req.bloodGroup} (${req.unitsRequired} unit${req.unitsRequired > 1 ? 's' : ''})`,
      `Location: ${req.hospitalLocation}`,
      `When: ${req.requiredDate} • ${req.requiredTime}`,
      `Attendant: ${req.requesterName}`,
      `Respond on Sondhani SZMC: ${window.location.origin}/?tab=blood_requests`,
    ].join('\n');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareText);
      setCopiedId(req.id);
      onNotify?.('Emergency alert formatted & copied for WhatsApp / Messenger.');
      setTimeout(() => setCopiedId((prev) => (prev === req.id ? null : prev)), 2000);
    } catch {
      onNotify?.('Clipboard access is blocked in this browser — copy the request details directly.');
    }
  };

  const filtered = useMemo(() => {
    const urgencyRank: Record<UrgencyLevel, number> = { critical: 3, urgent: 2, normal: 1 };
    const list = (requests || []).filter((req) => {
      if (selectedGroup !== 'ALL' && req.bloodGroup !== selectedGroup) return false;
      if (selectedUrgency !== 'ALL' && req.urgency !== selectedUrgency) return false;
      if (onlyMyPledges && !req.hasPledged) return false;
      if (
        showOpenOnly &&
        (req.status === 'fulfilled' || req.status === 'rejected' || req.status === 'expired')
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${req.bloodGroup} ${req.hospitalLocation} ${req.requesterName} ${req.additionalInfo || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const aClosed = a.status === 'fulfilled' || a.status === 'rejected' || a.status === 'expired';
      const bClosed = b.status === 'fulfilled' || b.status === 'rejected' || b.status === 'expired';
      if (aClosed !== bClosed) return aClosed ? 1 : -1;
      const uDiff = urgencyRank[b.urgency] - urgencyRank[a.urgency];
      if (uDiff !== 0) return uDiff;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
  }, [requests, selectedGroup, selectedUrgency, showOpenOnly, onlyMyPledges, query]);

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-x-clip">
      {/* Floating Edge Red Blood Cell Bokeh Accents */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <div
          className="blood-cell-float hidden lg:block absolute top-[210px] -left-7 w-16 h-24 rounded-full blur-[2px] opacity-80 dark:opacity-35"
          style={{
            background:
              'radial-gradient(circle at 38% 36%, #E14761 0%, #9E132B 58%, #5D0614 100%)',
            boxShadow: 'inset 4px 6px 12px rgba(60,4,14,0.65)',
          }}
        />
        <div
          className="blood-cell-float hidden lg:block absolute top-[185px] -right-6 w-20 h-16 rounded-full blur-[2px] opacity-75 dark:opacity-35"
          style={{
            background:
              'radial-gradient(circle at 40% 35%, #E8546C 0%, #A91630 58%, #670818 100%)',
            boxShadow: 'inset -4px 4px 12px rgba(60,4,14,0.6)',
          }}
        />
        <div
          className="hidden xl:block absolute top-[265px] right-10 w-10 h-10 rounded-full blur-[1.5px] opacity-70 dark:opacity-30"
          style={{
            background:
              'radial-gradient(circle at 35% 32%, #F06A80 0%, #B41935 65%, #6A0A1B 100%)',
          }}
        />
      </div>

      {/* Main Centered Container */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-10 pt-2 sm:pt-3.5 pb-4 lg:pb-3 space-y-2 lg:space-y-3">
        {/* MOBILE & TABLET COMPACT THUMB-FRIENDLY HERO (< lg) */}
        <section className="lg:hidden relative rounded-[18px] overflow-hidden bg-[linear-gradient(155deg,rgba(255,255,255,0.82)_0%,rgba(255,240,245,0.72)_100%)] dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_12px_26px_-14px_rgba(145,42,68,0.18),inset_0_1px_0_rgba(255,255,255,0.96)] p-3 space-y-2">
          {/* Subtle Top-Right Corridor Blur Tint */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-4 -right-6 w-[52%] h-[110px] overflow-hidden opacity-40 dark:opacity-15"
            style={{
              maskImage:
                'radial-gradient(ellipse 85% 85% at 75% 35%, rgba(0,0,0,0.9) 15%, transparent 80%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 85% 85% at 75% 35%, rgba(0,0,0,0.9) 15%, transparent 80%)',
            }}
          >
            <img
              src={hospitalCorridorBlur}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover blur-[1.5px]"
            />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2.5">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/85 dark:bg-white/10 border border-[#F3C9D4] dark:border-white/15">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C81E37] shrink-0" />
                <span className="text-[9px] font-bold tracking-[0.05em] uppercase text-[#56424B] dark:text-[#D4D8D5] truncate">
                  24/7 SZMC BLOOD DISPATCH
                </span>
              </div>

              <h1 className="font-jakarta font-extrabold text-[22px] sm:text-[28px] leading-[1.08] tracking-[-0.03em] text-[#221921] dark:text-white">
                Active <span className="text-[#B41932] dark:text-[#FF5A72]">Blood</span> Requests
              </h1>

              <p className="text-[11.5px] sm:text-[12.5px] text-[#3B3036] dark:text-[#D4D8D5] leading-[1.32] line-clamp-2">
                Verified emergency &amp; scheduled requests at SZMC Bogura.
              </p>
            </div>

            {/* Compact 3D Droplet Emblem on Mobile */}
            <div className="relative w-[48px] h-[54px] flex items-center justify-center shrink-0 select-none pointer-events-none">
              <div
                className="absolute w-11 h-11 rounded-full blur-lg opacity-75 dark:opacity-35"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 196, 210, 0.95) 0%, rgba(225, 29, 72, 0.25) 65%, transparent 85%)',
                }}
              />
              <div
                className="absolute w-[46px] h-[16px] rounded-full border border-white/85 dark:border-white/25"
                style={{ transform: 'rotate(-14deg) translateY(3px)' }}
              />
              <svg
                viewBox="0 0 120 145"
                className="donor-droplet-float relative z-10 w-[38px] h-[46px] drop-shadow-[0_8px_12px_rgba(145,14,38,0.38)]"
              >
                <defs>
                  <radialGradient id={`hero-drop-mob-${uid}`} cx="36%" cy="34%" r="72%">
                    <stop offset="0%" stopColor="#FF8899" />
                    <stop offset="32%" stopColor="#E12545" />
                    <stop offset="72%" stopColor="#A50E28" />
                    <stop offset="100%" stopColor="#5C0514" />
                  </radialGradient>
                </defs>
                <path
                  d="M60 6 C60 6 16 58 16 90 C16 115.4 35.7 136 60 136 C84.3 136 104 115.4 104 90 C104 58 60 6 60 6 Z"
                  fill={`url(#hero-drop-mob-${uid})`}
                  stroke="rgba(255,220,228,0.58)"
                  strokeWidth="1.5"
                />
                <rect x="53" y="69" width="14" height="38" rx="2.5" fill="#FFFFFF" opacity="0.96" />
                <rect x="41" y="81" width="38" height="14" rx="2.5" fill="#FFFFFF" opacity="0.96" />
              </svg>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onPostRequest}
              className="emergency-btn-glow group relative overflow-hidden h-[36px] px-4 rounded-full bg-gradient-to-r from-[#E11D48] via-[#C81931] to-[#8F0E22] hover:brightness-110 ring-2 ring-rose-400/45 text-white text-[12.5px] font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all duration-200 hover:scale-[1.03] active:scale-[0.97] shrink-0"
            >
              <span aria-hidden="true" className="emergency-hover-ripple-1" />
              <span aria-hidden="true" className="emergency-hover-ripple-2" />
              <span aria-hidden="true" className="emergency-hover-ripple-3" />
              <span aria-hidden="true" className="donor-btn-sweep donor-btn-sweep-auto" />
              <HeartPulse className="emergency-heart-bounce relative z-10 w-4 h-4 shrink-0" />
              <span className="relative z-10">Post Blood Request</span>
            </button>

            <div className="flex items-center gap-1 min-w-0">
              <Activity className="w-3 h-3 text-[#C81E37] dark:text-[#FF5A72] shrink-0" />
              <span className="text-[11px] italic font-semibold text-[#B41932] dark:text-[#FF758F] truncate">
                Save lives
              </span>
              <Heart className="w-2.5 h-2.5 text-[#E11D48] fill-[#E11D48] shrink-0" />
            </div>
          </div>
        </section>

        {/* DESKTOP HERO HEADER BANNER (UNCHANGED lg+) */}
        <section className="hidden lg:block relative rounded-[24px] overflow-visible">
          {/* Soft-Focus Hospital Corridor Backdrop Blended on Right Half */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute -top-6 right-[-24px] w-[60%] h-[210px] overflow-hidden rounded-[28px]"
            style={{
              maskImage:
                'radial-gradient(ellipse 88% 92% at 68% 44%, rgba(0,0,0,0.92) 22%, rgba(0,0,0,0.5) 56%, transparent 90%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 88% 92% at 68% 44%, rgba(0,0,0,0.92) 22%, rgba(0,0,0,0.5) 56%, transparent 90%)',
            }}
          >
            <img
              src={hospitalCorridorBlur}
              alt=""
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-55 dark:opacity-20 blur-[1.5px] scale-105"
            />
            <div
              className="dark:hidden absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(253,248,250,0.95) 0%, rgba(250,234,240,0.45) 42%, rgba(244,205,217,0.32) 100%)',
              }}
            />
            <div
              className="hidden dark:block absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(11,14,17,0.94) 0%, rgba(18,23,30,0.55) 45%, rgba(18,23,30,0.4) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 pt-0.5 pb-1">
            {/* Left Column: Eyebrow + Headline + Copy + Tagline */}
            <div className="lg:col-span-7 space-y-2">
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/82 dark:bg-white/10 backdrop-blur-md border border-[#F3C9D4] dark:border-white/15 shadow-[0_4px_12px_-4px_rgba(140,40,65,0.14)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C81E37] shrink-0" />
                <span className="text-[10px] font-bold tracking-[0.06em] uppercase text-[#56424B] dark:text-[#D4D8D5] whitespace-nowrap">
                  24/7 SZMC TRANSFUSION DISPATCH BOARD
                </span>
              </div>

              <h1 className="font-jakarta font-extrabold text-[32px] sm:text-[38px] lg:text-[41px] leading-[1.04] tracking-[-0.03em] text-[#221921] dark:text-white">
                Active <span className="text-[#B41932] dark:text-[#FF5A72]">Blood</span> Requests
              </h1>

              <p className="text-[13.5px] sm:text-[14px] text-[#3B3036] dark:text-[#D4D8D5] max-w-[490px] leading-[1.42]">
                Browse verified emergency and scheduled blood calls at Shaheed Ziaur Rahman Medical College Hospital, Bogura, and pledge a unit directly.
              </p>

              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#C81E37] dark:text-[#FF5A72] shrink-0" />
                <span className="text-[12.5px] italic font-semibold text-[#B41932] dark:text-[#FF758F]">
                  Together, we can save lives
                </span>
                <Heart className="w-3 h-3 text-[#E11D48] fill-[#E11D48] shrink-0" />
              </div>
            </div>

            {/* Right Column: 3D Centerpiece Droplet + Script Callout + Post Blood Request CTA */}
            <div className="lg:col-span-5 relative flex flex-col sm:flex-row lg:flex-col items-center lg:items-end justify-between min-h-[145px] lg:min-h-[154px]">
              {/* Centerpiece 3D Droplet & Orbital Halo Rings */}
              <div className="relative lg:absolute lg:left-4 xl:left-6 lg:top-1/2 lg:-translate-y-1/2 flex items-center justify-center w-[170px] h-[152px] select-none pointer-events-none">
                {/* Ambient Pink Glow */}
                <div
                  className="absolute w-32 h-32 rounded-full blur-2xl opacity-75 dark:opacity-35"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(255, 196, 210, 0.9) 0%, rgba(225, 29, 72, 0.25) 60%, transparent 82%)',
                  }}
                />
                {/* Glowing Surface Base Reflection Disk */}
                <div
                  className="absolute bottom-2 w-28 h-6 rounded-full border border-white/85 dark:border-white/20"
                  style={{
                    background:
                      'radial-gradient(ellipse, rgba(255,255,255,0.88) 0%, rgba(248,195,209,0.48) 58%, transparent 80%)',
                    boxShadow: '0 6px 16px rgba(190, 30, 60, 0.22)',
                  }}
                />
                {/* Orbital Ring 1 */}
                <div
                  className="absolute w-[150px] h-[50px] rounded-full border-[1.5px] border-white/90 dark:border-white/30"
                  style={{
                    transform: 'rotate(-14deg) translateY(6px)',
                    boxShadow:
                      '0 0 12px rgba(255,255,255,0.78), inset 0 0 6px rgba(255,185,200,0.45)',
                  }}
                />
                {/* Orbital Ring 2 */}
                <div
                  className="absolute w-[136px] h-[42px] rounded-full border border-white/75 dark:border-white/20"
                  style={{
                    transform: 'rotate(11deg) translateY(11px)',
                    boxShadow: '0 0 10px rgba(255,255,255,0.6)',
                  }}
                />
                {/* 3D Glossy Crimson Blood Droplet with White Cross */}
                <svg
                  viewBox="0 0 120 145"
                  className="donor-droplet-float relative z-10 w-[94px] h-[112px] drop-shadow-[0_14px_22px_rgba(145,14,38,0.42)]"
                >
                  <defs>
                    <radialGradient id={`hero-drop-${uid}`} cx="36%" cy="34%" r="72%">
                      <stop offset="0%" stopColor="#FF8899" />
                      <stop offset="32%" stopColor="#E12545" />
                      <stop offset="72%" stopColor="#A50E28" />
                      <stop offset="100%" stopColor="#5C0514" />
                    </radialGradient>
                    <linearGradient id={`hero-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
                      <stop offset="55%" stopColor="rgba(255,255,255,0.22)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M60 6 C60 6 16 58 16 90 C16 115.4 35.7 136 60 136 C84.3 136 104 115.4 104 90 C104 58 60 6 60 6 Z"
                    fill={`url(#hero-drop-${uid})`}
                    stroke="rgba(255,220,228,0.58)"
                    strokeWidth="1.5"
                  />
                  {/* Curved Specular Gloss Highlight */}
                  <path
                    d="M36 56 C27.5 69 27 86 35 101"
                    fill="none"
                    stroke={`url(#hero-rim-${uid})`}
                    strokeWidth="5.5"
                    strokeLinecap="round"
                  />
                  {/* Soft Lower Rim Reflection */}
                  <path
                    d="M44 123 C54 129 70 128 80 120"
                    fill="none"
                    stroke="rgba(255,190,205,0.48)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {/* Crisp White Medical Cross */}
                  <rect x="53" y="69" width="14" height="38" rx="2.5" fill="#FFFFFF" opacity="0.96" />
                  <rect x="41" y="81" width="38" height="14" rx="2.5" fill="#FFFFFF" opacity="0.96" />
                </svg>
              </div>

              {/* Handwritten Callout Top-Right */}
              <div className="relative z-10 text-center lg:text-right lg:pr-2 select-none pointer-events-none">
                <div className="font-script font-bold text-[25px] sm:text-[28px] leading-[0.9] text-[#A4162D] dark:text-[#FF758F] -rotate-3">
                  <div>Give Blood</div>
                  <div>Give Hope</div>
                </div>
                <svg
                  viewBox="0 0 135 14"
                  aria-hidden="true"
                  className="w-[105px] h-2.5 ml-auto -mt-0.5 text-[#B91C32] dark:text-[#FF758F]"
                >
                  <path
                    d="M4 10 Q 68 1 130 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Primary Post Blood Request Pill CTA */}
              <div className="relative z-10 mt-2 lg:mt-auto">
                <button
                  type="button"
                  onClick={onPostRequest}
                  className="emergency-btn-glow group relative overflow-hidden h-[40px] px-6 rounded-full bg-gradient-to-r from-[#E11D48] via-[#C81931] to-[#8F0E22] hover:brightness-110 ring-2 ring-rose-400/45 text-white text-[13.5px] font-bold inline-flex items-center gap-2 whitespace-nowrap transition-all duration-200 hover:scale-105 active:scale-[0.97]"
                >
                  <span aria-hidden="true" className="emergency-hover-ripple-1" />
                  <span aria-hidden="true" className="emergency-hover-ripple-2" />
                  <span aria-hidden="true" className="emergency-hover-ripple-3" />
                  <span aria-hidden="true" className="donor-btn-sweep donor-btn-sweep-auto" />
                  <HeartPulse className="emergency-heart-bounce relative z-10 w-4 h-4 shrink-0" />
                  <span className="relative z-10">Post Blood Request</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {isOffline && (
          <div className="rounded-2xl bg-amber-950/30 border border-amber-500/50 p-4 text-amber-200 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            <span>You are currently offline. Showing cached blood requests.</span>
          </div>
        )}

        {/* 4-CARD LIVE DISPATCH METRICS STRIP */}
        <section
          aria-label="Live dispatch summary"
          className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 sm:gap-2.5 lg:gap-3"
        >
          {/* Card 1: ACTIVE REQUESTS */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[14px] lg:rounded-[18px] bg-white/76 dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_10px_24px_-10px_rgba(155,45,70,0.14),inset_0_1px_0_rgba(255,255,255,0.96)] px-2.5 py-2 sm:px-3 sm:py-2.5 lg:px-3.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-[linear-gradient(180deg,#FDEBEF_0%,#F9CFD9_100%)] dark:bg-rose-950/50 border border-white/95 dark:border-rose-400/20 shadow-[0_6px_14px_-4px_rgba(185,28,50,0.16)] flex items-center justify-center shrink-0">
                <Phone className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#B41932] dark:text-[#FF758F]" />
              </div>
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] uppercase text-[#5E4E55] dark:text-[#9BA6A3] whitespace-nowrap truncate">
                  ACTIVE REQUESTS
                </div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="font-jakarta text-[18px] sm:text-[20px] lg:text-[22px] leading-none font-extrabold text-[#1F161D] dark:text-white tabular-nums">
                    {animatedOpen.value.toLocaleString()}
                  </span>
                  {summary.openCount > 0 && (
                    <motion.span
                      initial={{ opacity: 0, x: -3 }}
                      animate={{
                        opacity: animatedOpen.isDone ? 1 : 0,
                        x: animatedOpen.isDone ? 0 : -3,
                      }}
                      transition={{ duration: 0.25 }}
                      className="text-[10.5px] lg:text-[11px] font-bold text-[#15803D] dark:text-emerald-400 tabular-nums"
                    >
                      ↑ +1
                    </motion.span>
                  )}
                </div>
              </div>
            </div>
            {/* Smooth Pink Sparkline — Live Continuous Pulse */}
            <svg viewBox="0 0 76 34" aria-hidden="true" className="hidden sm:block w-[66px] h-[28px] shrink-0 overflow-visible">
              <defs>
                <linearGradient id={`spark-open-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E11D48" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d="M2 30 C16 29, 26 24, 38 24 C49 24, 58 8, 72 5 L72 34 L2 34 Z"
                fill={`url(#spark-open-${uid})`}
                animate={{ opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
              <path
                d="M2 30 C16 29, 26 24, 38 24 C49 24, 58 8, 72 5"
                fill="none"
                stroke="#E8899E"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.55"
              />
              <motion.path
                d="M2 30 C16 29, 26 24, 38 24 C49 24, 58 8, 72 5"
                fill="none"
                stroke="#D9264B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="24 96"
                animate={{ strokeDashoffset: [120, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              />
              <motion.circle
                cx="72"
                cy="5"
                r="2.4"
                fill="#E11D48"
                animate={{ r: [2.2, 6, 2.2], opacity: [0.65, 0, 0.65] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
              />
              <circle cx="72" cy="5" r="2.2" fill="#E11D48" />
            </svg>
          </motion.div>

          {/* Card 2: EMERGENCY */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[14px] lg:rounded-[18px] bg-white/76 dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_10px_24px_-10px_rgba(155,45,70,0.14),inset_0_1px_0_rgba(255,255,255,0.96)] px-2.5 py-2 sm:px-3 sm:py-2.5 lg:px-3.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-[linear-gradient(180deg,#FDE9EE_0%,#F8C7D3_100%)] dark:bg-rose-950/50 border border-white/95 dark:border-rose-400/20 shadow-[0_6px_14px_-4px_rgba(185,28,50,0.18)] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#C81E37] dark:text-[#FF758F]" />
              </div>
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] uppercase text-[#5E4E55] dark:text-[#9BA6A3] whitespace-nowrap truncate">
                  EMERGENCY
                </div>
                <div className="font-jakarta text-[18px] sm:text-[20px] lg:text-[22px] leading-none font-extrabold text-[#1F161D] dark:text-white tabular-nums mt-0.5">
                  {animatedCritical.value.toLocaleString()}
                </div>
              </div>
            </div>
            {/* Peaked Crimson Pulse Sparkline — Live ECG Sweep */}
            <svg viewBox="0 0 76 34" aria-hidden="true" className="hidden sm:block w-[66px] h-[28px] shrink-0 overflow-visible">
              <defs>
                <linearGradient id={`spark-crit-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E11D48" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d="M2 30 C16 28, 22 14, 31 15 C38 16, 44 26, 51 19 C59 10, 62 4, 72 19 L72 34 L2 34 Z"
                fill={`url(#spark-crit-${uid})`}
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
              />
              <path
                d="M2 30 C16 28, 22 14, 31 15 C38 16, 44 26, 51 19 C59 10, 62 4, 72 19"
                fill="none"
                stroke="#F294A8"
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.5"
              />
              <motion.path
                d="M2 30 C16 28, 22 14, 31 15 C38 16, 44 26, 51 19 C59 10, 62 4, 72 19"
                fill="none"
                stroke="#E11D48"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="26 108"
                animate={{ strokeDashoffset: [134, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
              />
              <motion.circle
                cx="72"
                cy="19"
                r="2.4"
                fill="#E11D48"
                animate={{ r: [2.2, 6, 2.2], opacity: [0.7, 0, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
              />
              <circle cx="72" cy="19" r="2.2" fill="#E11D48" />
            </svg>
          </motion.div>

          {/* Card 3: BAGS NEEDED */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[14px] lg:rounded-[18px] bg-white/76 dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_10px_24px_-10px_rgba(155,45,70,0.14),inset_0_1px_0_rgba(255,255,255,0.96)] px-2.5 py-2 sm:px-3 sm:py-2.5 lg:px-3.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-[linear-gradient(180deg,#FDEBEF_0%,#F8CBD7_100%)] dark:bg-rose-950/50 border border-white/95 dark:border-rose-400/20 shadow-[0_6px_14px_-4px_rgba(185,28,50,0.16)] flex items-center justify-center shrink-0">
                <Droplet className="w-3.5 h-3.5 lg:w-4 lg:h-4 text-[#B91C32] fill-[#B91C32] dark:text-[#FF758F] dark:fill-[#FF758F]" />
              </div>
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] uppercase text-[#5E4E55] dark:text-[#9BA6A3] whitespace-nowrap truncate">
                  BAGS NEEDED
                </div>
                <div className="font-jakarta text-[18px] sm:text-[20px] lg:text-[22px] leading-none font-extrabold text-[#1F161D] dark:text-white tabular-nums mt-0.5">
                  {animatedUnits.value.toLocaleString()}
                </div>
              </div>
            </div>
            {/* Ascending Pink Mobile-Signal Bars — Step Up, Up, Up then Down & Repeat */}
            <svg viewBox="0 0 72 34" aria-hidden="true" className="hidden sm:block w-[62px] h-[28px] shrink-0">
              {[
                { x: 4, h: 10, o: 0.65 },
                { x: 15, h: 13, o: 0.72 },
                { x: 26, h: 16, o: 0.8 },
                { x: 37, h: 20, o: 0.88 },
                { x: 48, h: 24, o: 0.94 },
                { x: 59, h: 27, o: 1 },
              ].map((bar, idx) => {
                const tStart = 0.02 + idx * 0.09;
                const tPeak = tStart + 0.09;
                const minH = 3;
                return (
                  <g key={bar.x}>
                    <rect
                      x={bar.x}
                      y={33 - bar.h}
                      width="7"
                      height={bar.h}
                      rx="2"
                      fill="#EE8FA6"
                      opacity="0.2"
                    />
                    <motion.rect
                      x={bar.x}
                      width="7"
                      rx="2"
                      fill="#E56B8A"
                      initial={{ y: 33 - minH, height: minH, opacity: 0.25 }}
                      animate={{
                        y: [33 - minH, 33 - minH, 33 - bar.h, 33 - bar.h, 33 - minH, 33 - minH],
                        height: [minH, minH, bar.h, bar.h, minH, minH],
                        opacity: [0.25, 0.25, bar.o, bar.o, 0.25, 0.25],
                      }}
                      transition={{
                        duration: 2.2,
                        times: [0, tStart, tPeak, 0.68, 0.84, 1],
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  </g>
                );
              })}
            </svg>
          </motion.div>

          {/* Card 4: DONORS READY */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[14px] lg:rounded-[18px] bg-white/76 dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_10px_24px_-10px_rgba(155,45,70,0.14),inset_0_1px_0_rgba(255,255,255,0.96)] px-2.5 py-2 sm:px-3 sm:py-2.5 lg:px-3.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <div className="w-8 h-8 sm:w-9 sm:h-9 lg:w-10 lg:h-10 rounded-full bg-[linear-gradient(180deg,#E7F8EE_0%,#CDEFD9_100%)] dark:bg-emerald-950/60 border border-white/95 dark:border-emerald-400/20 shadow-[0_6px_14px_-4px_rgba(22,163,74,0.18)] flex items-center justify-center shrink-0">
                <span className="w-5 h-5 lg:w-6 lg:h-6 rounded-full bg-[linear-gradient(180deg,#34D399_0%,#16A34A_100%)] flex items-center justify-center shadow-xs">
                  <Check className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-white stroke-[2.75]" />
                </span>
              </div>
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] font-semibold tracking-[0.04em] sm:tracking-[0.06em] uppercase text-[#5E4E55] dark:text-[#9BA6A3] whitespace-nowrap truncate">
                  DONORS READY
                </div>
                <div className="font-jakarta text-[18px] sm:text-[20px] lg:text-[22px] leading-none font-extrabold text-[#1F161D] dark:text-white tabular-nums mt-0.5">
                  {animatedPledged.value.toLocaleString()}
                </div>
              </div>
            </div>
            {/* Ascending Mint Mobile-Signal Bars — Step Up, Up, Up then Down & Repeat */}
            <svg viewBox="0 0 72 34" aria-hidden="true" className="hidden sm:block w-[62px] h-[28px] shrink-0 overflow-visible">
              {[
                { x: 4, h: 10, o: 0.65 },
                { x: 15, h: 13, o: 0.72 },
                { x: 26, h: 16, o: 0.8 },
                { x: 37, h: 20, o: 0.88 },
                { x: 48, h: 24, o: 0.94 },
                { x: 59, h: 27, o: 1 },
              ].map((bar, idx) => {
                const tStart = 0.02 + idx * 0.09;
                const tPeak = tStart + 0.09;
                const minH = 3;
                return (
                  <g key={bar.x}>
                    <rect
                      x={bar.x}
                      y={33 - bar.h}
                      width="7"
                      height={bar.h}
                      rx="2"
                      fill="#95D5B2"
                      opacity="0.22"
                    />
                    <motion.rect
                      x={bar.x}
                      width="7"
                      rx="2"
                      fill="#52B788"
                      initial={{ y: 33 - minH, height: minH, opacity: 0.25 }}
                      animate={{
                        y: [33 - minH, 33 - minH, 33 - bar.h, 33 - bar.h, 33 - minH, 33 - minH],
                        height: [minH, minH, bar.h, bar.h, minH, minH],
                        opacity: [0.25, 0.25, bar.o, bar.o, 0.25, 0.25],
                      }}
                      transition={{
                        duration: 2.2,
                        times: [0, tStart, tPeak, 0.68, 0.84, 1],
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  </g>
                );
              })}
              <path
                d="M7 22 Q 36 16, 63 4"
                fill="none"
                stroke="#2E8B57"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.35"
              />
              <motion.path
                d="M7 22 Q 36 16, 63 4"
                fill="none"
                stroke="#16A34A"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeDasharray="20 75"
                animate={{ strokeDashoffset: [95, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              />
              <motion.circle
                cx="63"
                cy="4"
                r="2.4"
                fill="#16A34A"
                animate={{ r: [2.2, 6, 2.2], opacity: [0.7, 0, 0.7] }}
                transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
              />
              <circle cx="63" cy="4" r="2.2" fill="#16A34A" />
            </svg>
          </motion.div>
        </section>

        {/* MOBILE & TABLET THUMB-FRIENDLY SEARCH & FILTER DOCK (< lg) */}
        <section aria-label="Search and filter blood requests" className="lg:hidden space-y-1.5">
          {/* Compact Search Bar */}
          <div className="h-[38px] rounded-xl bg-white/88 dark:bg-[#12171E]/88 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_8px_20px_-10px_rgba(145,42,68,0.16),inset_0_1px_0_rgba(255,255,255,0.98)] px-3 flex items-center gap-2">
            <Search className="w-3.5 h-3.5 text-[#4E3F47] dark:text-[#9BA6A3] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ward, hospital, or blood group..."
              aria-label="Search ward, hospital, or blood group"
              className="w-full bg-transparent text-[16px] sm:text-[13.5px] text-[#221921] dark:text-white placeholder-[#5B4D54] dark:placeholder-[#9BA6A3] border-0 outline-none focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="w-6 h-6 rounded-full bg-[#F5E8EC] dark:bg-white/10 text-[#5B4D54] dark:text-white flex items-center justify-center shrink-0 active:scale-95"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Horizontal Swipeable Blood Group Rail */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-3 px-3">
            <button
              type="button"
              onClick={() => setSelectedGroup('ALL')}
              className={`h-[32px] px-3 rounded-full text-[12px] font-semibold inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                selectedGroup === 'ALL'
                  ? 'bg-[linear-gradient(180deg,#9E172E_0%,#760E20_100%)] text-white shadow-[0_4px_12px_-4px_rgba(142,17,40,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]'
                  : 'bg-white/86 dark:bg-[#161C24] text-[#2B1F25] dark:text-[#F4F2ED] border border-white/95 dark:border-white/12 shadow-[0_3px_8px_-4px_rgba(140,40,65,0.14)]'
              }`}
            >
              <Droplet
                className={`w-3 h-3 shrink-0 ${
                  selectedGroup === 'ALL' ? 'fill-white text-white' : 'fill-[#B91C32] text-[#B91C32]'
                }`}
              />
              <span>All</span>
            </button>

            {BLOOD_GROUPS.map((bg) => {
              const active = selectedGroup === bg;
              return (
                <button
                  key={bg}
                  type="button"
                  onClick={() => setSelectedGroup(bg)}
                  className={`h-[32px] min-w-[40px] px-3 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                    active
                      ? 'bg-[linear-gradient(180deg,#9E172E_0%,#760E20_100%)] text-white shadow-[0_4px_12px_-4px_rgba(142,17,40,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]'
                      : 'bg-white/86 dark:bg-[#161C24] text-[#2B1F25] dark:text-[#F4F2ED] border border-white/95 dark:border-white/12 shadow-[0_3px_8px_-4px_rgba(140,40,65,0.14)]'
                  }`}
                >
                  {bg}
                </button>
              );
            })}
          </div>

          {/* Horizontal Swipeable Quick-Filter Chips (Urgency + Open Only + Reset) */}
          <div
            role="group"
            aria-label="Filter requests by urgency status"
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar -mx-3 px-3"
          >
            {(
              [
                {
                  id: 'ALL',
                  label: 'All',
                  activeClass: 'bg-[#2A1E24] dark:bg-white text-white dark:text-[#12171E] shadow-xs',
                  idleClass:
                    'bg-white/80 dark:bg-white/8 text-[#3A2E34] dark:text-[#D4D8D5] border border-white/95 dark:border-white/12',
                  countActiveClass: 'bg-white/20 dark:bg-[#12171E]/15 text-current',
                  countIdleClass: 'bg-[#EFECE5] dark:bg-white/10 text-[#52434A] dark:text-[#CBD2D0]',
                },
                {
                  id: 'critical',
                  label: 'Critical',
                  activeClass:
                    'bg-[#B91C32] dark:bg-rose-600 text-white shadow-[0_4px_12px_-4px_rgba(185,28,50,0.45)]',
                  idleClass:
                    'bg-white/85 dark:bg-white/8 text-[#8E1128] dark:text-rose-200 border border-[#F3C9D4] dark:border-rose-500/25',
                  countActiveClass: 'bg-white/20 text-white',
                  countIdleClass: 'bg-[#FAD4DC]/80 dark:bg-rose-950/70 text-[#8E1128] dark:text-rose-200',
                },
                {
                  id: 'urgent',
                  label: 'Urgent',
                  activeClass:
                    'bg-[#B45309] dark:bg-amber-600 text-white shadow-[0_4px_12px_-4px_rgba(180,83,9,0.4)]',
                  idleClass:
                    'bg-white/85 dark:bg-white/8 text-[#9A4A0D] dark:text-amber-200 border border-[#F5D8A8] dark:border-amber-500/25',
                  countActiveClass: 'bg-white/20 text-white',
                  countIdleClass: 'bg-[#FDE4BA]/85 dark:bg-amber-950/70 text-[#9A4A0D] dark:text-amber-200',
                },
                {
                  id: 'normal',
                  label: 'Normal',
                  activeClass:
                    'bg-[#1E4A8A] dark:bg-sky-600 text-white shadow-[0_4px_12px_-4px_rgba(30,74,138,0.4)]',
                  idleClass:
                    'bg-white/85 dark:bg-white/8 text-[#1E4A8A] dark:text-sky-200 border border-[#C6DCF7] dark:border-sky-500/25',
                  countActiveClass: 'bg-white/20 text-white',
                  countIdleClass: 'bg-[#D8E8FC]/85 dark:bg-sky-950/70 text-[#1E4A8A] dark:text-sky-200',
                },
              ] as const
            ).map((opt) => {
              const active = selectedUrgency === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleToggleUrgency(opt.id)}
                  className={`h-[30px] pl-2.5 pr-1.5 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                    active ? opt.activeClass : opt.idleClass
                  }`}
                >
                  {opt.id === 'critical' && (
                    <Zap className="w-3 h-3 fill-current shrink-0" />
                  )}
                  {opt.id === 'urgent' && (
                    <AlertTriangle className="w-3 h-3 shrink-0" />
                  )}
                  {opt.id === 'normal' && (
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        active ? 'bg-white' : 'bg-[#1E4A8A] dark:bg-sky-300'
                      }`}
                    />
                  )}
                  <span>{opt.label}</span>
                  <span
                    className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold inline-flex items-center justify-center tabular-nums ${
                      active ? opt.countActiveClass : opt.countIdleClass
                    }`}
                  >
                    {urgencyCounts[opt.id]}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowOpenOnly((prev) => !prev)}
              className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                showOpenOnly
                  ? 'bg-[#FAD4DC]/90 dark:bg-rose-950/70 text-[#8E1128] dark:text-rose-200 border border-[#F2A7B8] dark:border-rose-700/50'
                  : 'bg-white/80 dark:bg-white/8 text-[#3A2E34] dark:text-[#D4D8D5] border border-white/95 dark:border-white/12'
              }`}
            >
              {showOpenOnly && <Check className="w-3 h-3 stroke-[2.5]" />}
              <span>Open Only</span>
            </button>

            {(summary.myPledgesCount > 0 || onlyMyPledges) && (
              <button
                type="button"
                onClick={() => setOnlyMyPledges((prev) => !prev)}
                className={`h-[30px] px-3 rounded-full text-[11.5px] font-semibold inline-flex items-center gap-1 transition-all whitespace-nowrap shrink-0 active:scale-95 ${
                  onlyMyPledges
                    ? 'bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#166534] dark:text-emerald-300 border border-[#86EFAC]'
                    : 'bg-white/80 dark:bg-white/8 text-[#3A2E34] dark:text-[#D4D8D5] border border-white/95 dark:border-white/12'
                }`}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>My Pledges ({summary.myPledgesCount})</span>
              </button>
            )}

            {(selectedGroup !== 'ALL' ||
              selectedUrgency !== 'ALL' ||
              !showOpenOnly ||
              onlyMyPledges ||
              query.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setSelectedGroup('ALL');
                  setSelectedUrgency('ALL');
                  setShowOpenOnly(true);
                  setOnlyMyPledges(false);
                  setQuery('');
                }}
                className="h-[30px] px-2.5 rounded-full text-[11px] font-semibold text-[#9E162B] dark:text-[#FF758F] bg-white/75 dark:bg-white/10 whitespace-nowrap shrink-0 active:scale-95"
              >
                Reset ({filtered.length})
              </button>
            )}
          </div>
        </section>

        {/* DESKTOP UNIFIED SEARCH + URGENCY BAR & BLOOD GROUP FILTER STRIP (UNCHANGED lg+) */}
        <section className="hidden lg:block space-y-2.5">
          {/* Unified Pill Search + Urgency Select */}
          <div className="rounded-2xl sm:rounded-full bg-white/84 dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_10px_26px_-10px_rgba(145,42,68,0.15),inset_0_1px_0_rgba(255,255,255,0.98)] flex flex-col sm:flex-row items-stretch sm:items-center overflow-hidden">
            <div className="flex-1 flex items-center gap-3 px-4 py-2">
              <Search className="w-4 h-4 text-[#4E3F47] dark:text-[#9BA6A3] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ward, hospital location, patient details..."
                aria-label="Search ward, hospital location, or patient details"
                className="w-full bg-transparent text-[13px] sm:text-[13.5px] text-[#221921] dark:text-white placeholder-[#5B4D54] dark:placeholder-[#9BA6A3] border-0 outline-none focus:outline-none focus-visible:outline-none"
              />
            </div>

            <div className="hidden sm:block w-px h-5 bg-[#E5D4DA] dark:bg-white/12 shrink-0" />
            <div className="sm:hidden h-px w-full bg-[#E5D4DA] dark:bg-white/12" />

            <div className="relative flex items-center sm:min-w-[205px]">
              <select
                aria-label="Filter by urgency level"
                value={selectedUrgency}
                onChange={(e) => setSelectedUrgency(e.target.value as UrgencyLevel | 'ALL')}
                className="w-full appearance-none bg-transparent pl-4 pr-9 py-2 text-[13px] font-medium text-[#221921] dark:text-white border-0 outline-none cursor-pointer"
              >
                <option value="ALL" className="text-[#202A29] bg-white dark:bg-[#12171E] dark:text-white">
                  All Urgency Levels
                </option>
                <option value="critical" className="text-[#202A29] bg-white dark:bg-[#12171E] dark:text-white">
                  Critical Only
                </option>
                <option value="urgent" className="text-[#202A29] bg-white dark:bg-[#12171E] dark:text-white">
                  Urgent Only
                </option>
                <option value="normal" className="text-[#202A29] bg-white dark:bg-[#12171E] dark:text-white">
                  Scheduled / Normal
                </option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#3F3139] dark:text-[#9BA6A3] absolute right-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Quick-Filter Toggle Bar (Urgency Status) */}
          <div className="flex items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filter requests by urgency status"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-white/78 dark:bg-[#12171E]/85 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_8px_20px_-10px_rgba(145,42,68,0.14),inset_0_1px_0_rgba(255,255,255,0.96)]"
            >
              {(
                [
                  {
                    id: 'ALL',
                    label: 'All Statuses',
                    activeClass:
                      'bg-[#2A1E24] dark:bg-white text-white dark:text-[#12171E] shadow-xs',
                    idleClass:
                      'text-[#3A2E34] dark:text-[#D4D8D5] hover:bg-[#F7EEF1] dark:hover:bg-white/8',
                    badgeActive: 'bg-white/20 dark:bg-[#12171E]/15 text-current',
                    badgeIdle: 'bg-[#EFECE5] dark:bg-white/10 text-[#52434A] dark:text-[#CBD2D0]',
                  },
                  {
                    id: 'critical',
                    label: 'Critical',
                    activeClass:
                      'bg-[linear-gradient(180deg,#C81E37_0%,#9E1329_100%)] text-white shadow-[0_6px_14px_-4px_rgba(185,28,50,0.48)]',
                    idleClass:
                      'text-[#8E1128] dark:text-rose-200 hover:bg-[#FAD4DC]/55 dark:hover:bg-rose-950/50',
                    badgeActive: 'bg-white/22 text-white',
                    badgeIdle: 'bg-[#FAD4DC]/80 dark:bg-rose-950/70 text-[#8E1128] dark:text-rose-200',
                  },
                  {
                    id: 'urgent',
                    label: 'Urgent',
                    activeClass:
                      'bg-[linear-gradient(180deg,#D97706_0%,#B45309_100%)] text-white shadow-[0_6px_14px_-4px_rgba(180,83,9,0.42)]',
                    idleClass:
                      'text-[#9A4A0D] dark:text-amber-200 hover:bg-[#FDE4BA]/60 dark:hover:bg-amber-950/50',
                    badgeActive: 'bg-white/22 text-white',
                    badgeIdle: 'bg-[#FDE4BA]/85 dark:bg-amber-950/70 text-[#9A4A0D] dark:text-amber-200',
                  },
                  {
                    id: 'normal',
                    label: 'Normal',
                    activeClass:
                      'bg-[linear-gradient(180deg,#2563EB_0%,#1E4A8A_100%)] text-white shadow-[0_6px_14px_-4px_rgba(30,74,138,0.42)]',
                    idleClass:
                      'text-[#1E4A8A] dark:text-sky-200 hover:bg-[#D8E8FC]/60 dark:hover:bg-sky-950/50',
                    badgeActive: 'bg-white/22 text-white',
                    badgeIdle: 'bg-[#D8E8FC]/85 dark:bg-sky-950/70 text-[#1E4A8A] dark:text-sky-200',
                  },
                ] as const
              ).map((opt) => {
                const active = selectedUrgency === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleUrgency(opt.id)}
                    className={`h-[30px] pl-3 pr-2 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
                      active ? opt.activeClass : opt.idleClass
                    }`}
                  >
                    {opt.id === 'critical' && (
                      <Zap className="w-3.5 h-3.5 fill-current shrink-0" />
                    )}
                    {opt.id === 'urgent' && (
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {opt.id === 'normal' && (
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          active ? 'bg-white' : 'bg-[#2563EB] dark:bg-sky-300'
                        }`}
                      />
                    )}
                    <span>{opt.label}</span>
                    <span
                      className={`min-w-[20px] h-[18px] px-1.5 rounded-full text-[10.5px] font-bold inline-flex items-center justify-center tabular-nums ${
                        active ? opt.badgeActive : opt.badgeIdle
                      }`}
                    >
                      {urgencyCounts[opt.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-[12px] text-[#5B4D54] dark:text-[#9BA6A3] font-medium">
              <span className="tabular-nums">
                Showing <strong className="text-[#221921] dark:text-white">{filtered.length}</strong>{' '}
                {filtered.length === 1 ? 'request' : 'requests'}
              </span>
              {selectedUrgency !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedUrgency('ALL')}
                  className="inline-flex items-center gap-1 text-[#9E162B] dark:text-[#FF758F] hover:underline font-semibold cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Blood Group Filter Pills + Show Open Requests Only */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedGroup('ALL')}
                className={`h-[30px] px-3.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
                  selectedGroup === 'ALL'
                    ? 'bg-[linear-gradient(180deg,#9E172E_0%,#760E20_100%)] text-white shadow-[0_6px_16px_-5px_rgba(142,17,40,0.48),inset_0_1px_0_rgba(255,255,255,0.3)]'
                    : 'bg-white/80 dark:bg-[#161C24] text-[#2B1F25] dark:text-[#F4F2ED] border border-white/95 dark:border-white/12 shadow-[0_4px_10px_-4px_rgba(140,40,65,0.14)] hover:bg-white'
                }`}
              >
                <Droplet
                  className={`w-3 h-3 shrink-0 ${
                    selectedGroup === 'ALL' ? 'fill-white text-white' : 'fill-[#B91C32] text-[#B91C32]'
                  }`}
                />
                <span>All Groups</span>
              </button>

              {BLOOD_GROUPS.map((bg) => {
                const active = selectedGroup === bg;
                return (
                  <button
                    key={bg}
                    type="button"
                    onClick={() => setSelectedGroup(bg)}
                    className={`h-[30px] min-w-[40px] px-3 rounded-full text-[12px] font-semibold transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[linear-gradient(180deg,#9E172E_0%,#760E20_100%)] text-white shadow-[0_6px_16px_-5px_rgba(142,17,40,0.48),inset_0_1px_0_rgba(255,255,255,0.3)]'
                        : 'bg-white/80 dark:bg-[#161C24] text-[#2B1F25] dark:text-[#F4F2ED] border border-white/95 dark:border-white/12 shadow-[0_4px_10px_-4px_rgba(140,40,65,0.14)] hover:bg-white'
                    }`}
                  >
                    {bg}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3.5">
              {(summary.myPledgesCount > 0 || onlyMyPledges) && (
                <label className="flex items-center gap-1.5 text-[12px] text-[#234036] dark:text-[#A3D1BD] cursor-pointer select-none font-semibold">
                  <input
                    type="checkbox"
                    checked={onlyMyPledges}
                    onChange={(e) => setOnlyMyPledges(e.target.checked)}
                    className="w-3.5 h-3.5 rounded accent-[#16A34A]"
                  />
                  <span>My Pledges ({summary.myPledgesCount})</span>
                </label>
              )}

              <label className="flex items-center gap-2 text-[12px] font-medium text-[#221921] dark:text-[#F4F2ED] cursor-pointer select-none">
                <span className="relative inline-flex items-center justify-center w-4 h-4">
                  <input
                    type="checkbox"
                    checked={showOpenOnly}
                    onChange={(e) => setShowOpenOnly(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="w-4 h-4 rounded-[4px] border border-[#C9AEB7] dark:border-white/25 bg-white/80 dark:bg-white/10 peer-checked:bg-[#8E1128] peer-checked:border-[#8E1128] transition-colors flex items-center justify-center shadow-xs">
                    {showOpenOnly && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                  </span>
                </span>
                <span>Show Open Requests Only</span>
              </label>
            </div>
          </div>
        </section>

        {/* REQUESTS GRID */}
        {isLoading && (requests || []).length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="rounded-[24px] bg-white/75 dark:bg-[#12171E]/80 backdrop-blur-xl border border-white/95 dark:border-white/12 p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-6 w-36 rounded-full" />
                  <Skeleton className="h-8 w-10 rounded-[10px]" />
                </div>
                <Skeleton className="h-7 w-44" />
                <div className="space-y-2 py-2">
                  <Skeleton className="h-3.5 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
                <div className="flex gap-2.5">
                  <Skeleton className="h-10 w-28 rounded-full" />
                  <Skeleton className="h-10 flex-1 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 className="w-7 h-7 text-[var(--accent-sage-ink)]" />}
            title="No Matching Blood Requests"
            description="There are no emergency or scheduled patient calls matching your current filters right now."
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedGroup('ALL');
                  setSelectedUrgency('ALL');
                  setShowOpenOnly(true);
                  setOnlyMyPledges(false);
                  setQuery('');
                }}
              >
                Reset Filters
              </Button>
            }
            className="max-w-lg mx-auto bg-white/80 dark:bg-[#12171E]/85 backdrop-blur-xl border-white/95"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-4">
            {filtered.map((req) => {
              const isClosed =
                req.status === 'fulfilled' || req.status === 'rejected' || req.status === 'expired';
              const isCritical = req.urgency === 'critical';
              const isUrgent = req.urgency === 'urgent';
              const isCriticalOpen = isCritical && !isClosed;

              return (
                <article
                  key={req.id}
                  className="group relative rounded-[18px] lg:rounded-[20px] overflow-hidden bg-[linear-gradient(165deg,rgba(255,255,255,0.88)_0%,rgba(255,247,249,0.78)_100%)] dark:bg-[#12171E]/88 backdrop-blur-xl border border-white/95 dark:border-white/12 shadow-[0_14px_30px_-12px_rgba(155,45,70,0.18),inset_0_1.5px_0_rgba(255,255,255,0.98)] p-3 lg:p-4 flex flex-col justify-between gap-2 lg:gap-3 transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {/* Subtle Luminous Top-Left Glow on Critical Card */}
                  {isCriticalOpen && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -left-10 w-40 h-24 rounded-full blur-2xl opacity-65 dark:opacity-25"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(244, 63, 94, 0.34) 0%, transparent 72%)',
                      }}
                    />
                  )}

                  {/* Decorative Corner Crimson Ribbon Curves (Bottom-Left & Bottom-Right) */}
                  <svg
                    viewBox="0 0 28 28"
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 lg:w-6 lg:h-6 opacity-85"
                  >
                    <path d="M0 10 C0 21, 7 28, 18 28 L0 28 Z" fill="#9E162B" />
                  </svg>
                  <svg
                    viewBox="0 0 28 28"
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 lg:w-6 lg:h-6 opacity-85"
                  >
                    <path d="M28 10 C28 21, 21 28, 10 28 L28 28 Z" fill="#9E162B" />
                  </svg>

                  <div className="relative z-10 space-y-1.5 lg:space-y-2.5">
                    {/* Top Row: Urgency Badge + Divider + Verified + Time + Blood Group Chip */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 px-2 lg:px-2.5 py-0.5 rounded-full bg-[#FAD4DC] dark:bg-rose-950/70 text-[#9F1239] dark:text-rose-200 text-[10.5px] lg:text-[11.5px] font-bold">
                            <Zap className="w-2.5 h-2.5 lg:w-3 lg:h-3 fill-current" />
                            <span>Critical</span>
                          </span>
                        ) : isUrgent ? (
                          <span className="inline-flex items-center px-2 lg:px-2.5 py-0.5 rounded-full bg-[#FDE4BA] dark:bg-amber-950/70 text-[#9A4A0D] dark:text-amber-200 text-[10.5px] lg:text-[11.5px] font-bold">
                            Urgent
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 lg:px-2.5 py-0.5 rounded-full bg-[#D8E8FC] dark:bg-sky-950/70 text-[#1E4A8A] dark:text-sky-200 text-[10.5px] lg:text-[11.5px] font-bold">
                            Normal
                          </span>
                        )}

                        <span className="w-px h-2.5 lg:h-3 bg-[#DFCFD5] dark:bg-white/15 shrink-0" />

                        <span className="inline-flex items-center gap-1 text-[10.5px] lg:text-[11px] font-medium text-[#3A2E34] dark:text-[#D4D8D5] whitespace-nowrap">
                          <ShieldCheck
                            className={`w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0 ${
                              isCritical || isUrgent
                                ? 'text-[#0F9D8A] fill-[#0F9D8A]/15'
                                : 'text-[#2563EB] fill-[#2563EB]/15'
                            }`}
                          />
                          <span>{STATUS_LABELS[req.status] || req.status}</span>
                          <span className="text-[#786870] dark:text-[#9BA6A3] tabular-nums">
                            • {formatRelativeAge(req.createdAt)}
                          </span>
                        </span>
                      </div>

                      <div className="h-[26px] min-w-[32px] px-1.5 lg:h-[30px] lg:min-w-[36px] lg:px-2 rounded-[8px] lg:rounded-[9px] bg-white/90 dark:bg-white/10 border border-[#F0C2CE] dark:border-white/15 shadow-[0_4px_10px_-4px_rgba(140,35,60,0.18)] flex items-center justify-center font-jakarta font-bold text-[12px] lg:text-[13.5px] text-[#8E1128] dark:text-[#FF758F] shrink-0">
                        {req.bloodGroup}
                      </div>
                    </div>

                    {/* Middle 2-Column Content: Info Left + 3D Droplet Emblem Right */}
                    <div className="flex items-center justify-between gap-2 lg:gap-2.5">
                      <div className="min-w-0 flex-1 space-y-1 lg:space-y-2">
                        <div>
                          <h2 className="font-jakarta font-extrabold text-[15.5px] sm:text-[17px] lg:text-[19px] leading-tight tracking-[-0.02em] text-[#221921] dark:text-white">
                            {req.unitsRequired} {req.unitsRequired === 1 ? 'Unit' : 'Units'} Required
                          </h2>
                          <p className="text-[11px] lg:text-[12px] text-[#5B4D54] dark:text-[#9BA6A3] mt-0 lg:mt-0.5 truncate">
                            Attendant:{' '}
                            <span className="font-semibold text-[#221921] dark:text-[#F4F2ED]">
                              {req.requesterName}
                            </span>
                          </p>
                        </div>

                        <div className="space-y-0.5 lg:space-y-1 text-[11px] lg:text-[12px] text-[#2F242A] dark:text-[#D4D8D5]">
                          <div className="flex items-start lg:items-center gap-1.5 lg:gap-2 min-w-0">
                            <Building2 className="w-3 h-3 lg:w-3.5 lg:h-3.5 mt-0.5 lg:mt-0 text-[#A4162D] dark:text-[#FF758F] shrink-0" />
                            <span className="line-clamp-1 sm:line-clamp-2 lg:line-clamp-none lg:truncate font-medium">
                              {req.hospitalLocation}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 lg:gap-2 min-w-0">
                            <Calendar className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-[#A4162D] dark:text-[#FF758F] shrink-0" />
                            <span className="truncate tabular-nums">
                              {req.requiredDate} • {req.requiredTime}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 lg:gap-2 min-w-0">
                            <Users className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-[#A4162D] dark:text-[#FF758F] shrink-0" />
                            {isPhoneMasked(req.contactPhone) ? (
                              <span className="truncate text-[#4B3D44] dark:text-[#9BA6A3] font-medium">
                                <span className="font-mono text-[10.5px] lg:text-[11.5px]">{req.contactPhone}</span>{' '}
                                <span className="ml-1">
                                  {isSignedIn ? 'Pledge to reveal' : 'Sign in & Pledge'}
                                </span>
                              </span>
                            ) : (
                              <span className="font-mono font-semibold text-[#166534] dark:text-emerald-300 truncate">
                                {req.contactPhone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <CardDropletEmblem urgency={req.urgency} uid={`${uid}-${req.id}`} />
                    </div>
                  </div>

                  {/* Bottom Pill Buttons Row */}
                  <div className="relative z-10 flex items-center gap-1.5 lg:gap-2 pt-0 lg:pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCopyAlert(req)}
                      className="h-[32px] lg:h-[35px] px-3 lg:px-4 rounded-full bg-[#F5EFF1]/95 hover:bg-white dark:bg-white/8 dark:hover:bg-white/14 border border-white/95 dark:border-white/12 shadow-[0_4px_10px_-4px_rgba(95,20,38,0.12),inset_0_1px_0_#FFFFFF] text-[#221921] dark:text-white text-[11px] lg:text-[12px] font-semibold inline-flex items-center justify-center gap-1 lg:gap-1.5 transition-all whitespace-nowrap shrink-0 active:scale-[0.98]"
                      title="Copy formatted WhatsApp / Messenger emergency message"
                    >
                      {copiedId === req.id ? (
                        <>
                          <Check className="w-3 h-3 lg:w-3.5 lg:h-3.5 text-[#15803D] dark:text-emerald-400" />
                          <span className="text-[#15803D] dark:text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                          <span>Share</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectRequest(req)}
                      className={`h-[32px] lg:h-[35px] flex-1 px-3 lg:px-4 rounded-full text-[11.5px] lg:text-[12.5px] font-semibold inline-flex items-center justify-center gap-1 lg:gap-1.5 transition-all whitespace-nowrap active:scale-[0.98] ${
                        req.hasPledged
                          ? 'bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 border border-[#86EFAC] dark:border-emerald-700/50'
                          : 'bg-[linear-gradient(180deg,#A81A33_0%,#8F1228_55%,#6E0A1C_100%)] hover:brightness-110 text-white shadow-[0_8px_18px_-6px_rgba(142,17,40,0.48),inset_0_1.5px_1px_rgba(255,255,255,0.38)]'
                      }`}
                    >
                      {req.hasPledged ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                          <span>Pledged</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0" />
                          <span>View &amp; Respond</span>
                          <ArrowRight className="w-3 h-3 lg:w-3.5 lg:h-3.5 shrink-0" />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* BOTTOM SLIM FROSTED ROSE ECG FOOTER STRIP */}
      <footer className="relative z-10 mt-auto border-t border-white/80 dark:border-white/10 bg-[linear-gradient(90deg,rgba(255,248,250,0.84)_0%,rgba(248,214,224,0.78)_52%,rgba(238,169,191,0.82)_100%)] dark:bg-[#12171E]/90 backdrop-blur-xl overflow-hidden pb-[86px] lg:pb-0">
        {/* Subtle Luminous White ECG Pulse Line Across Center-Right */}
        <svg
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-65 dark:opacity-20"
        >
          <path
            d="M0 24 L850 24 L875 24 L888 14 L898 34 L912 6 L924 38 L934 20 L948 24 L1440 24"
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1.6"
          />
        </svg>

        <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 min-h-[42px] py-2.5 lg:py-0 lg:h-[42px] flex flex-col sm:flex-row items-center justify-between gap-1 sm:gap-4">
          <div className="flex items-center gap-2 text-[12px] sm:text-[12.5px] font-medium text-[#2A1E24] dark:text-[#D4D8D5]">
            <span className="w-5 h-5 rounded-md bg-[#2A1E24] dark:bg-white/15 flex items-center justify-center shrink-0">
              <Droplet className="w-3 h-3 text-white fill-white" />
            </span>
            <span className="truncate">Sondhani – A Community for Life</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-script font-bold text-[19px] sm:text-[22px] leading-none text-[#9E162B] dark:text-[#FF758F]">
              Be a Hero. Donate Blood.
            </span>
            <Heart className="w-3.5 h-3.5 text-[#9E162B] dark:text-[#FF758F] shrink-0" />
          </div>
        </div>
      </footer>
    </div>
  );
};
