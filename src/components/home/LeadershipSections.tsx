import React, { useEffect, useId, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Crown,
  History,
  Mail,
  Quote,
  Send,
  ShieldPlus,
  Star,
  UserRound,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  ADVISORY_COMMITTEE_MEMBERS,
  CommitteeType,
  EXECUTIVE_COMMITTEE_MEMBERS,
  LeadershipMember,
} from '../../data/leadershipData';
import type { HomepageCopyContent } from '../../types';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import szmcBuildingClean from '../../assets/images/footer_szmc_building_clean.png';

interface LeadershipCardProps {
  member: LeadershipMember;
  accentVariant: 'crimson' | 'emerald';
  index: number;
  onSelect: (member: LeadershipMember) => void;
}

interface RoleBadgeMeta {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}

function getRoleBadgeMeta(designation: string, committee: CommitteeType): RoleBadgeMeta {
  const lower = designation.toLowerCase();

  if (lower.includes('chief advisor') || lower.includes('chief patron')) {
    return { label: 'Chief Advisor', Icon: Crown };
  }
  if (lower.includes('vice chair') || lower.includes('vice president')) {
    return { label: 'Vice President', Icon: Star };
  }
  if (lower.includes('chairperson') || lower.includes('president')) {
    return { label: 'President', Icon: Crown };
  }
  if (lower.includes('joint secretary')) {
    return { label: 'Joint Secretary', Icon: Users };
  }
  if (lower.includes('general secretary') || lower.includes('organizing secretary')) {
    return { label: 'Secretary', Icon: Send };
  }
  if (lower.includes('treasurer')) {
    return { label: 'Treasurer', Icon: Wallet };
  }
  if (lower.includes('senior medical')) {
    return { label: 'Senior Advisor', Icon: Star };
  }
  if (lower.includes('alumni patron')) {
    return { label: 'Alumni Patron', Icon: Star };
  }
  if (lower.includes('public health')) {
    return { label: 'Health Advisor', Icon: Users };
  }
  if (lower.includes('clinical screening')) {
    return { label: 'Clinical Advisor', Icon: ShieldPlus };
  }
  if (lower.includes('secretary')) {
    return { label: 'Secretary', Icon: Send };
  }

  return {
    label: committee === 'advisory' ? 'Advisor' : 'Executive Member',
    Icon: Users,
  };
}

function getShortDesignation(designation: string): string {
  return designation
    .replace(/\s*\/\s*ED$/i, '')
    .replace(/^Chairperson$/i, 'President')
    .replace(/^Vice Chairperson$/i, 'Vice President')
    .trim();
}

/** Photorealistic glossy 3D floating blood droplet (seam-free SVG with specular highlights) */
const GlossyBloodDrop: React.FC<{ className?: string; flip?: boolean }> = ({
  className = '',
  flip = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradMain = `drop-main-${uid}`;
  const gradGlow = `drop-glow-${uid}`;
  const gradSpec = `drop-spec-${uid}`;
  const filterShadow = `drop-shadow-${uid}`;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 156"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <defs>
        <radialGradient id={gradMain} cx="38%" cy="34%" r="72%" fx="34%" fy="28%">
          <stop offset="0%" stopColor="#EF4359" />
          <stop offset="28%" stopColor="#C8132B" />
          <stop offset="68%" stopColor="#850B20" />
          <stop offset="100%" stopColor="#4A0412" />
        </radialGradient>
        <radialGradient id={gradGlow} cx="52%" cy="80%" r="45%">
          <stop offset="0%" stopColor="#FF5A73" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#9A0D25" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gradSpec} x1="20%" y1="18%" x2="55%" y2="75%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#FFE1E7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <filter id={filterShadow} x="-25%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#7A0F28" floodOpacity="0.28" />
        </filter>
      </defs>

      <g filter={`url(#${filterShadow})`}>
        <path
          d="M60 8C53 34 15 68 15 103C15 129 35 148 60 148C85 148 105 129 105 103C105 68 67 34 60 8Z"
          fill={`url(#${gradMain})`}
        />
        <path
          d="M60 8C53 34 15 68 15 103C15 129 35 148 60 148C85 148 105 129 105 103C105 68 67 34 60 8Z"
          fill={`url(#${gradGlow})`}
        />
        {/* Main glossy specular streak */}
        <path
          d="M46 46C34 68 27 84 28 101C28.5 108 32 111 35 106C39 99 39 84 44 68C48 56 52 49 49 45C48 44 47 45 46 46Z"
          fill={`url(#${gradSpec})`}
        />
        {/* Soft secondary rim highlight */}
        <path
          d="M84 114C81 124 72 132 61 134C58 134.5 58.5 138 62 138C76 137 88 128 92 115C93 111 85.5 109 84 114Z"
          fill="#FFBAC6"
          fillOpacity="0.45"
        />
        <ellipse cx="42" cy="54" rx="4.5" ry="7.5" transform="rotate(20 42 54)" fill="#FFFFFF" fillOpacity="0.72" />
      </g>
    </svg>
  );
};

/** Existing portrait card preserved for CommitteeDirectoryView */
export const LeadershipPortraitCard: React.FC<LeadershipCardProps> = ({
  member,
  accentVariant,
  index,
  onSelect,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [member.photoUrl]);

  const showPhoto = Boolean(member.photoUrl) && !imgFailed;
  const isCrimson = accentVariant === 'crimson';

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.38, delay: (index % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => onSelect(member)}
      className="group flex flex-col text-center rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#131922] border border-[#E7E1D8] dark:border-white/10 shadow-[0_6px_20px_-12px_rgba(24,20,18,0.12)] hover:shadow-[0_14px_32px_-12px_rgba(24,20,18,0.20)] dark:shadow-none dark:hover:border-white/20 transition-all duration-200 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C81E2B]"
    >
      <div className="relative w-full aspect-[4/4.2] overflow-hidden bg-[#F3EFE8] dark:bg-[#192230]">
        {showPhoto ? (
          <img
            src={member.photoUrl}
            alt={`${member.name} — ${member.designation}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 relative select-none bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.85),rgba(239,233,224,0.92))] dark:bg-[radial-gradient(circle_at_30%_20%,rgba(33,44,61,0.9),rgba(17,24,35,0.98))]">
            <svg
              aria-hidden="true"
              className="absolute inset-0 w-full h-full opacity-[0.07] dark:opacity-[0.09] text-[#761D32] dark:text-white"
              viewBox="0 0 240 260"
              fill="none"
            >
              <circle cx="120" cy="118" r="78" stroke="currentColor" strokeWidth="1" />
              <circle cx="120" cy="118" r="56" stroke="currentColor" strokeWidth="1" strokeDasharray="3 5" />
              <line x1="28" y1="226" x2="212" y2="226" stroke="currentColor" strokeWidth="1" />
            </svg>
            <div
              className={`relative w-16 h-16 rounded-full flex items-center justify-center border ${
                isCrimson
                  ? 'bg-[#761D32]/10 border-[#761D32]/25 text-[#761D32] dark:bg-[#F4A5B5]/12 dark:border-[#F4A5B5]/30 dark:text-[#F4A5B5]'
                  : 'bg-[#0B6E41]/10 border-[#0B6E41]/25 text-[#0B6E41] dark:bg-emerald-400/12 dark:border-emerald-400/30 dark:text-emerald-300'
              }`}
            >
              <span className="font-editorial text-xl font-semibold tracking-tight">
                {member.initials}
              </span>
            </div>
            <p className="relative mt-2.5 text-[10px] font-mono tracking-[0.12em] uppercase text-[#766C63] dark:text-[#9CA7B8]">
              Sondhani SZMC
            </p>
            <p className="relative mt-0.5 text-[11px] text-[#645C54] dark:text-[#8894A7] max-w-[170px] leading-snug line-clamp-2">
              {member.officeDesk}
            </p>
          </div>
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        />
      </div>

      <div
        aria-hidden="true"
        className={`h-[2.5px] w-full transition-opacity duration-200 ${
          isCrimson
            ? 'bg-gradient-to-r from-[#8E1628] via-[#DC2323] to-[#8E1628]'
            : 'bg-gradient-to-r from-[#064E2E] via-[#0B7A47] to-[#064E2E]'
        }`}
      />

      <div className="flex-1 flex flex-col items-center justify-between px-3.5 py-3.5 sm:px-4 sm:py-4 space-y-1.5">
        <div className="space-y-0.5">
          <h3 className="font-editorial text-[15px] sm:text-base font-semibold leading-snug tracking-tight text-[#1A2024] dark:text-[#F5F7FA] group-hover:text-[#B91C2B] dark:group-hover:text-[#F4A5B5] transition-colors">
            {member.name}
          </h3>
          <p
            className={`text-xs font-semibold tracking-wide ${
              isCrimson
                ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                : 'text-[#0B6E41] dark:text-emerald-300'
            }`}
          >
            {member.designation}
          </p>
        </div>
        <p className="text-[11px] text-[#5E6866] dark:text-[#9CA7B8] leading-snug line-clamp-2">
          {member.affiliation}
        </p>
        {member.speech && (
          <p className="pt-1.5 border-t border-[#EFEAE2] dark:border-white/10 font-editorial italic text-[11px] text-[#4D5756] dark:text-[#B7C2D0] line-clamp-2 leading-relaxed">
            &ldquo;{member.speech}&rdquo;
          </p>
        )}
      </div>
    </motion.button>
  );
};

/** Slim showcase card matching the reference screenshot pixel-for-pixel */
export const ShowcaseLeadershipCard: React.FC<{
  member: LeadershipMember;
  index: number;
  isCompactRow?: boolean;
  badgeLabelOverride?: string;
  onSelect: (member: LeadershipMember) => void;
}> = ({ member, index, isCompactRow = false, badgeLabelOverride, onSelect }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const cardUid = useId().replace(/:/g, '');
  const ribbonGradA = `card-ribbon-a-${cardUid}`;
  const ribbonGradB = `card-ribbon-b-${cardUid}`;

  useEffect(() => {
    setImgFailed(false);
  }, [member.photoUrl]);

  const showPhoto = Boolean(member.photoUrl) && !imgFailed;
  const isEmptySlot =
    !showPhoto &&
    (member.id.startsWith('exec-slot-') || member.officeDesk === 'Open Executive Seat');
  const badge = getRoleBadgeMeta(member.designation, member.committee);
  const BadgeIcon = badge.Icon;
  const displayRole = getShortDesignation(member.designation);

  const handleActionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(member);
  };

  return (
    <motion.div
      role="button"
      tabIndex={0}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{
        duration: 0.32,
        delay: Math.min(index * 0.035, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      onClick={() => onSelect(member)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(member);
        }
      }}
      className={`group relative flex flex-col overflow-hidden cursor-pointer rounded-[18px] bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF4F7_48%,#FCE4EC_100%)] dark:bg-[linear-gradient(180deg,#23151D_0%,#2A1420_52%,#341423_100%)] ${
        isEmptySlot
          ? 'border border-dashed border-[#DF9BB0] dark:border-[#9A405C]/60'
          : 'border border-[#F0CFD9] dark:border-[#8E3552]/40'
      } px-2 pt-2 pb-3 shadow-[0_14px_30px_-16px_rgba(155,28,60,0.28)] hover:shadow-[0_20px_38px_-14px_rgba(155,28,60,0.38)] dark:shadow-[0_14px_30px_-18px_rgba(0,0,0,0.65)] hover:-translate-y-1 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937] ${
        isCompactRow ? 'xl:w-[calc((100%-5.25rem)/8)] xl:shrink-0' : ''
      }`}
    >
      {/* Full-card pink-crimson ribbon backdrop behind role badge & apron portrait */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 280"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
      >
        <defs>
          <linearGradient id={ribbonGradA} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5B2C6" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#EC8EA9" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#C84B70" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={ribbonGradB} x1="100%" y1="20%" x2="0%" y2="90%">
            <stop offset="0%" stopColor="#F29DB6" stopOpacity="0.56" />
            <stop offset="60%" stopColor="#DE6F8F" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FFF0F5" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Top-right soft crimson blush arc */}
        <path
          d="M92 0H180V128C152 108 134 72 92 0Z"
          fill="#F9D2DE"
          fillOpacity="0.45"
          className="dark:fill-[#6E1D36]/30"
        />
        {/* Sweeping upper diagonal ribbon behind shoulders */}
        <path
          d="M-10 124C34 74 88 94 148 48C164 36 176 28 190 22V146C140 166 86 154 34 196C14 212 0 218 -10 220V124Z"
          fill={`url(#${ribbonGradA})`}
          className="dark:opacity-55"
        />
        {/* Lower translucent pink-crimson ribbon framing white apron */}
        <path
          d="M-10 172C42 132 108 164 190 108V202C136 226 68 206 -10 242V172Z"
          fill={`url(#${ribbonGradB})`}
          className="dark:opacity-50"
        />
        {/* Delicate bright highlight fold */}
        <path
          d="M-10 144C40 102 92 126 190 70"
          stroke="#FFFFFF"
          strokeOpacity="0.62"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          className="dark:stroke-white/10"
        />
        {/* Soft white-pink lower mist so name & icons stay razor-legible */}
        <path
          d="M0 198H180V280H0V198Z"
          fill="#FFF6F9"
          fillOpacity="0.68"
          className="dark:fill-[#22121B]/72"
        />
      </svg>

      {/* Top Role Pill + Green Active Dot */}
      <div className="relative z-10 flex items-center justify-between gap-1.5 px-0.5 mb-2 min-h-[20px]">
        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#780D26] via-[#9C1836] to-[#B72244] px-2 py-[3px] text-[9px] font-semibold leading-none tracking-[0.01em] text-white shadow-[0_3px_8px_-3px_rgba(120,13,38,0.55)] max-w-[calc(100%-14px)] truncate">
          <BadgeIcon className="w-2.5 h-2.5 shrink-0" />
          <span className="truncate">{badgeLabelOverride || badge.label}</span>
        </span>
        <span
          aria-label={isEmptySlot ? 'Open seat' : 'Active member'}
          className={`w-[7px] h-[7px] shrink-0 rounded-full ${
            isEmptySlot
              ? 'bg-[#D991A7] shadow-[0_0_0_2px_rgba(217,145,167,0.2)]'
              : 'bg-[#2EA868] shadow-[0_0_0_2px_rgba(46,168,104,0.16)]'
          }`}
        />
      </div>

      {/* Seamless Pink-Crimson Portrait Stage (built for white apron photos & transparent cutouts) */}
      <div className="relative z-10 w-full aspect-[1/1.08] rounded-[12px] overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.2)_0%,rgba(249,205,219,0.28)_62%,rgba(229,138,166,0.34)_100%)] dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.02)_0%,rgba(142,35,68,0.24)_70%,rgba(120,20,48,0.35)_100%)]">
        {/* Soft lower radial glow behind shoulders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-[radial-gradient(ellipse_at_50%_95%,rgba(220,98,134,0.30),rgba(248,195,212,0.18)_55%,transparent_80%)]"
        />

        {showPhoto ? (
          <img
            src={member.photoUrl}
            alt={`${member.name} — ${member.designation}`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="relative z-10 w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
        ) : isEmptySlot ? (
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-2 text-center select-none">
            <div className="w-12 h-12 rounded-full bg-white/75 dark:bg-[#1B151D]/70 border border-dashed border-[#D8829C] dark:border-[#B54365]/70 flex items-center justify-center">
              <UserRound className="w-5 h-5 text-[#A43C5B]/75 dark:text-[#F4A5B5]/75" />
            </div>
            <span className="mt-2 text-[9px] font-medium text-[#8B475C] dark:text-[#DFB6C4] leading-tight line-clamp-1 px-1">
              Photo Pending
            </span>
          </div>
        ) : (
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-2 text-center select-none">
            <div className="w-12 h-12 rounded-full bg-white/90 dark:bg-[#1B151D]/90 border border-[#DA809A] dark:border-[#B54365] shadow-[0_6px_16px_-6px_rgba(140,22,52,0.35)] flex items-center justify-center">
              <span className="font-jakarta text-base font-extrabold tracking-tight text-[#84112B] dark:text-[#F4A5B5]">
                {member.initials}
              </span>
            </div>
            <span className="mt-1.5 text-[9px] font-medium text-[#7A384A] dark:text-[#E2B9C5] leading-tight line-clamp-1 px-1">
              {member.officeDesk}
            </span>
          </div>
        )}

        {/* Delicate fade into the lower blush name band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 z-20 bg-gradient-to-t from-[#FFF4F7]/90 dark:from-[#26141F]/90 to-transparent"
        />
      </div>

      {/* Name & Short Role */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-between text-center pt-2.5 px-1">
        <div className="w-full space-y-0.5">
          <h3 className="font-jakarta text-[12px] sm:text-[12.5px] font-bold leading-snug tracking-[-0.015em] text-[#171A21] dark:text-[#F6F1F3] group-hover:text-[#8E1628] dark:group-hover:text-[#F4A5B5] transition-colors line-clamp-1">
            {member.name}
          </h3>
          <p className="text-[10.5px] font-medium text-[#5A5E6A] dark:text-[#B8ABB4] leading-tight line-clamp-1">
            {displayRole}
          </p>
        </div>

        {/* Social & Contact Circular Buttons */}
        <div className="flex items-center justify-center gap-1.5 pt-2.5">
          <button
            type="button"
            onClick={handleActionClick}
            aria-label={`View ${member.name}'s Facebook and profile details`}
            className="w-[22px] h-[22px] rounded-full bg-[#F1F1F5] dark:bg-white/10 hover:bg-[#F9DDE5] dark:hover:bg-[#7A1530]/60 text-[#23262E] dark:text-[#E6DCE0] hover:text-[#7D1029] dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 fill-current" aria-hidden="true">
              <path d="M7.25 11V6.5H8.8L9.03 4.75H7.25V3.64C7.25 3.13 7.39 2.79 8.13 2.79H9.08V1.22C8.92 1.2 8.36 1.15 7.71 1.15C6.35 1.15 5.42 1.98 5.42 3.5V4.75H3.88V6.5H5.42V11H7.25Z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleActionClick}
            aria-label={`View ${member.name}'s LinkedIn and profile details`}
            className="w-[22px] h-[22px] rounded-full bg-[#F1F1F5] dark:bg-white/10 hover:bg-[#F9DDE5] dark:hover:bg-[#7A1530]/60 text-[#23262E] dark:text-[#E6DCE0] hover:text-[#7D1029] dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <span className="text-[9px] font-extrabold leading-none tracking-[-0.04em] font-jakarta">
              in
            </span>
          </button>
          <button
            type="button"
            onClick={handleActionClick}
            aria-label={`Contact ${member.name} via profile details`}
            className="w-[22px] h-[22px] rounded-full bg-[#F1F1F5] dark:bg-white/10 hover:bg-[#F9DDE5] dark:hover:bg-[#7A1530]/60 text-[#23262E] dark:text-[#E6DCE0] hover:text-[#7D1029] dark:hover:text-white flex items-center justify-center transition-colors"
          >
            <Mail className="w-[10.5px] h-[10.5px] stroke-[2]" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

interface LeadershipProfileModalProps {
  member: LeadershipMember | null;
  onClose: () => void;
}

export const LeadershipProfileModal: React.FC<LeadershipProfileModalProps> = ({
  member,
  onClose,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useModalScrollLock(Boolean(member));

  useEffect(() => {
    setImgFailed(false);
  }, [member?.id]);

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [member, onClose]);

  if (!member) return null;

  const isExecutive = member.committee === 'executive';
  const showPhoto = Boolean(member.photoUrl) && !imgFailed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leadership-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden bg-[#FFFFFF] dark:bg-[#121822] border border-[#E5DFD6] dark:border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1A2230]/90 border border-[#E5DFD6] dark:border-white/15 text-[#222B2A] dark:text-[#F4F6F9] hover:bg-[#F4EFE8] dark:hover:bg-[#242F42] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5 bg-[#F3EFE8] dark:bg-[#18212F] aspect-[4/3] sm:aspect-auto sm:min-h-[320px] overflow-hidden">
            {showPhoto ? (
              <img
                src={member.photoUrl}
                alt={`${member.name} — ${member.designation}`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center p-6 text-center">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center border ${
                    isExecutive
                      ? 'bg-[#761D32]/10 border-[#761D32]/25 text-[#761D32] dark:text-[#F4A5B5]'
                      : 'bg-[#0B6E41]/10 border-[#0B6E41]/25 text-[#0B6E41] dark:text-emerald-300'
                  }`}
                >
                  <span className="font-editorial text-2xl font-semibold">{member.initials}</span>
                </div>
                <p className="mt-3 text-xs font-mono text-[#6E665E] dark:text-[#9CA7B8]">
                  {member.officeDesk}
                </p>
              </div>
            )}
          </div>

          <div className="sm:col-span-7 p-6 sm:p-7 space-y-4">
            <div className="space-y-1 pr-7">
              <p className="text-xs font-medium text-[#66706E] dark:text-[#9AA6B8]">
                {member.id.startsWith('founder-')
                  ? 'Founding Visionary'
                  : member.id.startsWith('past-')
                  ? 'Past Leadership'
                  : isExecutive
                  ? 'Executive Committee'
                  : 'Advisory Committee'}{' '}
                · {member.tenure}
              </p>
              <h3
                id="leadership-modal-title"
                className="font-editorial text-2xl font-semibold text-[#182024] dark:text-[#F6F8FB]"
              >
                {member.name}
              </h3>
              <p
                className={`text-sm font-semibold ${
                  isExecutive
                    ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                    : 'text-[#0B6E41] dark:text-emerald-300'
                }`}
              >
                {member.designation}
              </p>
              <p className="text-xs text-[#5E6866] dark:text-[#9BA6B6]">{member.affiliation}</p>
            </div>

            {member.speech && (
              <blockquote
                className={`rounded-xl p-3.5 border-l-[3px] text-sm font-editorial italic leading-relaxed ${
                  isExecutive
                    ? 'bg-[#FDF6F6] dark:bg-[#1C141A] border-[#C81E2B] text-[#2A3332] dark:text-[#E5EBF3]'
                    : 'bg-[#F2F9F5] dark:bg-[#111E19] border-[#0B6E41] text-[#2A3332] dark:text-[#E5EBF3]'
                }`}
              >
                <span className="flex items-center gap-1.5 not-italic font-sans text-[11px] font-semibold uppercase tracking-wide opacity-70 mb-1">
                  <Quote className="w-3 h-3" />
                  <span>Message from {member.designation}</span>
                </span>
                &ldquo;{member.speech}&rdquo;
              </blockquote>
            )}

            <p className="text-sm text-[#394342] dark:text-[#CDD5E0] leading-relaxed">
              {member.bio}
            </p>

            <div className="pt-2 border-t border-[#ECE6DD] dark:border-white/10 space-y-2">
              <p className="text-xs font-semibold text-[#1E2726] dark:text-[#E7ECF3]">
                Key Responsibilities
              </p>
              <ul className="space-y-1.5">
                {member.responsibilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#505B5A] dark:text-[#AEB9C8] leading-relaxed"
                  >
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        isExecutive
                          ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                          : 'text-[#0B6E41] dark:text-emerald-300'
                      }`}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

type ShowcaseTab = 'executive' | 'advisory' | 'past' | 'founders';

interface LeadershipSectionsProps {
  executiveMembers?: LeadershipMember[];
  advisoryMembers?: LeadershipMember[];
  pastMembers?: LeadershipMember[];
  foundersMembers?: LeadershipMember[];
  homepageContent?: HomepageCopyContent;
  onSeeAllCommittee: (committee: CommitteeType) => void;
  onOpenPastLeadership?: () => void;
  onOpenFounders?: () => void;
}

export const LeadershipSections: React.FC<LeadershipSectionsProps> = ({
  executiveMembers = EXECUTIVE_COMMITTEE_MEMBERS,
  advisoryMembers = ADVISORY_COMMITTEE_MEMBERS,
  pastMembers = [],
  foundersMembers = [],
  homepageContent,
  onSeeAllCommittee,
  onOpenPastLeadership,
  onOpenFounders,
}) => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('executive');
  const [selectedMember, setSelectedMember] = useState<LeadershipMember | null>(null);
  const [showAllMembers, setShowAllMembers] = useState(false);

  const orderedMembers = useMemo(() => {
    const source =
      activeTab === 'executive'
        ? executiveMembers
        : activeTab === 'advisory'
        ? advisoryMembers
        : activeTab === 'past'
        ? pastMembers
        : foundersMembers;
    const featured = source.filter((m) => m.featured);
    return [
      ...featured,
      ...source.filter((m) => !featured.some((f) => f.id === m.id)),
    ];
  }, [activeTab, executiveMembers, advisoryMembers, pastMembers, foundersMembers]);

  const isAdvisoryTab = activeTab === 'advisory';
  const collapsedLimit = isAdvisoryTab ? 6 : 8;
  const canExpandInline = orderedMembers.length > collapsedLimit;
  const visibleMembers = showAllMembers ? orderedMembers : orderedMembers.slice(0, collapsedLimit);
  const isCompactRow = isAdvisoryTab ? visibleMembers.length < 6 : visibleMembers.length < 8;

  const handleSelectTab = (tab: ShowcaseTab) => {
    setActiveTab(tab);
    setShowAllMembers(false);
  };

  return (
    <>
      <section
        id="leadership-showcase"
        aria-labelledby="leadership-showcase-heading"
        className="relative overflow-hidden border-t border-[#F4DEE4] dark:border-white/10 bg-[linear-gradient(180deg,#FFFDFE_0%,#FFF7F9_42%,#FDEEF3_78%,#FCE4EC_100%)] dark:bg-[linear-gradient(180deg,#120D12_0%,#161018_45%,#1C1119_80%,#22121B_100%)] pt-10 pb-20 sm:pt-12 sm:pb-24 lg:pt-14 lg:pb-28"
      >
        {/* Top-Left & Top-Right Translucent Blush Ribbon Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 w-full h-[260px] sm:h-[340px]"
        >
          {/* Left soft wave ribbon */}
          <path
            d="M0 0H420C360 58 292 66 204 114C122 158 58 190 0 218V0Z"
            fill="#F9CFD9"
            fillOpacity="0.48"
            className="dark:fill-[#5E1A2D]/35"
          />
          <path
            d="M0 0H285C228 46 154 78 72 130C42 149 18 164 0 176V0Z"
            fill="#F6B8C8"
            fillOpacity="0.4"
            className="dark:fill-[#7A2038]/30"
          />
          <path
            d="M-20 148C86 78 172 110 264 46C312 12 362 -4 416 -8"
            stroke="#F4A5BA"
            strokeOpacity="0.38"
            strokeWidth="26"
            fill="none"
            className="dark:stroke-[#8E2440]/20"
          />
          {/* Right graceful curved pink ribbons */}
          <path
            d="M1110 0H1440V320C1362 280 1280 250 1218 182C1162 120 1138 56 1110 0Z"
            fill="#F9CDD9"
            fillOpacity="0.42"
            className="dark:fill-[#5E1A2D]/30"
          />
          <path
            d="M1238 0C1214 68 1236 144 1308 186C1360 216 1410 214 1460 198"
            stroke="#F4A9BE"
            strokeOpacity="0.42"
            strokeWidth="36"
            strokeLinecap="round"
            fill="none"
            className="dark:stroke-[#7F223A]/25"
          />
          <path
            d="M1292 -10C1272 50 1296 112 1356 142C1398 163 1432 158 1464 146"
            stroke="#FFFFFF"
            strokeOpacity="0.52"
            strokeWidth="12"
            fill="none"
            className="dark:stroke-white/5"
          />
        </svg>

        {/* Bottom-Left SZMC Campus Building Silhouette (mirrored to match reference slope) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-0 left-0 w-[62%] sm:w-[46%] lg:w-[40%] max-w-[580px] z-[1]"
        >
          <img
            src={szmcBuildingClean}
            alt=""
            className="w-full h-auto object-contain object-bottom -scale-x-100 opacity-75 mix-blend-multiply dark:opacity-20 dark:mix-blend-screen [mask-image:linear-gradient(to_right,black_55%,transparent_100%)]"
          />
        </div>

        {/* Bottom Sweeping Layered Pink Foreground Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[120px] sm:h-[160px] z-[2]"
        >
          <path
            d="M0 195C190 128 365 204 590 162C805 122 1030 62 1440 132V240H0V195Z"
            fill="#F9CFD9"
            fillOpacity="0.52"
            className="dark:fill-[#4D1726]/45"
          />
          <path
            d="M0 222C240 158 465 218 710 176C940 136 1165 98 1440 168V240H0V222Z"
            fill="#F5A7BC"
            fillOpacity="0.55"
            className="dark:fill-[#6B1D33]/48"
          />
          <path
            d="M420 240C645 186 845 144 1060 154C1220 162 1350 202 1440 228V240H420Z"
            fill="#EE7E9C"
            fillOpacity="0.48"
            className="dark:fill-[#8A2340]/42"
          />
        </svg>

        {/* Top-Left Floating Glossy 3D Blood Droplets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-4 sm:top-6 -left-6 sm:-left-5 lg:-left-3 z-[3]"
        >
          <GlossyBloodDrop className="w-[74px] sm:w-[98px] lg:w-[116px] -rotate-[18deg]" />
          <GlossyBloodDrop className="w-[16px] sm:w-[20px] ml-[68px] sm:ml-[88px] -mt-2 rotate-[10deg]" />
        </div>

        {/* Bottom-Right Floating Glossy 3D Blood Droplets */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 sm:bottom-2 -right-5 sm:-right-4 lg:-right-2 z-[5]"
        >
          <GlossyBloodDrop flip className="w-[76px] sm:w-[98px] lg:w-[114px] rotate-[16deg]" />
          <GlossyBloodDrop
            flip
            className="w-[16px] sm:w-[20px] -mt-8 sm:-mt-10 ml-1 -rotate-[12deg]"
          />
        </div>

        {/* Main Content Container */}
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Stack */}
          <div className="text-center max-w-2xl mx-auto">
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EAB5C4] dark:border-[#9E3552]/60 bg-white/85 dark:bg-[#24161E]/85 px-4 py-1.5 shadow-[0_6px_18px_-10px_rgba(122,15,40,0.22)] backdrop-blur-sm">
              <svg
                viewBox="0 0 16 20"
                className="w-3 h-3.5 shrink-0 fill-[#C8162D] dark:fill-[#F4728A]"
                aria-hidden="true"
              >
                <path d="M8 1C6.7 5 2 9.4 2 13.4C2 16.7 4.7 19.2 8 19.2C11.3 19.2 14 16.7 14 13.4C14 9.4 9.3 5 8 1Z" />
              </svg>
              <span className="font-jakarta text-[12px] sm:text-[13px] font-semibold text-[#8E162B] dark:text-[#F8BAC8] tracking-[-0.01em]">
                {homepageContent?.executiveEyebrow === 'Sondhani SZMC Unit Leadership' ||
                !homepageContent?.executiveEyebrow
                  ? 'Our Leadership'
                  : homepageContent.executiveEyebrow}
              </span>
            </div>

            {/* Bold Two-Tone Headline */}
            <h2
              id="leadership-showcase-heading"
              className="mt-4 font-jakarta text-[32px] sm:text-[42px] lg:text-[48px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#151821] dark:text-[#FAF5F7]"
            >
              Meet Our{' '}
              <span className="bg-gradient-to-r from-[#660B21] via-[#9D1736] to-[#7D0E29] dark:from-[#FF8FA6] dark:via-[#F46885] dark:to-[#E24869] bg-clip-text text-transparent">
                Dedicated
              </span>{' '}
              Team
            </h2>

            {/* Subtitle */}
            <p className="mt-3 text-[13px] sm:text-[15px] text-[#4C4F59] dark:text-[#CEC2C9] leading-relaxed max-w-xl mx-auto">
              A passionate team working together for a healthier, kinder and more united community.
            </p>

            {/* Delicate ECG Heartbeat Divider with Central Blood Drop */}
            <div
              aria-hidden="true"
              className="mt-3.5 flex items-center justify-center gap-0 max-w-[300px] mx-auto"
            >
              <div className="flex-1 h-px bg-gradient-to-r from-transparent to-[#CF7086]/80" />
              <svg
                viewBox="0 0 38 20"
                className="w-8 h-4 shrink-0 text-[#A81A38] dark:text-[#F4728A]"
                fill="none"
              >
                <path
                  d="M0 11H10L13 4L17.5 16L21.5 2L25.5 13L28 11H38"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <svg
                viewBox="0 0 16 20"
                className="w-3 h-4 shrink-0 mx-1 fill-[#8F1229] dark:fill-[#F4728A]"
              >
                <path d="M8 1C6.7 5 2 9.4 2 13.4C2 16.7 4.7 19.2 8 19.2C11.3 19.2 14 16.7 14 13.4C14 9.4 9.3 5 8 1Z" />
              </svg>
              <div className="flex-1 h-px bg-gradient-to-l from-transparent to-[#CF7086]/80" />
            </div>

            {/* Segmented Pill Tab Toggle */}
            <div className="mt-6 flex justify-center">
              <div
                role="tablist"
                aria-label="Leadership committees"
                className="relative inline-flex flex-wrap md:flex-nowrap justify-center items-center gap-0.5 md:gap-0 p-1 rounded-[24px] md:rounded-full bg-white/95 dark:bg-[#1E1720]/95 border border-[#EFE0E5] dark:border-white/12 shadow-[0_12px_28px_-14px_rgba(122,15,40,0.24)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'executive'}
                  aria-controls="leadership-committee-panel"
                  onClick={() => handleSelectTab('executive')}
                  className={`relative z-10 min-h-[40px] px-4 sm:px-5 rounded-full inline-flex items-center gap-2 text-[12px] sm:text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937] ${
                    activeTab === 'executive'
                      ? 'text-white'
                      : 'text-[#2C282D] dark:text-[#D5C9D0] hover:text-[#8E1628] dark:hover:text-[#F4A5B5]'
                  }`}
                >
                  {activeTab === 'executive' && (
                    <motion.span
                      layoutId="leadership-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#6B0B21] via-[#981635] to-[#B01F41] shadow-[0_8px_20px_-8px_rgba(122,15,40,0.65)]"
                    />
                  )}
                  <Users className="w-4 h-4 shrink-0" />
                  <span>{homepageContent?.executiveHeading || 'Executive Committee'}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'advisory'}
                  aria-controls="leadership-committee-panel"
                  onClick={() => handleSelectTab('advisory')}
                  className={`relative z-10 min-h-[40px] px-4 sm:px-5 rounded-full inline-flex items-center gap-2 text-[12px] sm:text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937] ${
                    activeTab === 'advisory'
                      ? 'text-white'
                      : 'text-[#2C282D] dark:text-[#D5C9D0] hover:text-[#8E1628] dark:hover:text-[#F4A5B5]'
                  }`}
                >
                  {activeTab === 'advisory' && (
                    <motion.span
                      layoutId="leadership-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#6B0B21] via-[#981635] to-[#B01F41] shadow-[0_8px_20px_-8px_rgba(122,15,40,0.65)]"
                    />
                  )}
                  <ShieldPlus className="w-4 h-4 shrink-0" />
                  <span>{homepageContent?.advisoryHeading || 'Advisory Committee'}</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'past'}
                  aria-controls="leadership-committee-panel"
                  onClick={() => {
                    if (onOpenPastLeadership) {
                      onOpenPastLeadership();
                    } else {
                      handleSelectTab('past');
                    }
                  }}
                  className={`relative z-10 min-h-[40px] px-4 sm:px-5 rounded-full inline-flex items-center gap-2 text-[12px] sm:text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937] ${
                    activeTab === 'past'
                      ? 'text-white'
                      : 'text-[#2C282D] dark:text-[#D5C9D0] hover:text-[#8E1628] dark:hover:text-[#F4A5B5]'
                  }`}
                >
                  {activeTab === 'past' && (
                    <motion.span
                      layoutId="leadership-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#6B0B21] via-[#981635] to-[#B01F41] shadow-[0_8px_20px_-8px_rgba(122,15,40,0.65)]"
                    />
                  )}
                  <History className="w-4 h-4 shrink-0" />
                  <span>Past Leadership</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'founders'}
                  aria-controls="leadership-committee-panel"
                  onClick={() => {
                    if (onOpenFounders) {
                      onOpenFounders();
                    } else {
                      handleSelectTab('founders');
                    }
                  }}
                  className={`relative z-10 min-h-[40px] px-4 sm:px-5 rounded-full inline-flex items-center gap-2 text-[12px] sm:text-[13.5px] font-semibold tracking-[-0.01em] whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1937] ${
                    activeTab === 'founders'
                      ? 'text-white'
                      : 'text-[#2C282D] dark:text-[#D5C9D0] hover:text-[#8E1628] dark:hover:text-[#F4A5B5]'
                  }`}
                >
                  {activeTab === 'founders' && (
                    <motion.span
                      layoutId="leadership-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-[#6B0B21] via-[#981635] to-[#B01F41] shadow-[0_8px_20px_-8px_rgba(122,15,40,0.65)]"
                    />
                  )}
                  <Award className="w-4 h-4 shrink-0" />
                  <span>Our Founders</span>
                </button>
              </div>
            </div>
          </div>

          {/* 8-Column Slim Portrait Card Row */}
          <div
            id="leadership-committee-panel"
            role="tabpanel"
            aria-label={
              activeTab === 'executive'
                ? 'Executive Committee Members'
                : activeTab === 'advisory'
                ? 'Advisory Committee Members'
                : activeTab === 'past'
                ? 'Past Leadership Members'
                : 'Founding Members'
            }
            className="mt-8 sm:mt-10"
          >
            <AnimatePresence mode="wait">
              {visibleMembers.length > 0 ? (
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={
                    isCompactRow
                      ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:flex xl:justify-center gap-2.5 sm:gap-3'
                      : isAdvisoryTab
                      ? 'grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3'
                      : 'grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5 sm:gap-3'
                  }
                >
                  {visibleMembers.map((member, idx) => (
                    <ShowcaseLeadershipCard
                      key={member.id}
                      member={member}
                      index={idx}
                      isCompactRow={isCompactRow}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key={`${activeTab}-empty`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="max-w-lg mx-auto rounded-[20px] bg-[linear-gradient(180deg,#FFFFFF_0%,#FFF4F7_55%,#FCE4EC_100%)] dark:bg-[linear-gradient(180deg,#23151D_0%,#2A1420_55%,#341423_100%)] border border-[#F0CFD9] dark:border-[#8E3552]/40 px-6 py-10 text-center shadow-[0_14px_30px_-16px_rgba(155,28,60,0.22)]"
                >
                  <div className="mx-auto mb-3 w-11 h-11 rounded-full bg-gradient-to-r from-[#780D26] via-[#9C1836] to-[#B72244] text-white flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(120,13,38,0.5)]">
                    {activeTab === 'founders' ? (
                      <Award className="w-5 h-5" />
                    ) : (
                      <History className="w-5 h-5" />
                    )}
                  </div>
                  <h3 className="font-jakarta text-base font-bold text-[#171A21] dark:text-[#F6F1F3]">
                    {activeTab === 'founders' ? 'Our Founders' : 'Past Leadership Archive'}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#5A5E6A] dark:text-[#C5B6BE] leading-relaxed">
                    {activeTab === 'founders'
                      ? 'The founding members who established Sondhani SZMC Unit are being compiled for this honor roll.'
                      : 'Former executive committees and unit alumni leaders are being compiled for this archive.'}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom View All Members CTA with Flanking Hairlines */}
          <div className="mt-8 sm:mt-10 flex items-center justify-center gap-4 sm:gap-6">
            <div
              aria-hidden="true"
              className="hidden sm:block h-px w-28 md:w-44 bg-gradient-to-r from-transparent to-[#DF8FA4]/75 dark:to-[#9E3552]/60"
            />
            <button
              type="button"
              aria-expanded={canExpandInline || isAdvisoryTab ? showAllMembers : undefined}
              onClick={() => {
                if (canExpandInline) {
                  setShowAllMembers((prev) => {
                    const next = !prev;
                    if (!next) {
                      document
                        .getElementById('leadership-showcase')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                    return next;
                  });
                } else if (isAdvisoryTab) {
                  setShowAllMembers((prev) => !prev);
                } else {
                  onSeeAllCommittee(activeTab === 'executive' ? 'executive' : 'advisory');
                }
              }}
              className="btn-tactile min-h-[44px] px-7 sm:px-8 rounded-full bg-gradient-to-r from-[#6F0C23] via-[#9D1836] to-[#B11E40] hover:from-[#5B081C] hover:to-[#951734] text-white text-[13px] sm:text-sm font-semibold tracking-[-0.01em] shadow-[0_12px_26px_-10px_rgba(122,15,40,0.52)] inline-flex items-center gap-2 whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D1836] focus-visible:ring-offset-2"
            >
              <span>
                {canExpandInline
                  ? showAllMembers
                    ? 'Show Less'
                    : `View All Members (${orderedMembers.length})`
                  : isAdvisoryTab && orderedMembers.length > 0
                  ? showAllMembers
                    ? `Showing All ${orderedMembers.length} Members`
                    : `View All Members (${orderedMembers.length})`
                  : 'View All Members'}
              </span>
              {showAllMembers && (canExpandInline || isAdvisoryTab) ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : isAdvisoryTab ? (
                <ChevronDown className="w-4 h-4 shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 shrink-0" />
              )}
            </button>
            <div
              aria-hidden="true"
              className="hidden sm:block h-px w-28 md:w-44 bg-gradient-to-l from-transparent to-[#DF8FA4]/75 dark:to-[#9E3552]/60"
            />
          </div>
        </div>

        {/* Bottom-Left Sondhani Mini Brand Lockup */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center gap-2 absolute bottom-4 sm:bottom-5 left-5 sm:left-8 z-[4] select-none pointer-events-none"
        >
          <span className="relative flex items-center justify-center w-7 h-8">
            <svg viewBox="0 0 28 34" className="w-7 h-8 drop-shadow-[0_4px_8px_rgba(155,19,45,0.28)]">
              <path
                d="M14 1C11.4 8 2 15.2 2 22.6C2 28.8 7.4 33 14 33C20.6 33 26 28.8 26 22.6C26 15.2 16.6 8 14 1Z"
                fill="#C81834"
              />
              <path
                d="M14 26.8C14 26.8 8.3 23.1 8.3 18.9C8.3 17.1 9.7 15.8 11.4 15.8C12.5 15.8 13.5 16.4 14 17.3C14.5 16.4 15.5 15.8 16.6 15.8C18.3 15.8 19.7 17.1 19.7 18.9C19.7 23.1 14 26.8 14 26.8Z"
                fill="#FFFFFF"
              />
              <path
                d="M14 23.4C14 23.4 11.2 21.5 11.2 19.5C11.2 18.6 11.9 18 12.7 18C13.3 18 13.8 18.3 14 18.8C14.2 18.3 14.7 18 15.3 18C16.1 18 16.8 18.6 16.8 19.5C16.8 21.5 14 23.4 14 23.4Z"
                fill="#C81834"
              />
            </svg>
          </span>
          <div className="leading-none">
            <p className="font-jakarta text-[14px] font-extrabold tracking-[-0.02em] text-[#7D0F29] dark:text-[#F8BAC8]">
              Sondhani
            </p>
            <p className="text-[8.5px] font-medium text-[#5A494E] dark:text-[#CFC0C6] tracking-[0.01em] mt-0.5">
              Blood Donation Network
            </p>
          </div>
        </div>

        {/* Bottom-Right Handwritten Script Signature */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute bottom-5 sm:bottom-6 right-16 lg:right-24 z-[4] select-none pointer-events-none -rotate-[6deg]"
        >
          <p className="font-script text-[28px] lg:text-[34px] font-bold leading-none text-[#8F122A] dark:text-[#F8BAC8]">
            Together for Life
          </p>
          <svg
            viewBox="0 0 180 12"
            fill="none"
            className="w-[140px] lg:w-[172px] h-3 -mt-0.5 ml-4 text-[#D8657E] dark:text-[#F4728A]"
          >
            <path
              d="M2 9C48 2 118 2 178 7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>

      <LeadershipProfileModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </>
  );
};
