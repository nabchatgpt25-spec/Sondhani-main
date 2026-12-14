import React from 'react';
import { Droplet, Phone, MapPin, Mail, ShieldCheck, Heart } from 'lucide-react';
import { SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { Button } from '../ui';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onOpenEmergencyModal: () => void;
  onOpenVerifyCert?: () => void;
  onOpenQuickJump?: () => void;
  siteSettings?: SiteSettings;
}

export const Footer: React.FC<FooterProps> = ({
  setCurrentTab,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onOpenQuickJump,
  siteSettings = DEFAULT_SITE_SETTINGS,
}) => {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] text-sm mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[var(--radius-card)] theme-accent-gradient flex items-center justify-center text-white shadow-[var(--shadow-xs)] shrink-0">
                <Droplet className="w-5 h-5 fill-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg tracking-tight text-[var(--text-primary)]">
                  {siteSettings.brandName}
                </h3>
                <p className="text-xs text-[var(--accent-primary)] dark:text-[#F4A5B5] font-medium">
                  {siteSettings.brandSubtext}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed">
              Sondhani Blood Donation Club of Shaheed Ziaur Rahman Medical College (SZMC), Bogura.
              Dedicated to saving human lives through voluntary blood donation and medical humanitarianism.
            </p>
            <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              {siteSettings.footerTagline}
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Emergency Desk (SZMC)
            </h4>
            <div className="p-3.5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-2.5">
              <div className="flex items-center gap-2 text-xs">
                <Phone className="w-4 h-4 text-[var(--accent-secondary)] shrink-0" />
                <span className="font-mono font-bold text-[var(--text-primary)] tabular-nums">
                  {siteSettings.helplinePhone}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Mail className="w-4 h-4 opacity-75 shrink-0" />
                <span className="truncate">{siteSettings.helplineEmail}</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <MapPin className="w-4 h-4 opacity-75 shrink-0 mt-0.5" />
                <span>{siteSettings.helplineAddress}</span>
              </div>
            </div>
            <Button variant="crimson" size="sm" fullWidth onClick={onOpenEmergencyModal}>
              Post Emergency Blood Request
            </Button>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('home')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Home &amp; Live Statistics
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('find_blood')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Find Compatible Donors
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('blood_requests')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Active Blood Requests Board
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('camps')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Donation Camps Schedule
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('leaderboard')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  SZMC Donor Leaderboard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('community')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Donor Stories &amp; Community Feed
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('about')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  About Sondhani SZMC
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('contact')}
                  className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                >
                  Contact &amp; 24/7 Help Desk
                </button>
              </li>
              {onOpenVerifyCert && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenVerifyCert}
                    className="text-[var(--accent-sage-ink)] font-semibold hover:underline"
                  >
                    Verify Certificate Authenticity
                  </button>
                </li>
              )}
              {onOpenQuickJump && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenQuickJump}
                    className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] transition-colors"
                  >
                    Quick Jump Palette (Ctrl+K)
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentTab('admin')}
                  className="text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold hover:underline"
                >
                  Admin &amp; Governance Portal
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--text-primary)]">
              Exclusive Medical Institution
            </h4>
            <p className="text-xs leading-relaxed">
              This platform is exclusively engineered for the Sondhani Blood Donation Club of Shaheed Ziaur Rahman Medical College (SZMC), Bogura.
            </p>
            <div className="p-3.5 rounded-[var(--radius-card)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs text-[var(--status-warning-text)] font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Medical Screening Notice</span>
              </div>
              <p className="text-[11px] leading-normal">
                Estimated eligibility dates are informational calculations. Actual eligibility is determined by physical medical screening and standard transfusion medicine protocols.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1">
            <p>
              © {new Date().getFullYear()} {siteSettings.brandName} — Shaheed Ziaur Rahman Medical College, Bogura.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentTab('privacy')}
                className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] underline-offset-4 hover:underline transition-colors"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setCurrentTab('terms')}
                className="hover:text-[var(--accent-primary)] dark:hover:text-[#F4A5B5] underline-offset-4 hover:underline transition-colors"
              >
                Terms &amp; Conditions
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-[var(--accent-secondary)] fill-[var(--accent-secondary)]" />
            <span>for SZMC Voluntary Donors</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
