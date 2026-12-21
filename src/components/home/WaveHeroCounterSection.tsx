import React from 'react';
import {
  ArrowRight,
  Droplet,
  Heart,
  MapPin,
  Search,
  Users,
  Zap,
} from 'lucide-react';
import type { BloodGroup, StatsSummary } from '../../types';
import waveHeroDonorPhoto from '../../assets/images/wave_hero_donor_photo.png';
import waveHeroRightDrop from '../../assets/images/wave_hero_right_drop.png';

export interface WaveHeroCounterSectionProps {
  statsSummary?: StatsSummary;
  isLoading?: boolean;
  showStats?: boolean;
  showBloodGroups?: boolean;
  switcherControl?: React.ReactNode;
  onFindBlood: () => void;
  onBecomeDonor: () => void;
  onSelectBloodGroup: (bg: BloodGroup) => void;
}

const BLOOD_GROUP_CONFIG: Array<{
  group: BloodGroup;
  dropTop: string;
  dropMain: string;
  labelColor: string;
  glowTint: string;
}> = [
  { group: 'O+', dropTop: '#F47B86', dropMain: '#D2081F', labelColor: '#8B0D22', glowTint: 'rgba(210,8,31,0.08)' },
  { group: 'O-', dropTop: '#FC8AA7', dropMain: '#F43367', labelColor: '#B41335', glowTint: 'rgba(244,51,103,0.08)' },
  { group: 'A+', dropTop: '#7DA7F9', dropMain: '#1C5AE7', labelColor: '#102A63', glowTint: 'rgba(28,90,231,0.08)' },
  { group: 'A-', dropTop: '#CA8FF3', dropMain: '#993FDB', labelColor: '#6B21A8', glowTint: 'rgba(153,63,219,0.08)' },
  { group: 'B+', dropTop: '#FDB97B', dropMain: '#FB7F1C', labelColor: '#9A3412', glowTint: 'rgba(251,127,28,0.08)' },
  { group: 'B-', dropTop: '#FC9283', dropMain: '#F8351D', labelColor: '#B91C1C', glowTint: 'rgba(248,53,29,0.08)' },
  { group: 'AB+', dropTop: '#84CF8F', dropMain: '#2C9640', labelColor: '#166534', glowTint: 'rgba(44,150,64,0.08)' },
  { group: 'AB-', dropTop: '#6AC8EC', dropMain: '#0C93C8', labelColor: '#0369A1', glowTint: 'rgba(12,147,200,0.09)' },
];

const GlossyBloodDrop: React.FC<{
  id: string;
  topColor: string;
  mainColor: string;
}> = ({ id, topColor, mainColor }) => (
  <svg
    viewBox="0 0 32 38"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="w-7 h-8 shrink-0"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`drop-grad-${id}`} x1="10" y1="4" x2="22" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={topColor} />
        <stop offset="100%" stopColor={mainColor} />
      </linearGradient>
    </defs>
    <path
      d="M16 2.5C16 2.5 5 15.6 5 23.6C5 30.1 9.9 35.2 16 35.2C22.1 35.2 27 30.1 27 23.6C27 15.6 16 2.5 16 2.5Z"
      fill={`url(#drop-grad-${id})`}
    />
    <ellipse cx="11.8" cy="22.8" rx="2.4" ry="4.4" transform="rotate(-18 11.8 22.8)" fill="#FFFFFF" fillOpacity="0.45" />
    <circle cx="13.5" cy="15.8" r="1.3" fill="#FFFFFF" fillOpacity="0.55" />
  </svg>
);

const BloodBagIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M10 3h4v2h-4V3Z" fill="currentColor" />
    <rect x="6" y="5" width="12" height="13" rx="3" stroke="currentColor" strokeWidth="2" />
    <path d="M9 12c0-1.9 3-4.2 3-4.2s3 2.3 3 4.2a3 3 0 0 1-6 0Z" fill="currentColor" />
    <path d="M9 18v2.5M15 18v2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const WaveHeroCounterSection: React.FC<WaveHeroCounterSectionProps> = ({
  statsSummary,
  isLoading = false,
  showStats = true,
  showBloodGroups = true,
  switcherControl,
  onFindBlood,
  onBecomeDonor,
  onSelectBloodGroup,
}) => {
  const formatCount = (val?: number) => {
    if (isLoading || val === undefined || val === null) return '—';
    return `${val.toLocaleString('en-US')}+`;
  };

  const getGroupDonorCount = (bg: BloodGroup): number | undefined => {
    if (!statsSummary && isLoading) return undefined;
    const entry = statsSummary?.bloodGroupDistribution?.find((item) => item.group === bg);
    return entry ? entry.availableCount : 0;
  };

  const verifiedDonors = statsSummary?.verifiedDonors;
  const totalDonations = statsSummary?.totalVerifiedDonations;
  const totalUnits = statsSummary?.totalUnitsDonated;

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #FDEBF0 0%, #FCE7EE 52%, #FFF1F5 100%)',
      }}
    >
      {/* Vibrant diagonal blush-rose wave ribbons so liquid glass visibly refracts color */}
      <svg
        viewBox="0 0 1672 560"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sdnWaveUpper" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FDD6E2" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#FCB9CC" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#FA92B1" stopOpacity="0.82" />
          </linearGradient>
          <linearGradient id="sdnWaveLower" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FBA7C0" stopOpacity="0.68" />
            <stop offset="50%" stopColor="#FCCAD8" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#F8789D" stopOpacity="0.74" />
          </linearGradient>
          <radialGradient id="sdnGlassOrbA" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF7A9C" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FF7A9C" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sdnGlassOrbB" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFA0B8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#FFA0B8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="280" cy="430" r="220" fill="url(#sdnGlassOrbA)" />
        <circle cx="1180" cy="470" r="240" fill="url(#sdnGlassOrbB)" />
        <path
          d="M0 260 C260 225, 560 175, 820 88 C1060 8, 1340 36, 1672 0 L1672 205 C1380 250, 1080 308, 720 335 C420 358, 180 370, 0 356 Z"
          fill="url(#sdnWaveUpper)"
        />
        <path
          d="M0 420 C260 348, 580 322, 920 344 C1220 362, 1480 330, 1672 245 L1672 395 C1420 442, 1140 462, 820 452 C500 442, 220 460, 0 490 Z"
          fill="url(#sdnWaveLower)"
        />
      </svg>

      {/* Far-right floating glossy blood drop from the screenshot */}
      <img
        src={waveHeroRightDrop}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none hidden md:block absolute right-1 lg:right-2 top-[34%] w-[44px] lg:w-[56px] h-auto z-10"
      />

      {/* Role-scoped layout switcher pill (Super Admin & General Secretary only) */}
      {switcherControl}

      <div className="relative z-10 max-w-[1260px] mx-auto px-4 sm:px-7 lg:px-9 pt-4 sm:pt-5 pb-4 sm:pb-5">
        {/* 1. Compact Split Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-2.5 sm:space-y-3 text-left">
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/75 backdrop-blur-md"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.68), rgba(253,225,233,0.62))',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9), 0 4px 12px -6px rgba(190,18,60,0.2)',
              }}
            >
              <MapPin className="w-3.5 h-3.5 text-[#D61F3C] shrink-0" strokeWidth={2.3} />
              <span className="font-inter text-[11.5px] sm:text-[12px] font-semibold tracking-tight text-[#B4233C]">
                SONDHANI · SZMC Unit, Bogura
              </span>
            </div>

            <h1 className="font-inter font-extrabold text-[clamp(2rem,3.55vw,3.15rem)] leading-[1.04] tracking-[-0.03em]">
              <span className="block text-[#182032]">A Drop of Blood.</span>
              <span className="block text-[#D81932]">A Lifetime of Hope.</span>
            </h1>

            <p className="font-inter text-[13.5px] sm:text-[15px] leading-[1.45] text-[#475569] max-w-[460px]">
              Connecting voluntary blood donors with people who need them. Together, we save lives.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={onFindBlood}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-white font-inter text-[13.5px] sm:text-[14px] font-semibold cursor-pointer transition-all hover:opacity-95 shadow-[0_10px_22px_-8px_rgba(207,16,48,0.58)]"
                style={{
                  background: 'linear-gradient(135deg, #CF1030 0%, #E31E3E 100%)',
                }}
              >
                <Search className="w-3.5 h-3.5 shrink-0" strokeWidth={2.4} />
                <span>Need Blood</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2.3} />
              </button>

              <button
                type="button"
                onClick={onBecomeDonor}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/85 text-[#C91834] font-inter text-[13.5px] sm:text-[14px] font-semibold cursor-pointer transition-all hover:bg-white/80 backdrop-blur-xl"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.78), rgba(255,244,247,0.6))',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,0.95), 0 8px 18px -10px rgba(136,19,55,0.22)',
                }}
              >
                <Heart className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} />
                <span>Donate Blood</span>
              </button>
            </div>
          </div>

          {/* Right Donor Photo Card (exact screenshot crop, compact height) */}
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[520px] rounded-[16px] overflow-hidden border border-white/80 shadow-[0_18px_36px_-18px_rgba(24,32,50,0.28)] bg-white/80 backdrop-blur-md">
              <img
                src={waveHeroDonorPhoto}
                alt="Voluntary blood donor smiling at Sondhani SZMC blood collection room"
                className="w-full h-[215px] sm:h-[245px] lg:h-[258px] object-cover object-center block"
              />
            </div>
          </div>
        </div>

        {/* 2. Vibrant Liquid-Glass 4-Column Horizontal Stats Strip */}
        {showStats && (
          <div
            className="relative mt-3.5 sm:mt-4 rounded-[18px] overflow-hidden border border-white/85 backdrop-blur-2xl"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.64) 0%, rgba(255,238,244,0.44) 50%, rgba(255,255,255,0.62) 100%)',
              boxShadow:
                'inset 0 1.5px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(244,114,152,0.18), 0 14px 34px -14px rgba(190,18,60,0.24), 0 4px 12px -4px rgba(255,255,255,0.45)',
              WebkitBackdropFilter: 'blur(22px) saturate(185%)',
              backdropFilter: 'blur(22px) saturate(185%)',
            }}
          >
            {/* Top specular liquid gloss highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[44%] opacity-75"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0) 100%)',
              }}
            />
            <div className="relative grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/70">
              <div className="flex items-center justify-center gap-3 px-4 py-2.5 sm:py-3">
                <Users className="w-6 h-6 text-[#E11D38] shrink-0 drop-shadow-[0_2px_6px_rgba(225,29,56,0.25)]" fill="#E11D38" strokeWidth={1.5} />
                <div className="min-w-0 leading-tight">
                  <p className="font-inter font-extrabold text-[19px] sm:text-[21px] tracking-tight text-[#DF1932] tabular-nums whitespace-nowrap">
                    {formatCount(verifiedDonors)}
                  </p>
                  <p className="font-inter text-[11px] sm:text-[12px] font-medium text-[#334155] whitespace-nowrap mt-0.5">
                    Verified Donors
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 px-4 py-2.5 sm:py-3">
                <Droplet className="w-6 h-6 text-[#E11D38] shrink-0 drop-shadow-[0_2px_6px_rgba(225,29,56,0.25)]" fill="#E11D38" strokeWidth={1.5} />
                <div className="min-w-0 leading-tight">
                  <p className="font-inter font-extrabold text-[19px] sm:text-[21px] tracking-tight text-[#DF1932] tabular-nums whitespace-nowrap">
                    {formatCount(totalDonations)}
                  </p>
                  <p className="font-inter text-[11px] sm:text-[12px] font-medium text-[#334155] whitespace-nowrap mt-0.5">
                    Total Donations
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 px-4 py-2.5 sm:py-3">
                <BloodBagIcon className="w-6 h-6 text-[#E11D38] shrink-0 drop-shadow-[0_2px_6px_rgba(225,29,56,0.25)]" />
                <div className="min-w-0 leading-tight">
                  <p className="font-inter font-extrabold text-[19px] sm:text-[21px] tracking-tight text-[#DF1932] tabular-nums whitespace-nowrap">
                    {formatCount(totalUnits)}
                  </p>
                  <p className="font-inter text-[11px] sm:text-[12px] font-medium text-[#334155] whitespace-nowrap mt-0.5">
                    Units Donated
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 px-4 py-2.5 sm:py-3">
                <Zap className="w-6 h-6 text-[#E11D38] shrink-0 drop-shadow-[0_2px_6px_rgba(225,29,56,0.25)]" fill="#E11D38" strokeWidth={1.5} />
                <div className="min-w-0 leading-tight">
                  <p className="font-inter font-extrabold text-[19px] sm:text-[21px] tracking-tight text-[#DF1932] tabular-nums whitespace-nowrap">
                    24/7
                  </p>
                  <p className="font-inter text-[11px] sm:text-[12px] font-medium text-[#334155] whitespace-nowrap mt-0.5">
                    Emergency Support
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. Vibrant Liquid-Glass Blood Group Availability Section */}
        {showBloodGroups && (
          <div
            className="relative mt-3.5 sm:mt-4 rounded-[20px] overflow-hidden border border-white/85"
            style={{
              background:
                'linear-gradient(135deg, rgba(255,255,255,0.56) 0%, rgba(255,235,242,0.4) 55%, rgba(255,255,255,0.54) 100%)',
              boxShadow:
                'inset 0 1.5px 0 rgba(255,255,255,0.95), inset 0 -1px 0 rgba(244,114,152,0.16), 0 16px 36px -16px rgba(190,18,60,0.22)',
              WebkitBackdropFilter: 'blur(24px) saturate(185%)',
              backdropFilter: 'blur(24px) saturate(185%)',
            }}
          >
            <div className="flex flex-col xl:flex-row items-stretch">
              {/* Left Intro Column */}
              <div className="xl:w-[218px] shrink-0 px-5 py-3.5 sm:py-4 flex flex-col justify-center gap-2 border-b xl:border-b-0 xl:border-r border-white/65">
                <div className="flex items-start gap-2">
                  <Droplet
                    className="w-4 h-4 text-[#E11D38] shrink-0 mt-0.5"
                    fill="#E11D38"
                    strokeWidth={1.5}
                  />
                  <div>
                    <h2 className="font-inter font-extrabold text-[17px] leading-[1.15] tracking-[-0.02em] text-[#111827]">
                      Blood Group
                      <br />
                      Availability
                    </h2>
                    <p className="font-inter text-[11.5px] leading-[1.35] text-[#475569] mt-1">
                      Find available donors
                      <br />
                      for your blood group.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onFindBlood}
                  className="self-start ml-6 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-white/90 text-[#C91834] font-inter text-[11.5px] font-semibold hover:bg-white/85 transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.82), rgba(255,235,242,0.58))',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.95), 0 4px 12px -4px rgba(190,18,60,0.2)',
                  }}
                >
                  <span>Find Donors</span>
                  <ArrowRight className="w-3 h-3 shrink-0" strokeWidth={2.2} />
                </button>
              </div>

              {/* Right 8-Card Vibrant Liquid-Glass Blood Group Grid */}
              <div className="flex-1 p-2.5 sm:p-3 flex items-center">
                <div className="w-full grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2 sm:gap-2.5">
                  {BLOOD_GROUP_CONFIG.map((item) => {
                    const count = getGroupDonorCount(item.group);
                    return (
                      <button
                        key={item.group}
                        type="button"
                        onClick={() => onSelectBloodGroup(item.group)}
                        className="group relative rounded-[16px] overflow-hidden border border-white/90 px-2 py-2.5 sm:py-3 flex flex-col items-center justify-center gap-1 text-center transition-all duration-200 hover:-translate-y-0.5 hover:border-white cursor-pointer"
                        style={{
                          background: `linear-gradient(155deg, rgba(255,255,255,0.78) 0%, ${item.glowTint.replace('0.08', '0.22').replace('0.09', '0.24')} 55%, rgba(255,255,255,0.58) 100%)`,
                          boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.96), inset 0 -1px 0 ${item.glowTint.replace('0.08', '0.32').replace('0.09', '0.35')}, 0 10px 22px -12px ${item.glowTint.replace('0.08', '0.52').replace('0.09', '0.55')}, 0 2px 6px -2px rgba(255,255,255,0.6)`,
                          WebkitBackdropFilter: 'blur(18px) saturate(190%)',
                          backdropFilter: 'blur(18px) saturate(190%)',
                        }}
                      >
                        {/* Liquid glass specular arc sheen */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-[48%] opacity-80"
                          style={{
                            background:
                              'linear-gradient(180deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.08) 100%)',
                          }}
                        />
                        <span className="relative z-10 transition-transform duration-200 group-hover:scale-105">
                          <GlossyBloodDrop
                            id={item.group.replace('+', 'pos').replace('-', 'neg')}
                            topColor={item.dropTop}
                            mainColor={item.dropMain}
                          />
                        </span>
                        <span
                          className="relative z-10 font-inter font-extrabold text-[17px] leading-none tracking-[-0.02em] mt-0.5"
                          style={{ color: item.labelColor }}
                        >
                          {item.group}
                        </span>
                        <span className="relative z-10 font-inter text-[10.5px] font-semibold text-[#334155] tabular-nums whitespace-nowrap">
                          {isLoading || count === undefined
                            ? '—'
                            : `${count.toLocaleString('en-US')} ${count === 1 ? 'Donor' : 'Donors'}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
