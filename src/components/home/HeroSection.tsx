import React from 'react';
import { motion } from 'motion/react';
import { Droplet, HeartHandshake, Search } from 'lucide-react';
import { HomepageCopyContent, SiteSettings, StatsSummary } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { SondhaniLogo } from '../common/SondhaniLogo';
import heroDonationPhoto from '../../assets/images/hero_szmc_donation_editorial_1797318849117.jpg';

interface HeroSectionProps {
  onBecomeDonor: () => void;
  onFindBlood: () => void;
  siteSettings?: SiteSettings;
  homepageContent?: HomepageCopyContent;
  statsSummary?: StatsSummary;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBecomeDonor,
  onFindBlood,
  siteSettings = DEFAULT_SITE_SETTINGS,
  homepageContent,
  statsSummary,
}) => {
  const availableDonors = statsSummary?.availableDonors;
  const totalDonors = statsSummary?.totalDonors;
  const openRequests = statsSummary?.openRequests;

  return (
    <section className="relative overflow-hidden bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] pt-5 pb-7 sm:pt-7 sm:pb-9 lg:pt-8 lg:pb-10">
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
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-4 text-center lg:text-left"
          >
            <p className="inline-flex items-center justify-center lg:justify-start gap-2.5 text-xs font-medium tracking-wide text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              <SondhaniLogo className="w-7 h-7" rounded="rounded-full" />
              <span>
                {siteSettings.brandName} · {siteSettings.brandSubtext}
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
                className="btn-tactile min-h-[46px] px-6 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2.5 shadow-[0_12px_28px_-10px_rgba(118,29,50,0.48)] whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4 shrink-0" />
                <span>Need Blood</span>
              </button>

              <button
                type="button"
                onClick={onBecomeDonor}
                className="btn-tactile min-h-[46px] px-6 py-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-inset)] text-[var(--text-primary)] border border-[var(--border-strong)] hover:border-[var(--accent-primary)]/50 text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0"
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
                className="group absolute bottom-3.5 left-3.5 right-3.5 sm:left-5 sm:right-auto sm:bottom-5 sm:min-w-[270px] text-left rounded-xl px-4 py-3 bg-white/75 dark:bg-[#0B0E11]/75 backdrop-blur-xl backdrop-saturate-150 border border-white/60 dark:border-white/15 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.14)] transition-transform duration-200 hover:-translate-y-0.5"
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
    </section>
  );
};
