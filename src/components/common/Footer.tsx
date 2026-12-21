import React from 'react';
import { Phone, MapPin, Mail } from 'lucide-react';
import { SiteSettings } from '../../types';
import type { FooterColumn } from '../../types/studio';
import { sanitizeSafeUrl } from '../../utils/studioSecurity';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { SondhaniLogo } from './SondhaniLogo';
import { Button } from '../ui';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onOpenEmergencyModal: () => void;
  onOpenVerifyCert?: () => void;
  onOpenQuickJump?: () => void;
  siteSettings?: SiteSettings;
  unitName?: string;
  customFooterColumns?: FooterColumn[];
}

export const Footer: React.FC<FooterProps> = ({
  setCurrentTab,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onOpenQuickJump,
  siteSettings = DEFAULT_SITE_SETTINGS,
  unitName,
  customFooterColumns,
}) => {
  const displayUnitName = unitName?.trim() || siteSettings.brandName;
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 pb-7 border-b border-[var(--border-subtle)]">
          {/* Brand & Mission */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <SondhaniLogo className="w-11 h-11" rounded="rounded-xl" />
              <div>
                <h3 className="font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif] font-bold text-sm sm:text-[15px] tracking-tight text-[var(--text-primary)] leading-snug">
                  {displayUnitName}
                </h3>
                <p className="text-xs text-[var(--accent-primary)] dark:text-[#F4A5B5] font-medium">
                  {siteSettings.brandSubtext}
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-[13px] leading-relaxed max-w-sm">
              Voluntary blood donor network of Shaheed Ziaur Rahman Medical College (SZMC), Bogura—serving emergency wards, patients, and campus drives with dignity and zero commercialization.
            </p>
            <p className="text-xs font-medium text-[var(--text-primary)]">
              {siteSettings.footerTagline}
            </p>
          </div>

          {/* SZMC Emergency Desk */}
          <div className="md:col-span-4 space-y-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              SZMC Emergency Desk
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                  {siteSettings.helplinePhone}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 opacity-75 shrink-0" />
                <span className="truncate">{siteSettings.helplineEmail}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 opacity-75 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{siteSettings.helplineAddress}</span>
              </div>
            </div>
            <div className="pt-1">
              <Button variant="crimson" size="sm" onClick={onOpenEmergencyModal}>
                Post Emergency Request
              </Button>
            </div>
          </div>

          {/* Institutional Links */}
          <div className="md:col-span-3 space-y-3.5">
            <h4 className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Information &amp; Trust
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('about')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  About Sondhani
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('leadership')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Leadership Committees
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('events_news')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Events &amp; News Archive
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('contact')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Contact &amp; Help
                </button>
              </li>
              {onOpenVerifyCert && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenVerifyCert}
                    className="font-medium text-[var(--accent-sage-ink)] hover:underline"
                  >
                    Verify Certificate
                  </button>
                </li>
              )}
              {customFooterColumns &&
                customFooterColumns.flatMap((col) => col.links).slice(0, 6).map((lnk) => (
                  <li key={lnk.id}>
                    {lnk.targetType === 'external_url' ? (
                      <a
                        href={sanitizeSafeUrl(lnk.targetValue)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                      >
                        {lnk.label}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentTab(
                            lnk.targetType === 'custom_page'
                              ? `page:${lnk.targetValue}`
                              : lnk.targetValue
                          )
                        }
                        className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                      >
                        {lnk.label}
                      </button>
                    )}
                  </li>
                ))}
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('privacy')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('terms')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              {onOpenQuickJump && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenQuickJump}
                    className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                  >
                    Quick Jump (Ctrl+K)
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('admin')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Admin Portal
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs">
          <p className="font-['Manrope','Noto_Sans_Bengali',system-ui,sans-serif]">
            © {new Date().getFullYear()} {displayUnitName}
          </p>
          <p className="text-[11px] opacity-80">
            Clinical eligibility is always confirmed by physical screening at SZMC Blood Bank.
          </p>
        </div>
      </div>
    </footer>
  );
};
