import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  X,
} from 'lucide-react';
import { HomepageCopyContent, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { DONATION_CAMPAIGNS, DonationCampaignItem } from '../../data/homepageProgramsData';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface DonationCampaignsSectionProps {
  campaigns?: DonationCampaignItem[];
  homepageContent?: HomepageCopyContent;
  siteSettings?: SiteSettings;
  onNavigateContact: () => void;
  onNotify?: (msg: string) => void;
}

const CampaignImageFrame: React.FC<{ src: string; alt: string }> = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-br from-[#F3ECE4] to-[#E8DDD0] dark:from-[#1A2331] dark:to-[#111722]">
        <HeartHandshake className="w-8 h-8 text-[#C81E2B] dark:text-[#F4A5B5] mb-2" />
        <span className="font-editorial text-base font-semibold text-[#1F2726] dark:text-[#F4F6FA]">
          Sondhani SZMC Relief
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
  );
};

export const DonationCampaignsSection: React.FC<DonationCampaignsSectionProps> = ({
  campaigns = DONATION_CAMPAIGNS,
  homepageContent,
  siteSettings = DEFAULT_SITE_SETTINGS,
  onNavigateContact,
  onNotify,
}) => {
  const [selectedCampaign, setSelectedCampaign] = useState<DonationCampaignItem | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [showAllCampaigns, setShowAllCampaigns] = useState(false);

  useModalScrollLock(Boolean(selectedCampaign));

  useEffect(() => {
    if (!selectedCampaign) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCampaign(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCampaign]);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(siteSettings.helplinePhone);
      setCopiedPhone(true);
      onNotify?.('Unit office helpline copied to clipboard.');
      window.setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      onNotify?.(`Unit Helpline: ${siteSettings.helplinePhone}`);
    }
  };

  const displayCampaigns =
    campaigns.length === 3 &&
    campaigns.every((c) => DONATION_CAMPAIGNS.slice(0, 3).some((d) => d.id === c.id))
      ? [...campaigns, ...DONATION_CAMPAIGNS.slice(3)]
      : campaigns;

  const visibleCampaigns = showAllCampaigns ? displayCampaigns : displayCampaigns.slice(0, 4);

  return (
    <section
      aria-labelledby="donation-campaigns-heading"
      className="py-9 sm:py-12 bg-[#F6F2EB]/85 dark:bg-[#0D131C] border-t border-[var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#086A3B] dark:text-emerald-300">
            {homepageContent?.campaignsEyebrow || 'Humanitarian Support & Relief Drives'}
          </p>
          <h2
            id="donation-campaigns-heading"
            className="font-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] [text-wrap:balance]"
          >
            {homepageContent?.campaignsHeading || 'Support Our Humanitarian Campaigns'}
          </h2>
          <div aria-hidden="true" className="flex items-center justify-center gap-1.5 pt-0.5">
            <span className="h-[3px] w-11 rounded-full bg-[#DC2323]" />
            <span className="h-[3px] w-3.5 rounded-full bg-[#086A3B]" />
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
            {homepageContent?.campaignsSubtitle ||
              'While all blood donation services are 100% voluntary and free, you can stand beside underprivileged patients and winter relief efforts through our campus unit office.'}
          </p>
        </div>

        {/* Single Row by Default (4 Cards on Desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {visibleCampaigns.map((campaign, idx) => {
            const isCrimson = campaign.accentTone === 'crimson';
            return (
              <motion.article
                key={campaign.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: (idx % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col rounded-xl overflow-hidden bg-[#FFFFFF] dark:bg-[#131922] border border-[#E7E1D8] dark:border-white/10 shadow-[0_6px_22px_-12px_rgba(24,20,18,0.12)] hover:shadow-[0_16px_34px_-12px_rgba(24,20,18,0.20)] dark:shadow-none dark:hover:border-white/20 transition-all duration-200 hover:-translate-y-1"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEAE2] dark:bg-[#18212E]">
                  <CampaignImageFrame src={campaign.imageUrl} alt={campaign.title} />
                </div>

                <div
                  aria-hidden="true"
                  className={`h-[2.5px] w-full ${
                    isCrimson
                      ? 'bg-gradient-to-r from-[#8E1628] via-[#DC2323] to-[#8E1628]'
                      : 'bg-gradient-to-r from-[#064E2E] via-[#0B7A47] to-[#064E2E]'
                  }`}
                />

                <div className="flex-1 flex flex-col p-3.5 sm:p-4 text-center space-y-2">
                  <p
                    className={`text-[11px] font-medium truncate ${
                      isCrimson
                        ? 'text-[#C81E2B] dark:text-[#F4A5B5]'
                        : 'text-[#086A3B] dark:text-emerald-300'
                    }`}
                  >
                    {campaign.subtitle}
                  </p>
                  <h3 className="font-editorial text-[15px] sm:text-base font-semibold tracking-tight text-[#1A2024] dark:text-[#F5F7FA] leading-snug line-clamp-2">
                    {campaign.title}
                  </h3>
                  <p className="text-xs text-[#576160] dark:text-[#9CA7B7] leading-relaxed line-clamp-2 flex-1">
                    {campaign.impactNote}
                  </p>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCampaign(campaign)}
                      className={`btn-tactile w-full min-h-[36px] px-3.5 py-2 rounded-lg text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                        isCrimson
                          ? 'bg-[#DC2323] hover:bg-[#B81C1C] shadow-[0_6px_16px_-6px_rgba(220,35,35,0.45)] focus-visible:ring-[#DC2323]'
                          : 'bg-[#086A3B] hover:bg-[#06522E] shadow-[0_6px_16px_-6px_rgba(8,106,59,0.42)] focus-visible:ring-[#086A3B]'
                      }`}
                    >
                      <span>View Details / Donate</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {displayCampaigns.length > 4 && (
          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={() => setShowAllCampaigns((prev) => !prev)}
              className="btn-tactile min-h-[42px] px-5 py-2 rounded-xl bg-[#086A3B] hover:bg-[#06522E] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(8,106,59,0.42)] inline-flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <span>
                {showAllCampaigns
                  ? 'Show Less Campaigns'
                  : `See More Campaigns (+${displayCampaigns.length - 4})`}
              </span>
              {showAllCampaigns ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Campaign Details & Unit Office Contact Modal */}
      {selectedCampaign && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/55 backdrop-blur-sm animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="campaign-modal-title"
          onClick={() => setSelectedCampaign(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFFFF] dark:bg-[#121822] border border-[#E5DFD6] dark:border-white/15 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedCampaign(null)}
              aria-label="Close campaign details"
              className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#1A2230]/90 border border-[#E5DFD6] dark:border-white/15 text-[#1F2928] dark:text-[#F4F6FA] hover:bg-[#F4EFE8] dark:hover:bg-[#253042] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="aspect-[16/9] w-full overflow-hidden bg-[#EFEAE2] dark:bg-[#18212E]">
              <CampaignImageFrame src={selectedCampaign.imageUrl} alt={selectedCampaign.title} />
            </div>

            <div className="p-6 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#086A3B] dark:text-emerald-300">
                  {selectedCampaign.subtitle} · Sondhani SZMC Unit
                </p>
                <h3
                  id="campaign-modal-title"
                  className="font-editorial text-2xl font-semibold text-[#182024] dark:text-[#F6F8FB]"
                >
                  {selectedCampaign.title}
                </h3>
              </div>

              <p className="text-sm text-[#394342] dark:text-[#CDD5E0] leading-relaxed">
                {selectedCampaign.description}
              </p>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1E2726] dark:text-[#E7ECF3]">
                  How Your Support Helps
                </p>
                <ul className="space-y-1.5">
                  {selectedCampaign.whatSupportCovers.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs sm:text-sm text-[#4D5856] dark:text-[#B4BFCE]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#086A3B] dark:text-emerald-300 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-[#646D6B] dark:text-[#96A2B4] pt-1">
                  In-kind contributions accepted: {selectedCampaign.inKindAccepted}
                </p>
              </div>

              {/* Unit Office Contact Coordinates */}
              <div className="rounded-xl border border-[#E7E1D8] dark:border-white/10 bg-[#FAF7F2] dark:bg-[#161E2B] p-4 sm:p-5 space-y-3.5">
                <p className="text-xs font-semibold text-[#1A2024] dark:text-[#F4F6FA]">
                  Coordinate Contributions with Sondhani SZMC Unit Office
                </p>

                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Phone className="w-4 h-4 text-[#C81E2B] dark:text-[#F4A5B5] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#66706E] dark:text-[#96A2B4]">
                          24/7 Unit Helpline
                        </p>
                        <p className="font-mono font-semibold text-[#1A2024] dark:text-[#F4F6FA] tabular-nums">
                          {siteSettings.helplinePhone}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#DCD5CA] dark:border-white/15 bg-white dark:bg-[#1C2636] text-xs font-semibold text-[#232D2C] dark:text-[#E6ECF5] hover:bg-[#F3EFE8] dark:hover:bg-[#253247] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                    >
                      {copiedPhone ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#086A3B] dark:text-emerald-300" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-start gap-2.5 pt-2 border-t border-[#EAE3D9] dark:border-white/10">
                    <Mail className="w-4 h-4 text-[#66706E] dark:text-[#96A2B4] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#66706E] dark:text-[#96A2B4]">
                        Official Unit Desk Email
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-[#1A2024] dark:text-[#F4F6FA] break-all">
                        {siteSettings.helplineEmail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 pt-2 border-t border-[#EAE3D9] dark:border-white/10">
                    <MapPin className="w-4 h-4 text-[#66706E] dark:text-[#96A2B4] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] text-[#66706E] dark:text-[#96A2B4]">
                        Campus Office Address
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-[#1A2024] dark:text-[#F4F6FA] leading-relaxed">
                        {siteSettings.helplineAddress}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Voluntary Blood Charter Note */}
              <div className="flex items-start gap-2.5 text-xs text-[#55605E] dark:text-[#9CA7B8]">
                <ShieldCheck className="w-4 h-4 text-[#086A3B] dark:text-emerald-300 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Voluntary Charter Notice:</strong> Blood donation and donor referrals through Sondhani SZMC are strictly free and non-commercial. Contributions above support humanitarian relief, free medicines, and preventive vaccination campaigns only.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-[#ECE6DD] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedCampaign(null)}
                  className="min-h-[40px] px-4 py-2 rounded-xl border border-[#DFD8CE] dark:border-white/15 text-xs sm:text-sm font-semibold text-[#232D2C] dark:text-[#E6ECF5] hover:bg-[#F5F1EA] dark:hover:bg-white/5 transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCampaign(null);
                    onNavigateContact();
                  }}
                  className="min-h-[40px] px-5 py-2 rounded-xl bg-[#DC2323] hover:bg-[#B81C1C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
                >
                  <span>Open Contact &amp; Help Desk</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
