import React, { useEffect, useId, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, Check, Users, X } from 'lucide-react';
import { FOUNDERS_RECORDS, type FounderRecord } from '../../data/foundersData';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';
import szmcBuildingClean from '../../assets/images/footer_szmc_building_clean.png';

interface OurFoundersViewProps {
  onNavigate: (tab: string) => void;
}

/** Gold Laurel Wreath surrounding "Since 1992" crest inside the top-right crimson corner */
const Since1992Crest: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `founders-gold-${uid}`;

  return (
    <div className="relative flex flex-col items-center justify-center w-[124px] sm:w-[152px] lg:w-[178px] pt-1 pb-2.5 px-2 select-none">
      <svg
        aria-hidden="true"
        viewBox="0 0 210 116"
        className="absolute inset-0 w-full h-full pointer-events-none"
        fill="none"
      >
        <defs>
          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBE7A8" />
            <stop offset="48%" stopColor="#E1B561" />
            <stop offset="100%" stopColor="#C28D38" />
          </linearGradient>
        </defs>
        {/* Left Laurel Stem */}
        <path
          d="M52 16C34 32 28 56 38 78C46 95 62 104 82 106"
          stroke={`url(#${goldGradId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Left Laurel Leaves */}
        {[
          'M46 21C35 16 28 19 29 24C34 26 42 26 46 21Z',
          'M37 31C26 28 20 33 22 38C28 38 35 37 37 31Z',
          'M32 45C20 43 16 49 19 54C25 53 31 50 32 45Z',
          'M31 60C20 60 17 67 21 71C27 69 32 65 31 60Z',
          'M35 74C25 77 24 84 29 87C35 84 38 79 35 74Z',
          'M44 87C36 93 38 100 44 101C48 97 50 91 44 87Z',
          'M58 97C53 105 56 111 63 110C65 104 65 98 58 97Z',
        ].map((d, i) => (
          <path key={`l-${i}`} d={d} fill={`url(#${goldGradId})`} />
        ))}
        {/* Right Laurel Stem (mirrored) */}
        <g transform="translate(210, 0) scale(-1, 1)">
          <path
            d="M52 16C34 32 28 56 38 78C46 95 62 104 82 106"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {[
            'M46 21C35 16 28 19 29 24C34 26 42 26 46 21Z',
            'M37 31C26 28 20 33 22 38C28 38 35 37 37 31Z',
            'M32 45C20 43 16 49 19 54C25 53 31 50 32 45Z',
            'M31 60C20 60 17 67 21 71C27 69 32 65 31 60Z',
            'M35 74C25 77 24 84 29 87C35 84 38 79 35 74Z',
            'M44 87C36 93 38 100 44 101C48 97 50 91 44 87Z',
            'M58 97C53 105 56 111 63 110C65 104 65 98 58 97Z',
          ].map((d, i) => (
            <path key={`r-${i}`} d={d} fill={`url(#${goldGradId})`} />
          ))}
        </g>
        {/* Inner thin decorative lines flanking Since */}
        <line x1="65" y1="22" x2="80" y2="22" stroke="#F6DC97" strokeWidth="1" opacity="0.8" />
        <line x1="130" y1="22" x2="145" y2="22" stroke="#F6DC97" strokeWidth="1" opacity="0.8" />
        {/* Three tiny gold stars at bottom */}
        <g fill={`url(#${goldGradId})`}>
          <path d="M90 92L91.8 95.6L95.8 96.2L92.9 99L93.6 103L90 101.1L86.4 103L87.1 99L84.2 96.2L88.2 95.6Z" />
          <path d="M105 90L107.2 94.4L112 95.1L108.5 98.5L109.3 103.3L105 101L100.7 103.3L101.5 98.5L98 95.1L102.8 94.4Z" />
          <path d="M120 92L121.8 95.6L125.8 96.2L122.9 99L123.6 103L120 101.1L116.4 103L117.1 99L114.2 96.2L118.2 95.6Z" />
        </g>
      </svg>

      <div className="relative z-10 text-center leading-none pt-0.5">
        <p className="font-jakarta text-[9.5px] sm:text-[11px] font-semibold text-[#FCEBC0] tracking-[0.06em]">
          Since
        </p>
        <p className="mt-0.5 font-editorial text-[22px] sm:text-[28px] lg:text-[34px] font-bold tracking-[-0.01em] text-white drop-shadow-[0_2px_8px_rgba(40,4,14,0.45)] tabular-nums">
          1992
        </p>
      </div>
    </div>
  );
};

/** Subtle modal showing full tribute biography when clicking any founder card */
const FounderDetailModal: React.FC<{
  founder: FounderRecord | null;
  onClose: () => void;
}> = ({ founder, onClose }) => {
  useModalScrollLock(Boolean(founder));

  useEffect(() => {
    if (!founder) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [founder, onClose]);

  if (!founder) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="founder-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[24px] overflow-hidden bg-white dark:bg-[#1B1218] border border-[#F0CCD8] dark:border-white/15 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close founder profile"
          className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#2A1B24]/90 border border-[#EBCFD9] dark:border-white/15 text-[#7A0E26] dark:text-[#F8BAC8] flex items-center justify-center hover:bg-[#FCE8EE] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-12">
          <div className="sm:col-span-5 bg-[linear-gradient(180deg,#FFF5F8_0%,#F8C2D2_100%)] dark:bg-[linear-gradient(180deg,#3A1625_0%,#5B1931_100%)] flex items-end justify-center pt-6 px-4">
            <img
              src={founder.photoUrl}
              alt={founder.name}
              className="w-full max-w-[230px] aspect-[4/4.8] object-cover object-top rounded-t-[110px] border-2 border-[#EBA2B8] shadow-[0_12px_28px_-10px_rgba(122,15,40,0.35)]"
            />
          </div>
          <div className="sm:col-span-7 p-6 space-y-4">
            <div className="space-y-1 pr-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCE6ED] dark:bg-[#6E1A32]/40 px-3 py-1 text-[11px] font-bold text-[#8E122B] dark:text-[#F8BAC8]">
                <Calendar className="w-3 h-3" />
                <span>{founder.eraLabel}</span>
              </span>
              <h3
                id="founder-modal-title"
                className="font-editorial text-2xl font-bold text-[#1A161D] dark:text-white pt-1"
              >
                {founder.name}
              </h3>
              <p className="text-sm font-semibold text-[#A01734] dark:text-[#F48BA3]">
                {founder.roleTitle}
              </p>
            </div>

            <blockquote className="rounded-xl p-3.5 border-l-[3px] border-[#9E1432] bg-[#FFF4F7] dark:bg-[#26161F] text-sm font-editorial italic text-[#2D2228] dark:text-[#ECE2E7] leading-relaxed">
              &ldquo;{founder.quote}&rdquo;
            </blockquote>

            <p className="text-sm text-[#433E45] dark:text-[#D5C9D0] leading-relaxed">
              {founder.bio}
            </p>

            <div className="pt-2 border-t border-[#F0DFE5] dark:border-white/10 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-[#8E122B] dark:text-[#F48BA3]">
                Founding Legacy
              </p>
              <ul className="space-y-1.5">
                {founder.contributions.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#3D353C] dark:text-[#D5C9D0]"
                  >
                    <Check className="w-3.5 h-3.5 text-[#A01734] dark:text-[#F4728A] shrink-0 mt-0.5" />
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

export const OurFoundersView: React.FC<OurFoundersViewProps> = ({ onNavigate }) => {
  const [selectedFounder, setSelectedFounder] = useState<FounderRecord | null>(null);
  const uid = useId().replace(/:/g, '');

  return (
    <div className="min-h-[calc(100vh-76px)] lg:h-[calc(100vh-76px)] lg:overflow-hidden flex flex-col justify-center bg-[linear-gradient(180deg,#FFF8FA_0%,#FCEBF1_55%,#F8D4E0_100%)] dark:bg-[linear-gradient(180deg,#120C11_0%,#1A1017_60%,#26111B_100%)] py-2 sm:py-2.5 lg:py-3 px-3 sm:px-5 lg:px-7">
      {/* Subtle Top Bar outside the exact tribute frame */}
      <div className="w-full max-w-[1360px] mx-auto mb-1.5 sm:mb-2 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-[#23151E]/90 border border-[#ECC6D3] dark:border-white/15 px-3 py-1 text-[11px] font-semibold text-[#7A1028] dark:text-[#F8BAC8] hover:bg-white shadow-sm backdrop-blur-sm transition-colors"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Main Tribute Frame — Replicating the reference image pixel-to-pixel (fits single viewport) */}
      <section
        aria-labelledby="our-founders-heading"
        className="relative w-full max-w-[1360px] mx-auto lg:flex-1 lg:min-h-0 flex flex-col justify-between rounded-[22px] sm:rounded-[28px] overflow-hidden border border-[#F0CCD8] dark:border-[#7A2A43]/50 bg-[radial-gradient(ellipse_at_50%_18%,#FFFFFF_0%,#FFF7F9_42%,#FDE8F0_76%,#FAD2E0_100%)] dark:bg-[radial-gradient(ellipse_at_50%_18%,#24161F_0%,#1C1119_50%,#2A121E_85%,#351222_100%)] shadow-[0_24px_60px_-24px_rgba(128,16,42,0.34)]"
      >
        {/* Soft Rose Foliage Silhouette Wash (Top-Right Sky) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 320"
          className="pointer-events-none select-none hidden sm:block absolute top-0 right-[120px] lg:right-[180px] w-[420px] lg:w-[560px] h-auto z-0 opacity-45 dark:opacity-20"
          fill="none"
        >
          <defs>
            <linearGradient id={`foliage-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E98CA6" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#BE385C" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <g fill={`url(#foliage-${uid})`}>
            {/* Organic canopy puffs mimicking distant trees */}
            <circle cx="380" cy="40" r="68" opacity="0.24" />
            <circle cx="450" cy="70" r="56" opacity="0.32" />
            <circle cx="525" cy="95" r="72" opacity="0.28" />
            <circle cx="315" cy="18" r="46" opacity="0.2" />
            <path d="M260 0C290 52 330 78 370 112C350 96 312 108 300 72C280 86 266 42 260 0Z" opacity="0.38" />
            <path d="M350 0C362 66 402 96 446 140C430 108 468 92 480 120C495 82 518 68 534 102C540 50 568 38 600 0H350Z" opacity="0.35" />
          </g>
        </svg>

        {/* Left & Right Soft Translucent Pink Ribbon Waves */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full z-0"
        >
          {/* Upper-left sweeping ribbon */}
          <path
            d="M0 190C80 220 135 280 195 250C250 222 245 140 175 110C110 82 40 110 0 90V190Z"
            fill="#F6B5C9"
            fillOpacity="0.35"
            className="dark:fill-[#6E1A32]/25"
          />
          <path
            d="M0 245C70 230 155 180 220 265C260 318 160 365 0 385V245Z"
            fill="#F49AB6"
            fillOpacity="0.32"
            className="dark:fill-[#8A2240]/22"
          />
          {/* Right gentle translucent arcs */}
          <path
            d="M1190 220C1280 240 1365 200 1440 155V350C1345 310 1255 290 1190 220Z"
            fill="#F8C8D7"
            fillOpacity="0.4"
            className="dark:fill-[#6E1A32]/25"
          />
          {/* Bottom-right sweeping pink silk ribbons */}
          <path
            d="M930 855C1100 780 1265 695 1440 535V790C1300 845 1120 875 930 855Z"
            fill="#F79CB8"
            fillOpacity="0.52"
            className="dark:fill-[#7A1C37]/42"
          />
          <path
            d="M1060 885C1215 805 1335 725 1440 620V885H1060Z"
            fill="#E76A90"
            fillOpacity="0.48"
            className="dark:fill-[#5E1328]/45"
          />
          <path
            d="M1110 745C1255 680 1355 605 1440 500"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="5"
            fill="none"
          />
        </svg>

        {/* Bottom-Left SZMC Campus Building Silhouette (matching reference angle & pink tint) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-[30px] sm:bottom-[36px] left-0 w-[56%] sm:w-[38%] lg:w-[29%] max-w-[390px] z-[1]"
        >
          <img
            src={szmcBuildingClean}
            alt=""
            className="w-full h-auto object-contain object-bottom -scale-x-100 opacity-70 mix-blend-multiply dark:opacity-20 dark:mix-blend-screen [mask-image:linear-gradient(to_right,black_58%,transparent_100%)]"
          />
        </div>

        {/* TOP-RIGHT DEEP CRIMSON CORNER CREST ("Since 1992") */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 z-20 rounded-bl-[44px] sm:rounded-bl-[62px] lg:rounded-bl-[74px] bg-[radial-gradient(ellipse_at_75%_25%,#B61D42_0%,#8A0D2A_52%,#540417_100%)] shadow-[-8px_12px_28px_-10px_rgba(92,6,26,0.48)] border-b border-l border-[#F5B0C4]/50 pl-2 sm:pl-4 pt-0.5 sm:pt-1 pb-0.5 sm:pb-1 pr-1 sm:pr-2"
        >
          <Since1992Crest />
        </div>

        {/* MAIN FOREGROUND CONTENT */}
        <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-between px-4 sm:px-7 lg:px-10 pt-2.5 sm:pt-3.5 pb-3 sm:pb-3.5">
          {/* Top-Left Brand Lockup: Sondhani | Together for Life */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pr-[130px] sm:pr-[180px] shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 sm:gap-2.5 text-left focus-visible:outline-none"
            >
              {/* Crimson Blood Drop with White Heart + ECG Pulse */}
              <svg
                viewBox="0 0 46 56"
                className="w-8 h-10 sm:w-9 sm:h-11 shrink-0 drop-shadow-[0_6px_14px_rgba(168,14,42,0.34)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={`drop-logo-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
                    <stop offset="0%" stopColor="#EC2442" />
                    <stop offset="55%" stopColor="#B80D2B" />
                    <stop offset="100%" stopColor="#72061A" />
                  </linearGradient>
                </defs>
                <path
                  d="M23 2C18.5 14 4 24.5 4 36.5C4 46.8 12.5 54 23 54C33.5 54 42 46.8 42 36.5C42 24.5 27.5 14 23 2Z"
                  fill={`url(#drop-logo-${uid})`}
                />
                <path
                  d="M23 44.5C23 44.5 13 38.2 13 31.2C13 28.2 15.4 25.8 18.4 25.8C20.2 25.8 22 26.8 23 28.4C24 26.8 25.8 25.8 27.6 25.8C30.6 25.8 33 28.2 33 31.2C33 38.2 23 44.5 23 44.5Z"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  fill="none"
                />
                <path
                  d="M15.5 33.8H19L20.8 29.8L23.2 37.8L25.4 31.2L27 33.8H30.5"
                  stroke="#FFFFFF"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </svg>
              <div className="leading-none">
                <p className="font-jakarta text-[20px] sm:text-[24px] lg:text-[26px] font-extrabold tracking-[-0.03em] text-[#B80D2B] dark:text-[#FF8AA3]">
                  Sondhani
                </p>
                <p className="mt-0.5 text-[9px] sm:text-[10.5px] font-semibold text-[#1E1A1E] dark:text-[#E6D7DE]">
                  Blood Donation Network
                </p>
              </div>
            </button>

            <span
              aria-hidden="true"
              className="hidden sm:block h-8 w-[1.5px] bg-[#A5344E]/45 dark:bg-white/25"
            />

            <div className="hidden sm:flex flex-col -rotate-[2deg] select-none">
              <p className="font-script text-[22px] lg:text-[26px] font-bold leading-none text-[#9B0E2C] dark:text-[#F8BAC8]">
                Together for Life
              </p>
              <svg
                viewBox="0 0 180 12"
                fill="none"
                className="w-[130px] lg:w-[155px] h-2.5 -mt-0.5 text-[#D14866] dark:text-[#F4728A]"
              >
                <path
                  d="M2 10C48 2 118 2 178 7"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          {/* Center Title Stack: Our Founders Pill + Italic Subtitle */}
          <div className="mt-3 sm:mt-0 lg:-mt-4 text-center shrink-0">
            <div className="flex items-center justify-center gap-3 sm:gap-5">
              <div
                aria-hidden="true"
                className="hidden sm:block flex-1 max-w-[180px] h-[1.5px] bg-gradient-to-r from-transparent to-[#9E1432]"
              />
              <div className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-[linear-gradient(180deg,#8E0D2A_0%,#5F0519_58%,#8E0D2A_100%)] border border-[#E79AB2]/55 px-5 sm:px-7 py-1.5 sm:py-2 shadow-[0_12px_24px_-10px_rgba(95,6,26,0.58),inset_0_2px_4px_rgba(255,220,232,0.28)]">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-white shrink-0 fill-white" />
                <h1
                  id="our-founders-heading"
                  className="font-editorial text-[22px] sm:text-[29px] lg:text-[33px] font-bold leading-none tracking-[-0.015em] text-white"
                >
                  Our Founders
                </h1>
              </div>
              <div
                aria-hidden="true"
                className="hidden sm:block flex-1 max-w-[180px] h-[1.5px] bg-gradient-to-l from-transparent to-[#9E1432]"
              />
            </div>

            <div className="mt-1.5 sm:mt-2 flex items-center justify-center gap-3 sm:gap-4 max-w-2xl mx-auto">
              <div
                aria-hidden="true"
                className="flex-1 h-[1.5px] bg-gradient-to-r from-transparent to-[#9E1432]/85"
              />
              <p className="font-editorial italic text-[13px] sm:text-[16px] lg:text-[18px] font-medium tracking-[0.06em] sm:tracking-[0.1em] text-[#171217] dark:text-[#F6EBF0]">
                The Visionaries Behind Sondhani
              </p>
              <div
                aria-hidden="true"
                className="flex-1 h-[1.5px] bg-gradient-to-l from-transparent to-[#9E1432]/85"
              />
            </div>
          </div>

          {/* 5-FOUNDER ARCHED PORTRAIT ROW (Center Elevated, fluidly scales to viewport height) */}
          <div className="mt-4 sm:mt-3 lg:mt-2 grid grid-cols-2 sm:grid-cols-3 lg:flex lg:items-end lg:justify-center gap-3 sm:gap-4 lg:gap-4 max-w-[1180px] w-full mx-auto shrink-0">
            {FOUNDERS_RECORDS.map((founder, idx) => {
              const isCenter = idx === 2 || founder.featured;
              return (
                <motion.button
                  key={founder.id}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setSelectedFounder(founder)}
                  className={`group relative flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E1432] rounded-t-[130px] rounded-b-[28px] transition-transform duration-200 hover:-translate-y-1 ${
                    isCenter
                      ? 'col-span-2 sm:col-span-1 lg:w-[clamp(182px,27vh,234px)] lg:shrink-0 z-10'
                      : 'lg:w-[clamp(160px,24vh,206px)] lg:shrink-0'
                  }`}
                >
                  {/* Warm golden aura under center founder nameplate pill */}
                  {isCenter && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-[82%] h-8 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,198,92,0.72)_0%,rgba(255,152,102,0.34)_48%,transparent_76%)] blur-md z-0"
                    />
                  )}

                  {/* Arched Blush-Pink Portrait Frame */}
                  <div
                    className={`relative w-full overflow-hidden rounded-t-[120px] border-2 bg-[linear-gradient(180deg,#FFF8FA_0%,#FCD0DC_58%,#F39BB6_100%)] dark:bg-[linear-gradient(180deg,#3D1928_0%,#631B34_100%)] shadow-[0_12px_24px_-14px_rgba(128,16,42,0.32)] ${
                      isCenter
                        ? 'aspect-[1/1.2] lg:aspect-auto lg:h-[clamp(202px,33vh,282px)] border-[#F8A9C2] ring-2 ring-[#FFE1B3]/55'
                        : 'aspect-[1/1.18] lg:aspect-auto lg:h-[clamp(182px,29.5vh,252px)] border-[#F5AFC4]/90'
                    }`}
                  >
                    <img
                      src={founder.photoUrl}
                      alt={`${founder.name} — ${founder.roleTitle}`}
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                    />
                  </div>

                  {/* Overlapping Glossy Crimson Pill Nameplate */}
                  <div
                    className={`relative z-10 -mt-4 w-[105%] max-w-[244px] rounded-full bg-[linear-gradient(180deg,#940E2C_0%,#5B0518_58%,#830B26_100%)] border-2 px-2.5 text-center shadow-[0_8px_18px_-8px_rgba(88,6,26,0.62)] transition-colors group-hover:from-[#A81234] group-hover:to-[#6E071F] ${
                      isCenter
                        ? 'border-[#FCE1B6] py-1.5 sm:py-2 shadow-[0_10px_22px_-8px_rgba(110,10,28,0.68),0_0_16px_-4px_rgba(255,196,92,0.55)]'
                        : 'border-[#F8C6D6] py-1 sm:py-1.5'
                    }`}
                  >
                    <span className="block font-jakarta text-[11px] sm:text-[12px] lg:text-[12.5px] font-bold tracking-[-0.01em] text-white whitespace-nowrap truncate">
                      {founder.name}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Bottom Story Box with Overlapping Crimson Header Pill */}
          <div className="relative z-10 mt-4 sm:mt-3 lg:mt-2 max-w-[780px] w-full mx-auto shrink-0">
            {/* Overlapping Header Pill */}
            <div className="relative z-20 flex justify-center -mb-3.5 sm:-mb-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(180deg,#8F0D2A_0%,#5C0519_58%,#8A0D2A_100%)] border border-[#EFAAC0]/55 px-4 sm:px-6 py-1 shadow-[0_8px_16px_-8px_rgba(92,6,26,0.55)]">
                <span aria-hidden="true" className="text-white/75 text-xs">
                  —
                </span>
                <p className="font-editorial italic text-[12.5px] sm:text-[15.5px] lg:text-[17px] font-semibold text-white tracking-[0.01em] whitespace-nowrap">
                  A Beginning of a Lasting Impact
                </p>
                <span aria-hidden="true" className="text-white/75 text-xs">
                  —
                </span>
              </div>
            </div>

            {/* Rounded Blush Story Card */}
            <div className="rounded-[18px] border border-[#ECC1D0] dark:border-[#9A3A57]/50 bg-[linear-gradient(180deg,rgba(255,252,253,0.92)_0%,rgba(253,233,240,0.92)_100%)] dark:bg-[linear-gradient(180deg,rgba(36,20,29,0.92)_0%,rgba(50,18,32,0.92)_100%)] px-5 sm:px-8 pt-5 sm:pt-6 pb-3 sm:pb-3.5 text-center shadow-[0_12px_26px_-16px_rgba(128,16,42,0.28)] backdrop-blur-sm">
              <p className="font-jakarta italic text-[12.5px] sm:text-[14.5px] lg:text-[15.5px] leading-[1.48] font-medium text-[#1A131A] dark:text-[#F4E6EC]">
                In 1992, a group of compassionate and visionary pioneers laid the foundation of
                Sondhani &mdash; a movement that continues to save lives, spread humanity, and
                inspire generations.
              </p>
            </div>
          </div>

          {/* Bottom-Right Handwritten Script: Thank You Founders ♡ */}
          <div
            aria-hidden="true"
            className="hidden md:flex flex-col items-center absolute right-5 lg:right-9 bottom-3 lg:bottom-4 z-10 -rotate-[6deg] select-none pointer-events-none"
          >
            <p className="font-script text-[26px] lg:text-[34px] font-bold leading-[0.88] text-[#960D2A] dark:text-[#F8BAC8]">
              Thank You
            </p>
            <p className="font-script text-[26px] lg:text-[34px] font-bold leading-[0.92] text-[#960D2A] dark:text-[#F8BAC8] inline-flex items-center gap-1">
              <span>Founders</span>
              <span className="text-[19px] lg:text-[24px] font-sans text-[#B81434] dark:text-[#F4728A]">
                ♡
              </span>
            </p>
            <svg
              viewBox="0 0 180 12"
              fill="none"
              className="w-[115px] lg:w-[148px] h-2.5 -mt-0.5 text-[#C22B4C] dark:text-[#F4728A]"
            >
              <path
                d="M4 10C52 3 122 2 176 7"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* BOTTOM DEEP CRIMSON WAVE BAR WITH CENTERED WHITE HEARTBEAT ICON */}
        <div className="relative shrink-0 h-[36px] sm:h-[44px] w-full overflow-hidden">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            <defs>
              <linearGradient id={`bot-wave-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#65051B" />
                <stop offset="50%" stopColor="#940E2C" />
                <stop offset="100%" stopColor="#5D0418" />
              </linearGradient>
            </defs>
            {/* Soft back pink wave */}
            <path
              d="M0 16C220 68 460 12 720 6C980 12 1220 68 1440 16V80H0V16Z"
              fill="#C8284D"
              fillOpacity="0.45"
            />
            {/* Primary deep burgundy-crimson wave */}
            <path
              d="M0 24C210 74 470 2 720 4C970 2 1230 74 1440 24V80H0V24Z"
              fill={`url(#bot-wave-${uid})`}
            />
          </svg>

          {/* Centered White Heart Outline with ECG Heartbeat Flanking Lines */}
          <div className="relative z-10 h-full flex items-center justify-center pt-1">
            <div className="flex items-center gap-0 w-[220px] sm:w-[290px]">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent to-white/75" />
              <svg
                viewBox="0 0 160 44"
                className="w-28 sm:w-34 h-7 sm:h-8 shrink-0 text-white"
                fill="none"
                aria-hidden="true"
              >
                {/* Left pulse */}
                <path
                  d="M0 24H30L36 14L43 34L48 18L53 24H60"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Heart outline */}
                <path
                  d="M80 39C80 39 60 27 60 15.5C60 10.2 64.2 6 69.5 6C73 6 76.2 7.8 80 12C83.8 7.8 87 6 90.5 6C95.8 6 100 10.2 100 15.5C100 27 80 39 80 39Z"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* Pulse inside heart */}
                <path
                  d="M64 23H71L74.5 16L79 30L83 19L86 23H96"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Right pulse */}
                <path
                  d="M100 24H107L112 18L117 34L124 14L130 24H160"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex-1 h-px bg-gradient-to-l from-transparent to-white/75" />
            </div>
          </div>
        </div>
      </section>

      <FounderDetailModal founder={selectedFounder} onClose={() => setSelectedFounder(null)} />
    </div>
  );
};
