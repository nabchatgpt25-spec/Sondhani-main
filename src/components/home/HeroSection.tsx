import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Columns2,
  Droplet,
  Globe,
  Heart,
  HeartHandshake,
  LayoutTemplate,
  Search,
  Shield,
  Zap,
} from 'lucide-react';
import {
  BrandNameLanguage,
  HeroViewVariant,
  HomepageCopyContent,
  SiteSettings,
  StatsSummary,
} from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { getActiveUnitName } from '../../data/defaultSiteContent';
import { SondhaniLogo } from '../common/SondhaniLogo';
import heroDonationPhoto from '../../assets/images/hero_szmc_donation_editorial_1797318849117.jpg';

interface HeroSectionProps {
  onBecomeDonor: () => void;
  onFindBlood: () => void;
  siteSettings?: SiteSettings;
  homepageContent?: HomepageCopyContent;
  statsSummary?: StatsSummary;
  canSwitchView?: boolean;
  isSwitchingView?: boolean;
  onSwitchView?: (variant: HeroViewVariant) => void;
  onSwitchLanguage?: (language: BrandNameLanguage) => void;
}

/** Highlights the concluding key phrase in crimson without raw HTML injection. */
function renderAccentSubheadline(text: string): React.ReactNode {
  const match = text.match(/^(.*?)(\b(?:we\s+save\s+lives\.?|save\s+lives\.?|3\s+lives\.?|every\s+life\.?))$/i);
  if (!match) {
    return text;
  }
  return (
    <>
      {match[1]}
      <span className="font-bold text-[#D90D23] dark:text-[#FB7185] underline decoration-[#FB7185]/70 decoration-2 underline-offset-4">
        {match[2]}
      </span>
    </>
  );
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBecomeDonor,
  onFindBlood,
  siteSettings = DEFAULT_SITE_SETTINGS,
  homepageContent,
  statsSummary,
  canSwitchView = false,
  isSwitchingView = false,
  onSwitchView,
  onSwitchLanguage,
}) => {
  const availableDonors = statsSummary?.availableDonors;
  const totalDonors = statsSummary?.totalDonors;
  const openRequests = statsSummary?.openRequests;
  const activeVariant: HeroViewVariant =
    homepageContent?.heroViewVariant === 'editorial_split' ||
    homepageContent?.heroViewVariant === 'alternate_wave'
      ? homepageContent.heroViewVariant
      : 'centered';
  const activeLanguage: BrandNameLanguage =
    homepageContent?.unitNameLanguage === 'en' ? 'en' : 'bn';
  const activeUnitName = getActiveUnitName(homepageContent);
  const prefersReducedMotion = useReducedMotion();

  const sectionHoverMotion = prefersReducedMotion
    ? {}
    : {
        initial: {
          opacity: 1,
        },
        transition: {
          duration: 0.36,
          ease: [0.16, 1, 0.3, 1] as const,
        },
      };

  const switcherControl =
    canSwitchView && onSwitchView ? (
      <div
        role="group"
        aria-label="Switch homepage hero view"
        className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 inline-flex items-center gap-1 p-1 rounded-full border border-[#E7CFD3] dark:border-white/15 bg-white/90 dark:bg-[#14171D]/90 backdrop-blur-md shadow-[0_6px_18px_-6px_rgba(11,21,38,0.18)]"
      >
        <button
          type="button"
          disabled={isSwitchingView}
          onClick={() => {
            if (activeVariant !== 'centered') onSwitchView('centered');
          }}
          aria-pressed={activeVariant === 'centered'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 ${
            activeVariant === 'centered'
              ? 'bg-[#D31D22] text-white shadow-sm'
              : 'text-[#4B5563] dark:text-[#CBD5E1] hover:bg-[#FFF1F2] dark:hover:bg-white/10'
          }`}
        >
          <LayoutTemplate className="w-3 h-3 shrink-0" />
          <span>Present</span>
        </button>
        <button
          type="button"
          disabled={isSwitchingView}
          onClick={() => {
            if (activeVariant !== 'editorial_split') onSwitchView('editorial_split');
          }}
          aria-pressed={activeVariant === 'editorial_split'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 ${
            activeVariant === 'editorial_split'
              ? 'bg-[#761D32] text-white shadow-sm'
              : 'text-[#4B5563] dark:text-[#CBD5E1] hover:bg-[#FFF1F2] dark:hover:bg-white/10'
          }`}
        >
          <Columns2 className="w-3 h-3 shrink-0" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          disabled={isSwitchingView}
          onClick={() => {
            if (activeVariant !== 'alternate_wave') onSwitchView('alternate_wave');
          }}
          aria-pressed={activeVariant === 'alternate_wave'}
          title="Alternate Hero + Counter design slot (design coming next)"
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 ${
            activeVariant === 'alternate_wave'
              ? 'bg-[#BE123C] text-white shadow-sm'
              : 'text-[#4B5563] dark:text-[#CBD5E1] hover:bg-[#FFF1F2] dark:hover:bg-white/10'
          }`}
        >
          <span>Alternate</span>
        </button>
        {onSwitchLanguage && (
          <>
            <span aria-hidden="true" className="w-px h-4 bg-[#E7CFD3] dark:bg-white/20 mx-0.5" />
            <button
              type="button"
              disabled={isSwitchingView}
              onClick={() => {
                if (activeLanguage !== 'bn') onSwitchLanguage('bn');
              }}
              aria-pressed={activeLanguage === 'bn'}
              className={`px-2 py-1 rounded-full font-['Noto_Sans_Bengali',system-ui,sans-serif] text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                activeLanguage === 'bn'
                  ? 'bg-[#BE123C] text-white shadow-sm'
                  : 'text-[#4B5563] dark:text-[#CBD5E1] hover:bg-[#FFF1F2] dark:hover:bg-white/10'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              disabled={isSwitchingView}
              onClick={() => {
                if (activeLanguage !== 'en') onSwitchLanguage('en');
              }}
              aria-pressed={activeLanguage === 'en'}
              className={`px-2 py-1 rounded-full font-inter text-[11px] font-semibold transition-all cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                activeLanguage === 'en'
                  ? 'bg-[#0F172A] dark:bg-white text-white dark:text-[#0F172A] shadow-sm'
                  : 'text-[#4B5563] dark:text-[#CBD5E1] hover:bg-[#FFF1F2] dark:hover:bg-white/10'
              }`}
            >
              EN
            </button>
          </>
        )}
      </div>
    ) : null;

  if (activeVariant === 'editorial_split') {
    return (
      <motion.section
        {...sectionHoverMotion}
        className="relative z-10 overflow-hidden bg-[var(--bg-canvas)] pt-5 pb-9 sm:pt-6 sm:pb-10 lg:pt-7 lg:pb-12"
      >
        {switcherControl}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:h-16 bg-[linear-gradient(90deg,#f9d4d9_0%,#fde3e8_15%,#fdcbd7_30%,#fdf2f3_50%,#fef4f5_70%,#fde8eb_85%,#fcd9dd_100%)] [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.6)_55%,black_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.6)_55%,black_100%)] dark:bg-[linear-gradient(to_bottom,transparent_0%,#19070F_100%)] dark:[mask-image:none] dark:[-webkit-mask-image:none] z-[5]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 w-[520px] h-[520px] rounded-full opacity-35 dark:opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(118, 29, 50, 0.16) 0%, rgba(185, 47, 69, 0.05) 45%, transparent 72%)',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left: Expressive Editorial Typography & Dual Actions */}
            <motion.div
              key="editorial-left"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-4 text-center lg:text-left"
            >
              <p className="inline-flex items-center justify-center lg:justify-start gap-2.5 text-xs font-medium tracking-wide text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                <SondhaniLogo className="w-7 h-7 shrink-0" rounded="rounded-full" />
                <span className="font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif]">
                  {activeUnitName}
                </span>
              </p>

              <h1 className="font-editorial font-bold text-[clamp(2.35rem,4.4vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-[var(--text-primary)] [text-wrap:balance]">
                {siteSettings.heroHeadline}
                <br />
                <span className="text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                  {siteSettings.heroHighlight}
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl mx-auto lg:mx-0 leading-[1.6] font-normal">
                {siteSettings.heroSubheadline}
              </p>

              {/* Exactly Two Prominent Primary Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={onFindBlood}
                  className="btn-tactile min-h-[46px] px-6 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2.5 shadow-[0_12px_28px_-10px_rgba(118,29,50,0.48)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4 shrink-0" />
                  <span>Need Blood</span>
                </button>

                <button
                  type="button"
                  onClick={onBecomeDonor}
                  className="btn-tactile min-h-[46px] px-6 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)]/50 text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5] shrink-0" />
                  <span>Donate Blood</span>
                </button>
              </div>

              {/* Subtle Institutional Trust Statement */}
              <p className="pt-3 border-t border-[var(--border-subtle)] text-xs sm:text-[13px] text-[var(--text-muted)] max-w-lg mx-auto lg:mx-0">
                {homepageContent?.heroTrustNote ||
                  'A voluntary initiative of Shaheed Ziaur Rahman Medical College, Bogura.'}
              </p>
            </motion.div>

            {/* Right: Editorial Photography + Subtle Floating Liquid-Glass Availability Card */}
            <motion.div
              key="editorial-right"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[linear-gradient(135deg,var(--bg-inset),var(--bg-surface))] shadow-[var(--shadow-md)] aspect-[4/3]">
                <img
                  src={homepageContent?.heroImageUrl || heroDonationPhoto}
                  alt="Voluntary blood donor resting comfortably during donation at a medical college blood clinic"
                  fetchPriority="high"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />

                {/* Measured bottom contrast scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                />

                {/* Optional Small Floating Liquid-Glass Live Availability Card */}
                <button
                  type="button"
                  onClick={onFindBlood}
                  className="group absolute bottom-3.5 left-3.5 right-3.5 sm:left-5 sm:right-auto sm:bottom-5 sm:min-w-[270px] text-left rounded-xl px-4 py-3 bg-white/75 dark:bg-[#0B0E11]/75 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/15 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.14)] transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0">
                        <Droplet className="w-4 h-4 fill-white" />
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-[var(--text-muted)] dark:text-[#D4D8D5]">
                          Live Donor Availability
                        </p>
                        <p className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] tabular-nums leading-tight">
                          {typeof availableDonors === 'number'
                            ? `${availableDonors.toLocaleString()} Ready Donors`
                            : 'Syncing Registry'}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] tabular-nums shrink-0 group-hover:underline">
                      {typeof openRequests === 'number' && typeof totalDonors === 'number'
                        ? `${openRequests} active · ${totalDonors} total`
                        : 'Directory →'}
                    </span>
                  </div>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      {...sectionHoverMotion}
      className="relative z-10 overflow-hidden bg-[linear-gradient(125deg,#FFF0F2_0%,#FFFFFF_46%,#FFF7F9_100%)] dark:bg-none dark:bg-[#0B0609] pt-6 pb-11 sm:pt-7 sm:pb-13 lg:pt-8 lg:pb-14 lg:min-h-[430px] lg:max-h-[500px] flex flex-col justify-center"
    >
      {switcherControl}

      {/* Exact ambient blush wash matching screenshot: warm top-left, crisp white top-right, velvety rose bottom-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark:opacity-40"
        style={{
          background:
            'radial-gradient(52% 48% at 4% 4%, rgba(255, 232, 230, 0.85) 0%, transparent 68%), radial-gradient(58% 58% at 96% 96%, rgba(249, 200, 214, 0.42) 0%, rgba(252, 224, 232, 0.18) 52%, transparent 80%)',
        }}
      />

      {/* Exact pixel-traced smooth S-curve wave from screenshot: left crest ~37%, right valley ~47%, subtle right lift ~43.5%, solid to bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-full dark:opacity-[0.2]"
      >
        <defs>
          {/* Left-to-right blush gradient: softer warm blush on left, slightly deeper velvety rose on right */}
          <linearGradient id="sdnExactWaveFill" x1="0%" y1="38%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE2E6" stopOpacity="0.92" />
            <stop offset="32%" stopColor="#FDECEF" stopOpacity="0.82" />
            <stop offset="68%" stopColor="#FCE9EF" stopOpacity="0.86" />
            <stop offset="100%" stopColor="#F9CEDB" stopOpacity="0.94" />
          </linearGradient>
          {/* Vertical fade inside the wave to create the screenshot's luminous pearl bottom-left glow */}
          <radialGradient id="sdnExactWaveLight" cx="14%" cy="92%" r="48%">
            <stop offset="0%" stopColor="#FFF7F6" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FFF7F6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M0,151 C145,124 290,129 495,149 C795,179 1145,176 1440,156 L1440,360 L0,360 Z"
          fill="url(#sdnExactWaveFill)"
        />
        <path
          d="M0,151 C145,124 290,129 495,149 C795,179 1145,176 1440,156 L1440,360 L0,360 Z"
          fill="url(#sdnExactWaveLight)"
        />
      </svg>

      <div className="relative z-10 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          key="centered-spotlight"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center"
        >
          {/* Radiant High-Contrast Top Live Status Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#F47284] dark:border-[#9F1239] bg-white/95 dark:bg-[#231018]/92 px-3.5 py-1 shadow-[0_8px_22px_-8px_rgba(225,29,72,0.42),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md">
            <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#FB7185]/70 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#E11D48]" />
            </span>
            <span className="font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif] text-[12px] sm:text-[13px] font-bold tracking-[0.005em] text-[#BE123C] dark:text-[#FDA4AF] leading-snug">
              {activeUnitName}
            </span>
            <Globe
              className="w-[13.5px] h-[13.5px] text-[#E11D48] dark:text-[#FDA4AF] shrink-0"
              strokeWidth={2}
            />
          </div>

          {/* Monumental High-Contrast Display Headline (Sized for Single-Glance View) */}
          <h1 className="mt-3 sm:mt-4 font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif]! font-extrabold! text-[clamp(2.1rem,4.7vw,3.75rem)] leading-[1.05]! tracking-[-0.03em]! text-[#040A18] dark:text-[#FFFFFF] [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(4,10,24,0.06)]">
            <span className="block">{siteSettings.heroHeadline}</span>
            <span className="block bg-gradient-to-r from-[#F40F22] via-[#DC143C] to-[#9F1239] dark:from-[#FB7185] dark:via-[#F43F5E] dark:to-[#FDA4AF] bg-clip-text text-transparent drop-shadow-[0_6px_22px_rgba(225,29,72,0.22)]">
              {siteSettings.heroHighlight}
            </span>
          </h1>

          {/* High-Contrast Supporting Subtitle with Crimson Emphasis */}
          <p className="mt-2.5 sm:mt-3 font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif] text-[14.5px] sm:text-[16.5px] leading-[1.48] tracking-[-0.004em] font-medium text-[#1E293B] dark:text-[#F1F5F9] max-w-[620px] mx-auto">
            {renderAccentSubheadline(siteSettings.heroSubheadline)}
          </p>

          {/* Electric Tactile Dual Action Buttons */}
          <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onFindBlood}
              className="btn-tactile group min-h-[46px] sm:min-h-[48px] px-7 sm:px-8 py-2.5 rounded-[14px] bg-gradient-to-r from-[#F21326] via-[#E11D2E] to-[#BE123C] hover:brightness-105 text-white font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif] text-[14.5px] font-bold tracking-[0.005em] inline-flex items-center justify-center gap-2.5 shadow-[0_14px_30px_-8px_rgba(225,29,46,0.62),0_5px_12px_-4px_rgba(225,29,46,0.34),inset_0_1.5px_0_rgba(255,255,255,0.34)] hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Heart className="w-[17px] h-[17px] shrink-0" strokeWidth={2.2} />
              <span>Need Blood</span>
              <ArrowRight
                className="w-[15px] h-[15px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2.3}
              />
            </button>

            <button
              type="button"
              onClick={onBecomeDonor}
              className="btn-tactile group min-h-[46px] sm:min-h-[48px] px-7 sm:px-8 py-2.5 rounded-[14px] bg-white hover:bg-[#FFE8EE] dark:bg-[#1E0F16] dark:hover:bg-[#311622] text-[#BE123C] dark:text-[#FDA4AF] border-2 border-[#E11D38] dark:border-[#FB7185] font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif] text-[14.5px] font-bold tracking-[0.005em] inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_-8px_rgba(225,29,56,0.36),0_3px_8px_-2px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HeartHandshake className="w-[17px] h-[17px] shrink-0" strokeWidth={2.1} />
              <span>Donate Blood</span>
              <ArrowRight
                className="w-[15px] h-[15px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={2.3}
              />
            </button>
          </div>

          {/* 4-Item Borderless Inline Trust & Live Availability Strip */}
          <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-2 font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif] text-[12.5px] sm:text-[13px] font-medium text-[#525866] dark:text-[#CBD5E1]">
            <span className="inline-flex items-center gap-1.5">
              <Shield className="w-[15px] h-[15px] text-[#16A34A] dark:text-[#4ADE80] shrink-0" strokeWidth={1.9} />
              <span>100% Secure</span>
            </span>

            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-[15px] h-[15px] text-[#2563EB] dark:text-[#60A5FA] shrink-0" strokeWidth={1.9} />
              <span>24/7 Available</span>
            </span>

            <button
              type="button"
              onClick={onFindBlood}
              className="inline-flex items-center gap-1.5 hover:text-[#BE123C] dark:hover:text-[#FDA4AF] transition-colors cursor-pointer tabular-nums"
            >
              <Globe className="w-[15px] h-[15px] text-[#7C3AED] dark:text-[#A78BFA] shrink-0" strokeWidth={1.9} />
              <span>
                {typeof availableDonors === 'number'
                  ? `${availableDonors.toLocaleString()} Ready Donors`
                  : 'Syncing Registry'}
              </span>
            </button>

            <button
              type="button"
              onClick={onFindBlood}
              className="inline-flex items-center gap-1.5 hover:text-[#BE123C] dark:hover:text-[#FDA4AF] transition-colors cursor-pointer tabular-nums"
            >
              <Zap className="w-[15px] h-[15px] text-[#D97706] dark:text-[#FBBF24] shrink-0" strokeWidth={1.9} />
              <span>
                {typeof openRequests === 'number' && typeof totalDonors === 'number'
                  ? `${openRequests} active · ${totalDonors} total`
                  : 'Live Matching'}
              </span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Smooth feather transition melting the hero wave directly into the exact top row of the counting section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-20 bg-[linear-gradient(90deg,#f9d4d9_0%,#fde3e8_15%,#fdcbd7_30%,#fdf2f3_50%,#fef4f5_70%,#fde8eb_85%,#fcd9dd_100%)] [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.6)_55%,black_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.6)_55%,black_100%)] dark:bg-[linear-gradient(to_bottom,transparent_0%,#19070F_100%)] dark:[mask-image:none] dark:[-webkit-mask-image:none] z-[5]"
      />
    </motion.section>
  );
};
