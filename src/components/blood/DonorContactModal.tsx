import React, { useEffect, useId, useRef, useState } from 'react';
import {
  X,
  Send,
  CheckCircle2,
  Loader2,
  AlertCircle,
  GraduationCap,
  Droplet,
  User,
  Phone,
  Lock,
} from 'lucide-react';
import { Donor } from '../../types';
import { maskPhoneNumber } from '../../utils/bloodUtils';
import { DonorAvatar } from '../common/DonorAvatar';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface DonorContactModalProps {
  donor: Donor | null;
  accessToken?: string | null;
  defaultRequesterName?: string;
  onClose: () => void;
  onDispatched?: (message: string) => void;
}

interface QuickReasonOption {
  id: 'emergency' | 'surgery' | 'thalassemia';
  value: string;
  line1: string;
  line2: string;
}

const QUICK_CONTACT_OPTIONS: QuickReasonOption[] = [
  {
    id: 'emergency',
    value: 'Emergency Blood Transfusion at SZMC',
    line1: 'Emergency',
    line2: 'at SZMC',
  },
  {
    id: 'surgery',
    value: 'Urgent Surgery / Cross-Match Ready',
    line1: 'Surgery /',
    line2: 'Cross-Match',
  },
  {
    id: 'thalassemia',
    value: 'Thalassemia / Scheduled Transfusion',
    line1: 'Thalassemia',
    line2: 'Care',
  },
];

export const DonorContactModal: React.FC<DonorContactModalProps> = ({
  donor,
  accessToken,
  defaultRequesterName = '',
  onClose,
  onDispatched,
}) => {
  const uid = useId().replace(/:/g, '');
  useModalScrollLock(Boolean(donor));
  const reasonInputRef = useRef<HTMLInputElement | null>(null);
  const [reason, setReason] = useState(QUICK_CONTACT_OPTIONS[0].value);
  const [showReasonInput, setShowReasonInput] = useState(false);
  const [requesterName, setRequesterName] = useState(defaultRequesterName);
  const [requesterPhone, setRequesterPhone] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const focusReasonAtEnd = (explicitLen?: number) => {
    window.requestAnimationFrame(() => {
      const el = reasonInputRef.current;
      if (!el) return;
      el.focus();
      const pos = typeof explicitLen === 'number' ? explicitLen : el.value.length;
      el.setSelectionRange(pos, pos);
    });
  };

  useEffect(() => {
    setSent(false);
    setError(null);
    setLoading(false);
    setReason(QUICK_CONTACT_OPTIONS[0].value);
    setShowReasonInput(false);
    setRequesterName(defaultRequesterName);
    setRequesterPhone('');
  }, [donor?.id, defaultRequesterName]);

  useEffect(() => {
    if (!donor) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [donor, onClose]);

  if (!donor) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/donors/${encodeURIComponent(donor.id)}/contact-request`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          reason: reason.trim() || QUICK_CONTACT_OPTIONS[0].value,
          requesterName: requesterName.trim(),
          requesterPhone: requesterPhone.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Unable to send contact request.');
        setLoading(false);
        return;
      }
      setSent(true);
      setLoading(false);
      onDispatched?.(data?.message || `Contact request sent to ${donor.fullName}.`);
    } catch {
      setError('Network error while dispatching request. Please try again.');
      setLoading(false);
    }
  };

  const maskedPhone = donor.phoneNumber
    ? donor.phoneNumber.includes('•') ||
      donor.phoneNumber.includes('*') ||
      donor.phoneNumber.toLowerCase().includes('protected')
      ? donor.phoneNumber
      : maskPhoneNumber(donor.phoneNumber)
    : 'Protected';

  const isAvailable = donor.availabilityStatus === 'available';
  const isCooldown = donor.availabilityStatus === 'ineligible';
  const availabilityLabel = isAvailable
    ? 'Available'
    : isCooldown
    ? 'Cooldown'
    : 'Inactive';

  const inputClass =
    'w-full min-h-[38px] sm:min-h-[44px] px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/88 hover:bg-white focus:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.12] dark:focus:bg-white/[0.14] backdrop-blur-md border border-white/95 dark:border-white/15 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.96),0_5px_14px_-5px_rgba(121,26,53,0.12)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] text-[#171E26] dark:text-white text-[12px] sm:text-[13.5px] font-medium placeholder:text-[#6B7280]/80 dark:placeholder:text-[#9BA6A3]/70 focus:outline-none focus:border-[#C81931]/55 dark:focus:border-[#F4A5B5]/55 focus:ring-2 focus:ring-[#C81931]/15 transition-all';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Request contact with ${donor.fullName}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#26060E]/60 dark:bg-black/78 backdrop-blur-md animate-fade-in"
    >
      {/* Popup Card Shell — Compact enough to fit completely on mobile screens at a glance */}
      <div className="relative w-full max-w-[410px] sm:max-w-[520px] my-auto rounded-[26px] sm:rounded-[30px] p-[2px] animate-scale-up">
        <span aria-hidden="true" className="pro-modal-aura">
          <span className="pro-modal-spinner" />
        </span>
        <span aria-hidden="true" className="pro-modal-ring">
          <span className="pro-modal-spinner" />
        </span>
        <div className="relative z-10 w-full overflow-hidden rounded-[24px] sm:rounded-[28px] bg-[linear-gradient(155deg,rgba(255,255,255,0.96)_0%,rgba(255,235,241,0.92)_48%,rgba(255,213,224,0.9)_100%)] dark:bg-[linear-gradient(155deg,rgba(26,22,30,0.95)_0%,rgba(19,15,23,0.93)_100%)] backdrop-blur-2xl backdrop-saturate-[195%] border border-white/75 dark:border-white/20 px-3.5 py-3.5 sm:px-6 sm:py-5 shadow-[0_26px_76px_-12px_rgba(185,28,44,0.42),inset_0_2px_2px_rgba(255,255,255,0.98),inset_0_-1.5px_2px_rgba(255,255,255,0.45)] dark:shadow-[0_28px_72px_-12px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.16)] max-h-[96dvh] overflow-y-auto no-scrollbar">
        {/* Specular Top & Bottom Rim Glows */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/90 to-transparent opacity-80 dark:opacity-20"
        />

        {/* Top-Left Translucent Liquid Glass Curl */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 110"
          className="pointer-events-none absolute top-0 left-0 w-20 h-18 sm:w-28 sm:h-24 select-none opacity-90"
        >
          <defs>
            <radialGradient id={`tl-glass-${uid}`} cx="20%" cy="20%" r="85%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
              <stop offset="55%" stopColor="#FBCFE8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            d="M0 0 H108 C78 8 64 42 32 58 C12 68 6 88 0 105 Z"
            fill={`url(#tl-glass-${uid})`}
          />
          <path
            d="M8 6 C42 8 54 30 28 48 C14 58 7 72 3 90"
            fill="none"
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Mid-Left Glossy Crimson Liquid Wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 120"
          className="pointer-events-none absolute top-[62px] sm:top-[82px] left-0 w-10 h-16 sm:w-14 sm:h-24 select-none"
        >
          <defs>
            <linearGradient id={`ml-wave-${uid}`} x1="0%" y1="0%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#FB7185" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#DC142F" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#7F091B" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <path
            d="M0 4 C14 28 44 38 64 56 C34 64 14 84 0 112 Z"
            fill={`url(#ml-wave-${uid})`}
          />
          <path
            d="M3 20 C16 36 36 44 51 54"
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* Bottom-Left Glossy Ruby Liquid Splash */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 70"
          className="pointer-events-none absolute bottom-0 left-0 w-28 h-10 sm:w-40 sm:h-14 select-none"
        >
          <defs>
            <linearGradient id={`bl-wave-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#C8102E" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#7F091B" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0 0 C12 30 44 50 116 58 C144 61 162 65 176 70 H0 Z"
            fill={`url(#bl-wave-${uid})`}
          />
          <path
            d="M4 12 C18 36 52 54 114 60"
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Bottom-Right Glossy Ruby Liquid Splash */}
        <svg
          aria-hidden="true"
          viewBox="0 0 180 70"
          className="pointer-events-none absolute bottom-0 right-0 w-28 h-10 sm:w-40 sm:h-14 select-none"
        >
          <defs>
            <linearGradient id={`br-wave-${uid}`} x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#990B20" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#7F091B" stopOpacity="0.35" />
            </linearGradient>
          </defs>
          <path
            d="M180 0 C166 30 130 50 58 59 C32 62 16 66 4 70 H180 Z"
            fill={`url(#br-wave-${uid})`}
          />
          <path
            d="M175 14 C158 38 124 54 68 60"
            fill="none"
            stroke="rgba(255,255,255,0.72)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>

        {/* Tiny Floating Micro Blood Droplet on Right Edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 20"
          className="pointer-events-none absolute right-2 sm:right-3 top-[92px] sm:top-[128px] w-2 h-2.5 sm:w-2.5 sm:h-3.5 drop-shadow-[0_3px_6px_rgba(136,14,32,0.45)]"
        >
          <path
            d="M8 1C6.5 4 2 9 2 13C2 16.5 4.7 19 8 19C11.3 19 14 16.5 14 13C14 9 9.5 4 8 1Z"
            fill="#C81931"
          />
          <circle cx="5.8" cy="11.8" r="1.4" fill="rgba(255,255,255,0.75)" />
        </svg>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="btn-tactile absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/88 hover:bg-white dark:bg-white/12 dark:hover:bg-white/22 backdrop-blur-md border border-white dark:border-white/18 shadow-[0_6px_16px_rgba(121,26,53,0.16),inset_0_1px_1px_rgba(255,255,255,1)] flex items-center justify-center text-[#1F2937] dark:text-[#E5E7EB] hover:text-black dark:hover:text-white transition-all"
          aria-label="Close contact dialog"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.3]" />
        </button>

        {/* Donor Header */}
        <div className="relative z-10 flex items-center justify-between gap-2 sm:gap-3.5 mb-2.5 sm:mb-4">
          {/* Left: Avatar with Iridescent Halo Ring + Green Availability Dot */}
          <div className="relative shrink-0 donor-avatar-breath">
            <div className="relative rounded-full p-[2.5px] sm:p-[3px] bg-[conic-gradient(from_180deg_at_50%_50%,#60A5FA_0deg,#E0F2FE_95deg,#F9A8D4_195deg,#FFFFFF_280deg,#3B82F6_360deg)] shadow-[0_0_18px_rgba(96,165,250,0.48),0_6px_14px_rgba(121,26,53,0.14)]">
              <div className="rounded-full p-[2px] bg-white dark:bg-[#141922]">
                <DonorAvatar
                  src={donor.avatarUrl}
                  name={donor.fullName}
                  className="w-[54px] h-[54px] sm:w-[76px] sm:h-[76px] rounded-full"
                  textClassName="text-base sm:text-xl"
                />
              </div>
            </div>
            <span
              aria-label={availabilityLabel}
              className={`absolute bottom-0 right-0 w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 sm:border-[2.5px] border-white dark:border-[#141922] shadow-[0_2px_8px_rgba(0,0,0,0.25)] ${
                isAvailable
                  ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                  : isCooldown
                  ? 'bg-gradient-to-b from-[#FBBF24] to-[#D97706]'
                  : 'bg-slate-400'
              }`}
            />
          </div>

          {/* Center: Donor Name + Verified Blue Tick + 3 Stacked Icon Info Rows */}
          <div className="min-w-0 flex-1 space-y-0.5 sm:space-y-1">
            <div className="flex items-center gap-1 min-w-0">
              <h3 className="font-display font-bold text-[15px] sm:text-[20px] leading-tight tracking-tight text-[#111827] dark:text-white truncate">
                {donor.fullName}
              </h3>
              {donor.isVerifiedDonor && (
                <svg
                  viewBox="0 0 24 24"
                  aria-label="Verified Donor"
                  role="img"
                  className="w-[15px] h-[15px] sm:w-[18px] sm:h-[18px] shrink-0 text-[#2563EB] drop-shadow-[0_2px_4px_rgba(37,99,235,0.32)]"
                >
                  <title>Verified Donor</title>
                  <path
                    fill="currentColor"
                    d="M12 2L14.6 3.7L17.7 3.4L19 6.2L21.6 7.8L21.1 10.9L22.5 13.7L20.5 16L20.7 19.1L17.8 20.1L16 22.6L13 21.8L10 22.6L8.2 20.1L5.3 19.1L5.5 16L3.5 13.7L4.9 10.9L4.4 7.8L7 6.2L8.3 3.4L11.4 3.7L12 2Z"
                  />
                  <path
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8.8 12.2L11 14.4L15.6 9.8"
                  />
                </svg>
              )}
            </div>

            <div className="space-y-0.5 text-[11px] sm:text-[12.5px] leading-tight">
              <div className="flex items-center gap-1.5 text-[#1F2937] dark:text-[#E5E7EB] font-medium min-w-0">
                <GraduationCap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#881337] dark:text-[#FDA4AF] shrink-0" />
                <span className="truncate">{donor.batch}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[#881337] dark:text-[#FDA4AF] font-semibold tabular-nums">
                <Droplet className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#C81931] fill-[#C81931] shrink-0" />
                <span>
                  {donor.donationCount} {donor.donationCount === 1 ? 'donation' : 'donations'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Large 3D Conical Blood Drop + Status Pill */}
          <div className="shrink-0 flex flex-col items-center gap-0.5 sm:gap-1 pt-2 pr-4 sm:pr-6">
            <div className="relative flex items-center justify-center donor-droplet-float">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0.5 rounded-full bg-[#F43F5E]/30 blur-md"
              />
              <svg
                viewBox="0 0 64 78"
                aria-hidden="true"
                className="relative w-[44px] h-[54px] sm:w-[58px] sm:h-[70px] drop-shadow-[0_8px_14px_rgba(136,14,32,0.46)]"
              >
                <defs>
                  <radialGradient id={`modal-drop-${uid}`} cx="32%" cy="32%" r="70%">
                    <stop offset="0%" stopColor="#FF4359" />
                    <stop offset="34%" stopColor="#DC0422" />
                    <stop offset="72%" stopColor="#9B0014" />
                    <stop offset="100%" stopColor="#52000A" />
                  </radialGradient>
                  <linearGradient id={`modal-drop-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
                    <stop offset="50%" stopColor="#FDA4AF" stopOpacity="0.42" />
                    <stop offset="100%" stopColor="#4A0006" stopOpacity="0.72" />
                  </linearGradient>
                </defs>
                <path
                  d="M32 2C28.8 9.5 11.5 30 6.5 45C3 57.8 14.5 74.5 32 74.5C49.5 74.5 61 57.8 57.5 45C52.5 30 35.2 9.5 32 2Z"
                  fill={`url(#modal-drop-${uid})`}
                  stroke={`url(#modal-drop-rim-${uid})`}
                  strokeWidth="1.4"
                />
                <path
                  d="M22 25 C16 33, 13.5 41, 14 49"
                  fill="none"
                  stroke="rgba(255,255,255,0.72)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <circle cx="24" cy="20" r="1.8" fill="rgba(255,255,255,0.75)" />
                <path
                  d="M21 65 C28 69, 38 69, 44 64"
                  fill="none"
                  stroke="rgba(255,180,192,0.4)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <text
                  x="32"
                  y="53"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="21"
                  fontWeight="800"
                  fontFamily="Manrope, Plus Jakarta Sans, sans-serif"
                  letterSpacing="-0.5"
                >
                  {donor.bloodGroup}
                </text>
              </svg>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] sm:text-[11px] font-bold border shadow-[0_4px_10px_-3px_rgba(22,163,74,0.22)] ${
                isAvailable
                  ? 'bg-[#DCFCE7]/95 dark:bg-[#143322]/90 border-white/95 dark:border-[#22C55E]/30 text-[#15803D] dark:text-[#86EFAC]'
                  : isCooldown
                  ? 'bg-[#FEF3C7]/95 dark:bg-[#332611]/90 border-white/95 dark:border-[#F59E0B]/30 text-[#B45309] dark:text-[#FDE68A]'
                  : 'bg-slate-100/90 dark:bg-slate-800/80 border-white/90 dark:border-white/15 text-slate-600 dark:text-slate-300'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${
                  isAvailable
                    ? 'bg-[#16A34A]'
                    : isCooldown
                    ? 'bg-[#D97706]'
                    : 'bg-slate-400'
                }`}
              />
              <span>{availabilityLabel}</span>
            </span>
          </div>
        </div>

        {/* Privacy Protected Contact Card */}
        <div className="relative z-10 overflow-hidden px-3 py-2.5 sm:px-4 sm:py-3 rounded-[16px] sm:rounded-[20px] bg-[linear-gradient(135deg,rgba(232,253,240,0.94)_0%,rgba(213,248,229,0.84)_100%)] dark:bg-[linear-gradient(135deg,rgba(19,44,33,0.9)_0%,rgba(14,34,25,0.84)_100%)] backdrop-blur-md border border-[#86EFAC]/75 dark:border-[#34D399]/25 shadow-[0_8px_20px_-8px_rgba(22,163,74,0.16),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)] dark:shadow-none mb-2.5 sm:mb-3.5">
          {/* Subtle Right Shield Watermark */}
          <svg
            aria-hidden="true"
            viewBox="0 0 64 72"
            className="pointer-events-none absolute -right-1 -bottom-2 w-12 h-12 sm:w-16 sm:h-16 text-[#16A34A]/[0.09] dark:text-[#34D399]/[0.09]"
          >
            <path
              fill="currentColor"
              d="M32 3L8 12V32C8 49 18.4 63.6 32 69C45.6 63.6 56 49 56 32V12L32 3Z"
            />
            <path
              fill="none"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M22 36L29 43L43 28"
            />
          </svg>

          <div className="relative flex items-start gap-2.5 sm:gap-3">
            {/* Solid Green Shield Badge with White Lock */}
            <div className="relative shrink-0 mt-0.5 w-7 h-8 sm:w-9 sm:h-10 flex items-center justify-center">
              <svg viewBox="0 0 36 42" className="w-full h-full drop-shadow-[0_4px_8px_rgba(21,128,61,0.28)]">
                <defs>
                  <linearGradient id={`shield-lock-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="100%" stopColor="#0F6B35" />
                  </linearGradient>
                </defs>
                <path
                  d="M18 1.5L3.5 7.5V19.5C3.5 29.8 9.8 38.6 18 41C26.2 38.6 32.5 29.8 32.5 19.5V7.5L18 1.5Z"
                  fill={`url(#shield-lock-${uid})`}
                />
              </svg>
              <Lock className="absolute w-3 h-3 sm:w-3.5 sm:h-3.5 text-white -mt-0.5 stroke-[2.5]" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[12px] sm:text-[14px] text-[#146535] dark:text-[#86EFAC] truncate">
                  Privacy Protected Contact
                </span>
                <span className="font-mono text-[11.5px] sm:text-[13.5px] font-bold text-[#111827] dark:text-white tracking-wider shrink-0">
                  {maskedPhone}
                </span>
              </div>
              <p className="mt-0.5 text-[#374B41] dark:text-[#B7D6C4] text-[10.5px] sm:text-[11.5px] leading-[1.35]">
                Your request sends an instant alert to {donor.fullName} and the Sondhani SZMC desk so they can call you right away.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="relative z-10 mb-2.5 p-2.5 rounded-2xl bg-[#FDF2F4]/95 dark:bg-[#2A1218]/90 backdrop-blur-md border border-[#B92F45]/35 text-[11px] sm:text-xs text-[#641626] dark:text-[#FAD7DD] flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {sent ? (
          <div className="relative z-10 py-4 text-center space-y-2.5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#DCFCE7] dark:bg-[#143322] border border-[#86EFAC]/70 text-[#15803D] dark:text-[#86EFAC] flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <h4 className="font-display font-bold text-[#111827] dark:text-white text-base sm:text-lg">
              Alert Sent to {donor.fullName.split(' ')[0]}
            </h4>
            <p className="text-xs text-[#374151] dark:text-[#9BA6A3] max-w-xs mx-auto leading-relaxed">
              Your callback number has been delivered via Sondhani alerts. You can also reach the Sondhani Emergency Room (SZMC 1st Floor).
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile mt-1.5 min-h-[42px] px-8 py-2 rounded-full bg-white/90 hover:bg-white dark:bg-white/12 dark:hover:bg-white/20 border border-white dark:border-white/15 text-[#9F1239] dark:text-white text-sm font-bold shadow-sm transition-all"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="relative z-10 space-y-2.5 sm:space-y-3.5">
            {/* Reason Pills */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2">
                <label className="text-[12.5px] sm:text-[15px] font-bold text-[#18181B] dark:text-white">
                  Why do you need blood?
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowReasonInput(true);
                    focusReasonAtEnd();
                  }}
                  className="text-[11px] sm:text-[12px] font-medium text-[#52525B] dark:text-[#9BA6A3] hover:text-[#881337] dark:hover:text-white transition-colors"
                >
                  Tap or type
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                {QUICK_CONTACT_OPTIONS.map((opt) => {
                  const selected = reason === opt.value;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setReason(opt.value);
                        setShowReasonInput(true);
                        focusReasonAtEnd(opt.value.length);
                      }}
                      className={`btn-tactile min-h-[42px] sm:min-h-[54px] px-1.5 sm:px-3 py-1.5 rounded-full flex items-center justify-center gap-1 sm:gap-2 text-left transition-all ${
                        selected
                          ? 'bg-[linear-gradient(180deg,#E11D48_0%,#B91C32_52%,#880E20_100%)] text-white border border-[#FDA4AF]/55 shadow-[0_10px_20px_-6px_rgba(185,28,44,0.55),inset_0_1.5px_1px_rgba(255,255,255,0.45)]'
                          : 'bg-white/80 hover:bg-white/95 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-[#1F2937] dark:text-[#E5E7EB] border border-white/95 dark:border-white/15 shadow-[0_5px_14px_-5px_rgba(121,26,53,0.12),inset_0_1.5px_1px_rgba(255,255,255,0.95)] dark:shadow-none'
                      }`}
                    >
                      {opt.id === 'emergency' && (
                        <span
                          className={`w-4 h-4 sm:w-6 sm:h-6 rounded-[4px] sm:rounded-md flex items-center justify-center shrink-0 ${
                            selected ? 'bg-white text-[#B91C32]' : 'bg-[#881337] text-white'
                          }`}
                        >
                          <svg viewBox="0 0 20 20" className="w-3 h-3 sm:w-4 sm:h-4 fill-current">
                            <path d="M8.5 3.5H11.5V8.5H16.5V11.5H11.5V16.5H8.5V11.5H3.5V8.5H8.5V3.5Z" />
                          </svg>
                        </span>
                      )}

                      {opt.id === 'surgery' && (
                        <svg
                          viewBox="0 0 24 24"
                          className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                            selected ? 'text-white' : 'text-[#881337] dark:text-[#FDA4AF]'
                          }`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M19 5L11 13" />
                          <path d="M11 13L5 19H9L12.5 14.5" />
                          <path d="M4 20H12" strokeOpacity="0.45" />
                        </svg>
                      )}

                      {opt.id === 'thalassemia' && (
                        <Droplet
                          className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                            selected
                              ? 'text-white fill-white'
                              : 'text-[#881337] fill-[#881337] dark:text-[#FDA4AF] dark:fill-[#FDA4AF]'
                          }`}
                        />
                      )}

                      <span className="text-[10px] sm:text-[12px] font-semibold leading-[1.15]">
                        <span className="block">{opt.line1}</span>
                        <span className="block">{opt.line2}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {showReasonInput && (
                <input
                  ref={reasonInputRef}
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Type your specific blood requirement..."
                  className={`${inputClass} caret-[#C81931] dark:caret-[#FDA4AF] mt-2`}
                  autoFocus
                />
              )}
            </div>

            {/* Name & Callback Phone — Always 2 columns side-by-side even on mobile */}
            <div className="grid grid-cols-2 gap-2 sm:gap-3.5">
              <div>
                <label className="flex items-center gap-1 text-[11.5px] sm:text-[13px] font-semibold text-[#18181B] dark:text-white mb-1 pl-1">
                  <User className="w-3.5 h-3.5 text-[#881337] dark:text-[#FDA4AF] shrink-0" />
                  <span className="truncate">Your Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder="e.g. Dr. Nafis"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="flex items-center gap-1 text-[11.5px] sm:text-[13px] font-semibold text-[#18181B] dark:text-white mb-1 pl-1">
                  <Phone className="w-3.5 h-3.5 text-[#881337] fill-[#881337] dark:text-[#FDA4AF] dark:fill-[#FDA4AF] shrink-0" />
                  <span className="truncate">Callback Phone #</span>
                </label>
                <input
                  type="tel"
                  required
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Footer Pill Actions */}
            <div className="pt-1 flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-tactile flex-[0.38] min-h-[42px] sm:min-h-[48px] px-3 sm:px-5 py-2 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.94)_0%,rgba(255,236,241,0.84)_100%)] hover:bg-white dark:bg-none dark:bg-white/[0.1] dark:hover:bg-white/[0.16] border-[1.5px] border-white dark:border-white/18 text-[#9F1239] dark:text-white text-[13px] sm:text-[15px] font-bold shadow-[0_10px_22px_-8px_rgba(121,26,53,0.22),inset_0_1.5px_1.5px_rgba(255,255,255,1)] dark:shadow-none transition-all whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-tactile relative overflow-hidden flex-[0.62] min-h-[42px] sm:min-h-[48px] px-3.5 sm:px-5 py-2 rounded-full bg-[linear-gradient(180deg,#E11D48_0%,#BE123C_50%,#880E20_100%)] hover:brightness-105 disabled:opacity-60 border border-[#FDA4AF]/45 text-white text-[13px] sm:text-[15px] font-bold flex items-center justify-center gap-1.5 sm:gap-2 shadow-[0_12px_26px_-6px_rgba(185,28,44,0.58),inset_0_1.5px_1.5px_rgba(255,255,255,0.45)] transition-all whitespace-nowrap"
              >
                <span
                  aria-hidden="true"
                  className="donor-btn-sweep donor-btn-sweep-auto"
                />
                {loading ? (
                  <Loader2 className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                ) : (
                  <Send className="relative z-10 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                )}
                <span className="relative z-10">
                  {loading ? 'Sending Alert...' : 'Send Contact Request'}
                </span>
              </button>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
};
