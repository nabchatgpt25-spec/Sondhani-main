import React, { useEffect, useId, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Droplet,
  Heart,
  HeartHandshake,
  Phone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { SiteContent, SiteSettings, StatsSummary } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { DEFAULT_SITE_CONTENT } from '../../data/defaultSiteContent';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import type { AboutSectionKey } from './PublicInfoViews';

interface AboutMissionViewProps {
  siteSettings?: SiteSettings;
  siteContent?: SiteContent;
  statsSummary?: StatsSummary;
  focusSection?: AboutSectionKey | null;
  onClearFocusSection?: () => void;
  onNavigate: (tab: string) => void;
  onBecomeDonor: () => void;
}

/** Custom crimson bullseye-target icon matching the Mission card */
const TargetIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 88 88"
    fill="none"
    className={className}
  >
    <circle cx="42" cy="48" r="29" stroke="#A60D2E" strokeWidth="6.5" />
    <circle cx="42" cy="48" r="18" stroke="#A60D2E" strokeWidth="6" />
    <circle cx="42" cy="48" r="7.5" fill="#A60D2E" />
    {/* Arrow shaft piercing from top-right into bullseye */}
    <path
      d="M42 48L71 19"
      stroke="#A60D2E"
      strokeWidth="6"
      strokeLinecap="round"
    />
    {/* Arrow fletching */}
    <path
      d="M62 28L63.5 14L72 22.5M60 30L74 28.5L65.5 20"
      fill="#A60D2E"
      stroke="#A60D2E"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

/** Custom crimson eye icon matching the Vision card */
const VisionEyeIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 88 88"
    fill="none"
    className={className}
  >
    <path
      d="M9 44C18.5 28.5 30.8 22 44 22C57.2 22 69.5 28.5 79 44C69.5 59.5 57.2 66 44 66C30.8 66 18.5 59.5 9 44Z"
      stroke="#A60D2E"
      strokeWidth="6.5"
      strokeLinejoin="round"
    />
    <circle cx="44" cy="44" r="12" fill="#A60D2E" />
    <circle cx="48.5" cy="39.5" r="3.4" fill="#FFFFFF" />
  </svg>
);

/** Value Card Icon 1: Hand holding heart (Humanity) */
const HumanityIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 56 56" fill="none" className={className}>
    <path
      d="M28 29C28 29 19 23.2 19 16.8C19 13.7 21.5 11.4 24.4 11.4C26.3 11.4 27.6 12.4 28 13.5C28.4 12.4 29.7 11.4 31.6 11.4C34.5 11.4 37 13.7 37 16.8C37 23.2 28 29 28 29Z"
      fill="url(#val-humanity)"
    />
    <defs>
      <linearGradient id="val-humanity" x1="19" y1="11" x2="37" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="#E11D48" />
        <stop offset="1" stopColor="#8E0B29" />
      </linearGradient>
    </defs>
    <path
      d="M11 36L19 33C20.8 32.3 22.8 32.5 24.5 33.4L29.2 35.8C30.4 36.4 31.9 36.4 33.1 35.8L41.5 31.6C43.1 30.8 45 31.5 45.7 33.1C46.3 34.5 45.8 36.2 44.5 37L32.8 44.2C30.5 45.6 27.6 45.8 25.1 44.7L11 38.4V36Z"
      fill="#A60D2E"
    />
    <rect x="7" y="34" width="5.5" height="11" rx="2" fill="#8E0B29" />
  </svg>
);

/** Value Card Icon 2: Group of 3 volunteers (Voluntary Service) */
const VoluntaryIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 56 56" fill="none" className={className}>
    <circle cx="28" cy="18" r="6.2" fill="#B81236" />
    <circle cx="15.5" cy="22" r="4.6" fill="#9A0C2B" />
    <circle cx="40.5" cy="22" r="4.6" fill="#9A0C2B" />
    <path
      d="M16.5 42C16.5 34.5 21.6 29 28 29C34.4 29 39.5 34.5 39.5 42H16.5Z"
      fill="#B81236"
    />
    <path
      d="M7 40.5C7 35 10.6 31 15.2 31C16.9 31 18.4 31.5 19.6 32.5C17.2 35 15.7 38.1 15.3 40.5H7Z"
      fill="#8E0B29"
    />
    <path
      d="M49 40.5C49 35 45.4 31 40.8 31C39.1 31 37.6 31.5 36.4 32.5C38.8 35 40.3 38.1 40.7 40.5H49Z"
      fill="#8E0B29"
    />
  </svg>
);

/** Value Card Icon 3: Shield with checkmark (Integrity) */
const IntegrityIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 56 56" fill="none" className={className}>
    <path
      d="M28 9L44 15V28.5C44 38.2 37.2 45.6 28 48.5C18.8 45.6 12 38.2 12 28.5V15L28 9Z"
      fill="#B21034"
    />
    <path
      d="M22.2 29.2L26.2 33.2L34.5 24"
      stroke="#FFFFFF"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Value Card Icon 4: Handshake (Compassion) */
const CompassionIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 56 56" fill="none" className={className}>
    <path
      d="M11 26L19 18L26.5 22L31 19L37.5 18L45 26L38 35.5L32.8 40C30.8 41.6 27.9 41.6 25.9 40L18 33.5L11 26Z"
      fill="#B21034"
    />
    <path
      d="M21 24.5L26 20.5C27.4 19.4 29.4 19.4 30.8 20.5L33.5 22.8C34.5 23.6 34.4 25.2 33.2 25.8L28.5 28.2"
      stroke="#FFFFFF"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M22 33.2L25.5 36.2M26 36L29.5 39M30.5 31.8L35 35.6"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Value Card Icon 5: Three linked figures raising arms (Unity) */
const UnityIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg aria-hidden="true" viewBox="0 0 56 56" fill="none" className={className}>
    <circle cx="28" cy="17.5" r="4.8" fill="#B21034" />
    <circle cx="15" cy="21" r="4" fill="#9A0C2B" />
    <circle cx="41" cy="21" r="4" fill="#9A0C2B" />
    <path
      d="M28 24.5V43M28 27L19 20.5M28 27L37 20.5M28 35L23 44M28 35L33 44"
      stroke="#B21034"
      strokeWidth="3.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 27V39M15 29L8 23.5M15 35L11.5 43M15 35L18.5 43"
      stroke="#9A0C2B"
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M41 27V39M41 29L48 23.5M41 35L37.5 43M41 35L44.5 43"
      stroke="#9A0C2B"
      strokeWidth="3.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Small decorative blood-drop crest with horizontal lines */
const DropDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  const uid = useId().replace(/:/g, '');
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`} aria-hidden="true">
      <span className="w-16 sm:w-20 h-px bg-gradient-to-r from-transparent to-[#B61235]/70 relative">
        <span className="w-1 h-1 rounded-full bg-[#B61235] absolute right-0 top-1/2 -translate-y-1/2" />
      </span>
      <svg viewBox="0 0 18 24" className="w-4 h-5 shrink-0 drop-shadow-[0_2px_4px_rgba(160,10,42,0.3)]">
        <defs>
          <radialGradient id={`drop-div-${uid}`} cx="36%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#FF5F7F" />
            <stop offset="55%" stopColor="#C81034" />
            <stop offset="100%" stopColor="#7A0620" />
          </radialGradient>
        </defs>
        <path
          d="M9 1C6.5 6.4 2 11.2 2 16C2 19.9 5.1 23 9 23C12.9 23 16 19.9 16 16C16 11.2 11.5 6.4 9 1Z"
          fill={`url(#drop-div-${uid})`}
        />
        <path
          d="M6.2 12.2C5.2 14.3 5 16.4 5.9 18.1"
          stroke="#FFFFFF"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </svg>
      <span className="w-16 sm:w-20 h-px bg-gradient-to-l from-transparent to-[#B61235]/70 relative">
        <span className="w-1 h-1 rounded-full bg-[#B61235] absolute left-0 top-1/2 -translate-y-1/2" />
      </span>
    </div>
  );
};

/** Modal shown when clicking "Learn More About Our Journey →" */
const JourneyDetailModal: React.FC<{
  open: boolean;
  onClose: () => void;
  siteSettings: SiteSettings;
  siteContent: SiteContent;
  onNavigate: (tab: string) => void;
  onBecomeDonor: () => void;
}> = ({ open, onClose, siteSettings, siteContent, onNavigate, onBecomeDonor }) => {
  useModalScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const about = siteContent.about;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="journey-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-[24px] bg-white dark:bg-[#1A1217] border border-[#F0D2DC] dark:border-white/15 shadow-2xl p-6 sm:p-8 space-y-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close journey details"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#FDF0F4] dark:bg-white/10 text-[#960D2B] dark:text-[#F8BAC8] hover:bg-[#F8DCE6] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2 pr-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#C11238] to-[#8F0A26] text-white text-xs font-semibold">
            <Droplet className="w-3.5 h-3.5 fill-white" />
            Our Journey &amp; Charter
          </span>
          <h2
            id="journey-modal-title"
            className="font-editorial text-2xl sm:text-3xl font-bold text-[#1A1638] dark:text-white"
          >
            {siteSettings.brandName} · SZMC Unit, Bogura
          </h2>
          <p className="text-sm text-[#4A3B47] dark:text-[#D5C3CD] leading-relaxed">
            {about.pageSubtitle}
          </p>
        </div>

        <div className="space-y-3 text-sm text-[#3A2D39] dark:text-[#E2D4DC] leading-relaxed">
          {about.backgroundParagraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
          {about.pullQuote && (
            <blockquote className="py-3 px-4 rounded-2xl bg-[#FFF3F7] dark:bg-white/5 font-editorial italic text-base text-[#7E0C25] dark:text-[#F8BAC8]">
              {about.pullQuote}
            </blockquote>
          )}
        </div>

        <div className="space-y-3 pt-2 border-t border-[#F0D6DF] dark:border-white/10">
          <h3 className="font-editorial font-bold text-lg text-[#1A1638] dark:text-white">
            {about.objectivesHeading}
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[#3A2D39] dark:text-[#DFD0D8]">
            {about.objectives.map((goal, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#B01032] dark:text-[#F4A5B5] shrink-0 mt-0.5" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F0D6DF] dark:border-white/10 text-xs">
          <div className="p-3 rounded-xl bg-[#FFF5F8] dark:bg-white/5">
            <p className="text-[#7E5A68] dark:text-[#C4AAB7]">Institution</p>
            <p className="font-semibold text-[#1A1638] dark:text-white mt-0.5">SZMC, Bogura</p>
          </div>
          <div className="p-3 rounded-xl bg-[#FFF5F8] dark:bg-white/5">
            <p className="text-[#7E5A68] dark:text-[#C4AAB7]">Emergency Helpline</p>
            <p className="font-semibold text-[#A60D2E] dark:text-[#F8BAC8] mt-0.5 inline-flex items-center gap-1 tabular-nums">
              <Phone className="w-3 h-3" />
              {siteSettings.helplinePhone}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#FFF5F8] dark:bg-white/5">
            <p className="text-[#7E5A68] dark:text-[#C4AAB7]">Membership</p>
            <p className="font-semibold text-[#1A1638] dark:text-white mt-0.5">Voluntary &amp; Free</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              onBecomeDonor();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#C11238] to-[#8C0A26] text-white text-sm font-semibold shadow-md hover:brightness-105 transition-all cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            Join Donor Registry
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('leadership');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D9A7B7] dark:border-white/20 text-[#8F0C28] dark:text-[#F8BAC8] text-sm font-semibold hover:bg-[#FFF0F4] dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Users className="w-4 h-4" />
            See All Committees
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('contact');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#E5C9D3] dark:border-white/15 text-[#433340] dark:text-[#DECED6] text-sm font-medium hover:bg-[#FFF5F8] dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            Contact Unit Office
          </button>
        </div>
      </div>
    </div>
  );
};

export const AboutMissionView: React.FC<AboutMissionViewProps> = ({
  siteSettings = DEFAULT_SITE_SETTINGS,
  siteContent = DEFAULT_SITE_CONTENT,
  statsSummary,
  focusSection = null,
  onClearFocusSection,
  onNavigate,
  onBecomeDonor,
}) => {
  const uid = useId().replace(/:/g, '');
  const [highlightedSection, setHighlightedSection] = useState<AboutSectionKey | null>(focusSection);
  const [isJourneyOpen, setIsJourneyOpen] = useState(false);

  useEffect(() => {
    if (!focusSection) return;
    setHighlightedSection(focusSection);
    const scrollTimer = window.setTimeout(() => {
      if (focusSection === 'committee') {
        onNavigate('leadership');
        onClearFocusSection?.();
        return;
      }
      const el = document.getElementById(`about-${focusSection}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
    const clearTimer = window.setTimeout(() => {
      setHighlightedSection((prev) => (prev === focusSection ? null : prev));
      onClearFocusSection?.();
    }, 2800);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusSection, onClearFocusSection, onNavigate]);

  const valuesList = [
    {
      title: 'Humanity',
      desc: 'Putting human life first, always.',
      icon: <HumanityIcon className="w-12 h-12" />,
    },
    {
      title: 'Voluntary Service',
      desc: 'Serving selflessly for the community.',
      icon: <VoluntaryIcon className="w-12 h-12" />,
    },
    {
      title: 'Integrity',
      desc: 'Transparency in action, trust in heart.',
      icon: <IntegrityIcon className="w-12 h-12" />,
    },
    {
      title: 'Compassion',
      desc: 'Standing beside people in their darkest hours.',
      icon: <CompassionIcon className="w-12 h-12" />,
    },
    {
      title: 'Unity',
      desc: 'Together we are stronger.',
      icon: <UnityIcon className="w-12 h-12" />,
    },
  ];

  // Live stats with screenshot-accurate fallbacks
  const formatPlus = (val: number | undefined, fallback: string) =>
    typeof val === 'number' && val > 0 ? `${val.toLocaleString()}+` : fallback;

  const donorsDisplay = formatPlus(statsSummary?.totalDonors, '1,250+');
  const donationsDisplay = formatPlus(statsSummary?.totalVerifiedDonations, '850+');
  const unitsDisplay = formatPlus(
    statsSummary?.totalVerifiedDonations ? statsSummary.totalVerifiedDonations * 4 : undefined,
    '4,200+'
  );

  return (
    <div className="relative w-full overflow-x-clip bg-[#FFF6F8] dark:bg-[#130C11] text-[#1C1838] dark:text-[#F5ECF0] animate-fade-in">
      {/* ════════════════════════════════════════════════════════════════
          1. HERO BANNER — Full-bleed blush + hand holding glossy drop
          ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-r from-[#FFF5F7] via-[#FFEBF1] to-[#FAD3DF] dark:from-[#1B0F17] dark:via-[#23101B] dark:to-[#2D101E]">
        {/* Soft diagonal silk light streak on top-left */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-24 w-[480px] h-[340px] rounded-full bg-gradient-to-br from-[#FBC2D4]/45 via-[#FFDCE6]/25 to-transparent blur-2xl dark:from-[#8C1D40]/20"
        />

        {/* Right photographic scene extracted cleanly from reference */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[74%] lg:w-[66%] xl:w-[62%]">
          <img
            src="/assets/about/hero_scene.png"
            alt="Volunteer hand gently cradling a glowing crimson blood drop with heartbeat emblem"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right md:object-[center_right] select-none opacity-35 md:opacity-100 dark:opacity-55 md:dark:opacity-75"
          />
          {/* Smooth left edge dissolve into blush hero canvas */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-24 sm:w-44 lg:w-52 bg-gradient-to-r from-[#FFF5F7] via-[#FFF0F4]/80 to-transparent dark:from-[#1B0F17] dark:via-[#1B0F17]/75"
          />
        </div>

        {/* Hero Copy */}
        <div className="relative z-10 max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-11 pb-16 sm:pb-20 lg:pb-22 min-h-[290px] sm:min-h-[340px] lg:min-h-[372px] flex flex-col justify-center">
          <div className="max-w-[560px] space-y-3 sm:space-y-3.5">
            {/* Eyebrow pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 dark:bg-white/12 shadow-[0_6px_18px_rgba(148,15,44,0.12)] border border-[#F6D5DF] dark:border-white/15">
              <span className="inline-flex items-center justify-center w-4 h-4 text-[#B10E32] dark:text-[#FF8AA3]">
                <Heart className="w-3.5 h-3.5 fill-current" />
              </span>
              <span className="text-[13px] sm:text-sm font-bold tracking-tight text-[#8F0E2B] dark:text-[#FBD0DC] whitespace-nowrap">
                About Sondhani
              </span>
            </div>

            {/* Dominant Two-Tone Editorial Headline */}
            <h1 className="font-editorial text-[34px] sm:text-[46px] lg:text-[54px] font-bold leading-[1.04] tracking-[-0.02em] text-balance">
              <span className="block text-[#1A153A] dark:text-white">Our Mission, Vision</span>
              <span className="block text-[#A30B2D] dark:text-[#FF7091]">&amp; Background</span>
            </h1>

            {/* Italic Subtitle */}
            <p className="font-editorial italic text-[17px] sm:text-[20px] lg:text-[22px] leading-[1.3] text-[#1E1A3D] dark:text-[#ECDCE4] max-w-[440px]">
              A journey of compassion, service and commitment since 1992.
            </p>

            {/* Centered-under-subtitle blood drop divider */}
            <div className="pt-1 pl-4 sm:pl-10">
              <DropDivider />
            </div>
          </div>
        </div>

        {/* Sweeping silky blush & crimson ribbon separating Hero and Mission/Vision */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 88"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-[46px] sm:h-[62px] lg:h-[74px] z-20"
        >
          <defs>
            <linearGradient id={`hero-ribbon-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E46C8C" stopOpacity="0.88" />
              <stop offset="32%" stopColor="#F5A7BC" stopOpacity="0.52" />
              <stop offset="68%" stopColor="#F9CEDB" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#CC1E48" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id={`hero-ribbon-r-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFF6F8" stopOpacity="0" />
              <stop offset="72%" stopColor="#FFF6F8" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#B80D32" stopOpacity="0.95" />
            </linearGradient>
          </defs>
          {/* Left blush ribbon curl sweeping down */}
          <path
            d="M0 10C155 44 335 76 580 76C860 76 1160 54 1440 8V88H0V10Z"
            fill={`url(#hero-ribbon-l-${uid})`}
            className="dark:opacity-45"
          />
          {/* Deep crimson curve at far right */}
          <path
            d="M1135 88C1245 78 1345 48 1440 16V44C1350 74 1255 86 1135 88Z"
            fill={`url(#hero-ribbon-r-${uid})`}
            className="dark:opacity-55"
          />
          {/* Clean white-blush ground wave meeting next section */}
          <path
            d="M0 54C240 86 520 88 860 80C1120 74 1295 58 1440 32V88H0V54Z"
            className="fill-[#FFF6F8] dark:fill-[#130C11]"
          />
        </svg>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          2. MISSION & VISION CARDS (Side-by-Side)
          ════════════════════════════════════════════════════════════════ */}
      <section
        id="about-mission"
        className="relative max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-10 pt-2 sm:pt-4 pb-8 sm:pb-10 scroll-mt-10"
      >
        <div
          className={`grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 transition-all rounded-[24px] ${
            highlightedSection === 'mission'
              ? 'ring-2 ring-[#B81236]/45 p-2 -m-2'
              : ''
          }`}
        >
          {/* OUR MISSION CARD */}
          <article className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#FFFFFF] via-[#FFF6F8] to-[#FAD8E2] dark:from-[#21141C] dark:via-[#1D1218] dark:to-[#2B1420] border border-white dark:border-white/10 shadow-[0_14px_34px_rgba(155,16,48,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
            {/* Soft silky wave accent inside bottom of card */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[64px] opacity-55 dark:opacity-20"
            >
              <path
                d="M0 60C140 20 260 95 430 62C520 45 570 30 600 22V100H0V60Z"
                fill="#F7AFC3"
              />
              <path
                d="M0 80C180 42 360 102 600 54V100H0V80Z"
                fill="#F18CA8"
                fillOpacity="0.6"
              />
            </svg>

            {/* Icon + delicate inner vertical hairline */}
            <div className="relative z-10 flex items-center gap-5 sm:gap-6 shrink-0">
              <div className="w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] flex items-center justify-center">
                <TargetIcon className="w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] drop-shadow-[0_4px_10px_rgba(150,12,42,0.14)]" />
              </div>
              <span
                aria-hidden="true"
                className="hidden sm:block w-px h-[106px] bg-gradient-to-b from-transparent via-[#A91032]/50 to-transparent"
              />
            </div>

            {/* Text Column */}
            <div className="relative z-10 space-y-2.5 min-w-0">
              <span className="inline-flex items-center px-5 py-1.5 rounded-full bg-gradient-to-b from-[#CF173F] via-[#B10E32] to-[#7E0621] text-white text-[15px] sm:text-base font-bold shadow-[0_6px_14px_rgba(136,8,35,0.28)]">
                Our Mission
              </span>
              <h2 className="font-editorial text-[22px] sm:text-[25px] font-bold leading-[1.18] text-[#1A1638] dark:text-white tracking-tight">
                To Save Lives, Together
              </h2>
              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.52] text-[#2A243C] dark:text-[#DFCFD8]">
                Sondhani is dedicated to promote voluntary blood donation, support patients in
                need, and build a healthy, compassionate and socially responsible community.
              </p>
            </div>
          </article>

          {/* OUR VISION CARD */}
          <article className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#FFFFFF] via-[#FFF6F8] to-[#FAD8E2] dark:from-[#21141C] dark:via-[#1D1218] dark:to-[#2B1420] border border-white dark:border-white/10 shadow-[0_14px_34px_rgba(155,16,48,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[0_14px_34px_rgba(0,0,0,0.45)] p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
            {/* Soft silky wave accent inside bottom of card */}
            <svg
              aria-hidden="true"
              viewBox="0 0 600 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-[64px] opacity-55 dark:opacity-20"
            >
              <path
                d="M0 72C175 94 310 24 475 48C540 58 580 50 600 42V100H0V72Z"
                fill="#F7AFC3"
              />
              <path
                d="M0 84C210 52 385 100 600 60V100H0V84Z"
                fill="#F18CA8"
                fillOpacity="0.6"
              />
            </svg>

            {/* Icon + delicate inner vertical hairline */}
            <div className="relative z-10 flex items-center gap-5 sm:gap-6 shrink-0">
              <div className="w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] flex items-center justify-center">
                <VisionEyeIcon className="w-[70px] h-[70px] sm:w-[78px] sm:h-[78px] drop-shadow-[0_4px_10px_rgba(150,12,42,0.14)]" />
              </div>
              <span
                aria-hidden="true"
                className="hidden sm:block w-px h-[106px] bg-gradient-to-b from-transparent via-[#A91032]/50 to-transparent"
              />
            </div>

            {/* Text Column */}
            <div className="relative z-10 space-y-2.5 min-w-0">
              <span className="inline-flex items-center px-5 py-1.5 rounded-full bg-gradient-to-b from-[#CF173F] via-[#B10E32] to-[#7E0621] text-white text-[15px] sm:text-base font-bold shadow-[0_6px_14px_rgba(136,8,35,0.28)]">
                Our Vision
              </span>
              <h2 className="font-editorial text-[22px] sm:text-[25px] font-bold leading-[1.18] text-[#1A1638] dark:text-white tracking-tight">
                A Blood-Safe &amp; Caring Society
              </h2>
              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.52] text-[#2A243C] dark:text-[#DFCFD8]">
                We envision a society where blood donation is a regular habit, and no one has to
                suffer for lack of blood, with the power of collective kindness.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          3. OUR VALUES — What Drives Us (5 cards)
          ════════════════════════════════════════════════════════════════ */}
      <section className="relative max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-10 pt-3 sm:pt-5 pb-10 sm:pb-12">
        {/* Subtle horizontal blush glow behind the row */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-14 h-56 rounded-full bg-gradient-to-r from-[#F9D0DC]/40 via-[#FFDDE7]/55 to-[#F9D0DC]/40 blur-3xl dark:from-[#6D102D]/15 dark:via-[#8F153B]/20 dark:to-[#6D102D]/15"
        />

        {/* Centered Pill + Line + Serif Heading */}
        <div className="relative z-10 text-center space-y-2 mb-7 sm:mb-8">
          <div className="inline-flex items-center justify-center gap-3 w-full max-w-[540px]">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent via-[#A91032]/55 to-[#A91032]" />
            <span className="inline-flex items-center px-6 py-1.5 rounded-full bg-gradient-to-b from-[#CF173F] via-[#AE0D30] to-[#7D0620] text-white text-[15px] sm:text-base font-bold shadow-[0_6px_16px_rgba(136,8,35,0.28)] whitespace-nowrap">
              Our Values
            </span>
            <span className="flex-1 h-px bg-gradient-to-l from-transparent via-[#A91032]/55 to-[#A91032]" />
          </div>

          <h2 className="font-editorial text-[28px] sm:text-[34px] font-bold text-[#1A1638] dark:text-white leading-[1.1] tracking-tight pt-1">
            What Drives Us
          </h2>
          <p className="text-[15px] sm:text-[17px] text-[#28203B] dark:text-[#DFCFD8]">
            These values guide every step of our journey.
          </p>
        </div>

        {/* 5 Value Cards */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {valuesList.map((val, idx) => (
            <div
              key={val.title}
              className={`rounded-[18px] bg-gradient-to-b from-[#FFFFFF]/95 via-[#FFF7F9]/95 to-[#FBE0E9]/90 dark:from-[#23151E]/95 dark:via-[#1E1219]/95 dark:to-[#2C1622]/90 border border-white/95 dark:border-white/10 shadow-[0_10px_24px_rgba(155,16,48,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.4)] px-4 py-5 sm:py-6 flex flex-col items-center text-center transition-transform duration-200 hover:-translate-y-1 ${
                idx === 4 ? 'col-span-2 sm:col-span-1 max-w-[260px] mx-auto w-full sm:max-w-none' : ''
              }`}
            >
              <div className="w-14 h-14 flex items-center justify-center mb-2.5 drop-shadow-[0_3px_8px_rgba(160,10,42,0.14)]">
                {val.icon}
              </div>
              <h3 className="font-display text-[15.5px] sm:text-[16.5px] font-bold text-[#1A1638] dark:text-white leading-snug mb-1.5">
                {val.title}
              </h3>
              <p className="text-[12.5px] sm:text-[13px] leading-[1.42] text-[#2F2640] dark:text-[#D5C3CD]">
                {val.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          4. OUR BACKGROUND — A Legacy Since 1992
          ════════════════════════════════════════════════════════════════ */}
      <section
        id="about-background"
        className="relative w-full overflow-hidden pt-6 sm:pt-8 pb-16 sm:pb-20 lg:pb-24 bg-gradient-to-b from-[#FFF6F8] via-[#FCEAF0] to-[#F9D0DC] dark:from-[#130C11] dark:via-[#1C0F17] dark:to-[#28101C] scroll-mt-10"
      >
        {/* Soft pink clouds / sky glow above memorial */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-28 bg-gradient-to-b from-[#FFF6F8] to-transparent dark:from-[#130C11]"
        />

        {/* Far-left vintage dusky rose trees peeking behind polaroid */}
        <img
          src="/assets/about/legacy_trees_left.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute left-0 top-0 h-[270px] lg:h-[300px] w-auto object-cover select-none opacity-85 dark:opacity-30 mix-blend-multiply dark:mix-blend-screen"
        />

        {/* Right backdrop: National Martyrs' Memorial + misty pink trees + "From 1992 to Today..." */}
        <div className="pointer-events-none absolute right-0 bottom-4 sm:bottom-6 w-full md:w-[58%] lg:w-[50%] max-w-[660px] h-[250px] sm:h-[320px] lg:h-[360px]">
          <img
            src="/assets/about/memorial_scene.png"
            alt="National Martyrs' Memorial tinted in soft rose blush with script reading From 1992 to Today, A Movement for Humanity"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain object-right-bottom select-none opacity-25 md:opacity-95 dark:opacity-20 md:dark:opacity-60"
          />
        </div>

        {/* Left decorative glossy crimson ribbon curl at bottom-left edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 110 170"
          fill="none"
          className="pointer-events-none hidden sm:block absolute left-0 bottom-8 w-[64px] lg:w-[78px] h-auto z-20"
        >
          <defs>
            <linearGradient id={`bg-curl-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F14E73" />
              <stop offset="55%" stopColor="#BC0E32" />
              <stop offset="100%" stopColor="#72051C" />
            </linearGradient>
          </defs>
          <path
            d="M-6 28C32 48 56 88 54 134C52 150 40 162 24 166C14 168 4 160 4 148C4 128 24 106 20 82C16 58 2 44 -6 38V28Z"
            fill={`url(#bg-curl-${uid})`}
          />
          <path
            d="M12 72C26 92 29 114 20 134C13 148 3 152 -4 144"
            stroke="#FFCAD8"
            strokeWidth="2.5"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
        </svg>

        {/* Main Content Grid */}
        <div
          className={`relative z-10 max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-10 transition-all rounded-[24px] ${
            highlightedSection === 'background'
              ? 'ring-2 ring-[#B81236]/45 p-3 -m-3'
              : ''
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Tilted White Polaroid Group Photo */}
            <div className="md:col-span-5 lg:col-span-4 flex justify-center md:justify-start">
              <div className="relative -rotate-[4.5deg] sm:-rotate-[5.5deg] transition-transform duration-300 hover:rotate-0 bg-white dark:bg-[#F5ECF0] p-2.5 sm:p-3 pb-3.5 sm:pb-4 rounded-[6px] shadow-[0_22px_48px_rgba(92,10,32,0.28)] max-w-[335px] sm:max-w-[360px] w-full">
                <img
                  src="/assets/about/legacy_group_photo.png"
                  alt="Historic monochrome group photograph of Sondhani Blood Donation Network volunteers"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto aspect-[234/210] object-cover rounded-[2px] block"
                />
              </div>
            </div>

            {/* Center-Right Column: Background Story */}
            <div className="md:col-span-7 lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-b from-[#CF173F] via-[#AE0D30] to-[#7D0620] text-white text-[13.5px] sm:text-sm font-bold shadow-[0_6px_16px_rgba(136,8,35,0.28)]">
                <Droplet className="w-3.5 h-3.5 fill-white" />
                <span>Our Background</span>
              </span>

              <h2 className="font-editorial text-[32px] sm:text-[38px] lg:text-[42px] font-bold leading-[1.08] tracking-tight">
                <span className="text-[#1A153A] dark:text-white">A Legacy Since </span>
                <span className="bg-gradient-to-r from-[#5E0A28] to-[#9E0E30] dark:from-[#FF8AA3] dark:to-[#F4B4C4] bg-clip-text text-transparent">
                  1992
                </span>
              </h2>

              <div className="space-y-3.5 text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#221D36] dark:text-[#E8D8E0]">
                <p>
                  Sondhani was established in 1992 with a simple but powerful idea — to stand
                  beside people in need, and to create a compassionate community through voluntary
                  blood donation and humanitarian service.
                </p>
                <p>
                  Over the years, Sondhani has grown into a trusted network, uniting medical
                  students, professionals and well-wishers to save lives, support communities and
                  spread the message of humanity across Bangladesh.
                </p>
              </div>

              <div className="pt-1.5">
                <button
                  type="button"
                  onClick={() => setIsJourneyOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 sm:py-3 rounded-full bg-gradient-to-r from-[#C81238] via-[#AE0C30] to-[#8A0824] text-white text-[13.5px] sm:text-sm font-bold shadow-[0_8px_20px_rgba(136,8,35,0.3)] hover:brightness-108 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Learn More About Our Journey</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right breathing column on lg+ so memorial & script remain fully visible */}
            <div className="hidden lg:block lg:col-span-3" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          5. BOTTOM DEEP CRIMSON WAVE + LIVE STATS BAR
          ════════════════════════════════════════════════════════════════ */}
      <section className="relative w-full overflow-hidden bg-gradient-to-r from-[#9E0B2D] via-[#830722] to-[#600317] text-white pt-14 sm:pt-16 pb-7 sm:pb-8 -mt-10 sm:-mt-12">
        {/* Sweeping pink/rose ribbon wave rising cleanly along the top edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 86"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 inset-x-0 w-full h-[54px] sm:h-[68px]"
        >
          <defs>
            <linearGradient id={`ftr-wave-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E94E77" />
              <stop offset="35%" stopColor="#FF97B3" />
              <stop offset="68%" stopColor="#DC2C59" />
              <stop offset="100%" stopColor="#9A0C2D" />
            </linearGradient>
          </defs>
          {/* Upper blush fill merging seamlessly from background section */}
          <path
            d="M0 0H1440V18C1230 62 965 72 720 38C475 4 235 8 0 38V0Z"
            className="fill-[#F9D0DC] dark:fill-[#28101C]"
          />
          {/* Translucent silky pink ribbon */}
          <path
            d="M0 32C240 6 470 8 730 40C975 70 1215 62 1440 16V34C1215 78 965 82 720 50C475 18 245 20 0 46V32Z"
            fill={`url(#ftr-wave-top-${uid})`}
          />
          {/* Lower highlight sheen */}
          <path
            d="M0 44C235 18 475 18 725 48C975 78 1220 74 1440 30V44C1220 84 975 84 720 56C470 26 240 28 0 54V44Z"
            fill="#F67FA0"
            fillOpacity="0.45"
          />
        </svg>

        {/* Glossy small blood drop perched at right edge of wave */}
        <svg
          aria-hidden="true"
          viewBox="0 0 42 56"
          className="pointer-events-none hidden sm:block absolute right-3 lg:right-8 -top-3 w-[38px] lg:w-[44px] h-auto z-20 drop-shadow-[0_6px_14px_rgba(60,2,16,0.45)]"
        >
          <defs>
            <radialGradient id={`ftr-drop-${uid}`} cx="35%" cy="32%" r="72%">
              <stop offset="0%" stopColor="#FF718E" />
              <stop offset="40%" stopColor="#D6133A" />
              <stop offset="100%" stopColor="#6D0419" />
            </radialGradient>
          </defs>
          <path
            d="M21 3C16.5 14.5 5 25.5 5 36.5C5 45.6 12.2 53 21 53C29.8 53 37 45.6 37 36.5C37 25.5 25.5 14.5 21 3Z"
            fill={`url(#ftr-drop-${uid})`}
            stroke="#FFCBD9"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          <path
            d="M14.5 25C11.5 30.5 11 36 13.2 40.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
        </svg>

        {/* Bottom Stats Row + Join Our Mission Button */}
        <div className="relative z-10 max-w-[1220px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-4 pt-3">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center lg:justify-start gap-x-6 lg:gap-x-7 gap-y-5 w-full lg:w-auto">
            {/* Stat 1: Verified Donors */}
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 sm:w-9 sm:h-9 text-white shrink-0" />
              <div className="leading-tight">
                <p className="text-[22px] sm:text-[26px] font-bold tabular-nums text-white tracking-tight">
                  {donorsDisplay}
                </p>
                <p className="text-[12px] sm:text-[13px] text-white/90 font-medium whitespace-nowrap">
                  Verified Donors
                </p>
              </div>
            </div>

            <span aria-hidden="true" className="hidden sm:block w-px h-10 bg-white/30" />

            {/* Stat 2: Total Donations */}
            <div className="flex items-center gap-3">
              <Droplet className="w-8 h-8 sm:w-9 sm:h-9 text-white fill-white shrink-0" />
              <div className="leading-tight">
                <p className="text-[22px] sm:text-[26px] font-bold tabular-nums text-white tracking-tight">
                  {donationsDisplay}
                </p>
                <p className="text-[12px] sm:text-[13px] text-white/90 font-medium whitespace-nowrap">
                  Total Donations
                </p>
              </div>
            </div>

            <span aria-hidden="true" className="hidden sm:block w-px h-10 bg-white/30" />

            {/* Stat 3: Units Donated */}
            <div className="flex items-center gap-3">
              <HeartHandshake className="w-8 h-8 sm:w-9 sm:h-9 text-white shrink-0" />
              <div className="leading-tight">
                <p className="text-[22px] sm:text-[26px] font-bold tabular-nums text-white tracking-tight">
                  {unitsDisplay}
                </p>
                <p className="text-[12px] sm:text-[13px] text-white/90 font-medium whitespace-nowrap">
                  Units Donated
                </p>
              </div>
            </div>

            <span aria-hidden="true" className="hidden sm:block w-px h-10 bg-white/30" />

            {/* Stat 4: 24/7 Emergency Support */}
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 sm:w-9 sm:h-9 text-white shrink-0" />
              <div className="leading-tight">
                <p className="text-[22px] sm:text-[26px] font-bold tabular-nums text-white tracking-tight">
                  24/7
                </p>
                <p className="text-[12px] sm:text-[13px] text-white/90 font-medium whitespace-nowrap">
                  Emergency Support
                </p>
              </div>
            </div>
          </div>

          {/* Right White-Outlined CTA Button */}
          <button
            type="button"
            onClick={onBecomeDonor}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-2.5 sm:py-3 rounded-full border border-white/75 bg-white/10 hover:bg-white hover:text-[#8E0A26] text-white text-[14.5px] font-semibold backdrop-blur-sm transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Join Our Mission</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Preserved Full Journey & Objectives Modal */}
      <JourneyDetailModal
        open={isJourneyOpen}
        onClose={() => setIsJourneyOpen(false)}
        siteSettings={siteSettings}
        siteContent={siteContent}
        onNavigate={onNavigate}
        onBecomeDonor={onBecomeDonor}
      />
    </div>
  );
};
