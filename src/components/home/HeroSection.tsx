import React from 'react';
import { Search, HeartHandshake, ShieldCheck, Sparkles, Droplet } from 'lucide-react';
import { Hero3DCanvas } from '../hero/Hero3DCanvas';
import { SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';

interface HeroSectionProps {
  onBecomeDonor: () => void;
  onFindBlood: () => void;
  siteSettings?: SiteSettings;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBecomeDonor,
  onFindBlood,
  siteSettings = DEFAULT_SITE_SETTINGS,
}) => {
  return (
    <section
      className="relative overflow-hidden pt-8 pb-12 sm:pt-12 sm:pb-20 border-b"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <Droplet className="w-3.5 h-3.5 text-red-500" />
              <span className="text-xs font-semibold opacity-85">
                {siteSettings.brandName} — {siteSettings.brandSubtext}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.08]">
              {siteSettings.heroHeadline} <br />
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: `linear-gradient(90deg, ${siteSettings.accentPrimary}, ${siteSettings.accentSecondary}, ${siteSettings.textPrimary})`,
                }}
              >
                {siteSettings.heroHighlight}
              </span>
            </h1>

            <p className="text-base sm:text-lg opacity-80 font-normal max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {siteSettings.heroSubheadline}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onBecomeDonor}
                className="group btn-tactile w-full sm:w-auto px-7 py-3.5 rounded-xl theme-accent-gradient text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-red-700/35 flex items-center justify-center gap-2 hover:-translate-y-0.5"
              >
                <HeartHandshake className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                <span>BECOME A DONOR</span>
              </button>

              <button
                onClick={onFindBlood}
                className="group btn-tactile w-full sm:w-auto px-7 py-3.5 rounded-xl font-bold text-sm sm:text-base border flex items-center justify-center gap-2 hover:bg-white/5 hover:-translate-y-0.5"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <Search className="w-5 h-5 text-red-400 transition-transform duration-200 group-hover:scale-110" />
                <span>FIND BLOOD</span>
              </button>
            </div>

            <div
              className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs opacity-75 border-t"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>100% Verified Records</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Official SZMC Certificates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-red-400" />
                <span>Zero Commercialization</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="w-full max-w-md relative">
              <div
                className="rounded-3xl border p-2 shadow-2xl"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <Hero3DCanvas />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
