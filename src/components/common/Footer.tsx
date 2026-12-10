import React from 'react';
import { Droplet, Phone, MapPin, Mail, ShieldCheck, Heart } from 'lucide-react';
import { SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';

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
    <footer
      className="border-t text-sm mt-20"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
        color: 'var(--text-muted)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl theme-accent-gradient flex items-center justify-center text-white shadow-md">
                <Droplet className="w-6 h-6 fill-white" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-lg tracking-wider" style={{ color: 'var(--text-primary)' }}>
                  {siteSettings.brandName}
                </h3>
                <p className="text-xs text-red-400 font-medium">{siteSettings.brandSubtext}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed">
              Sondhani Blood Donation Club of Shaheed Ziaur Rahman Medical College (SZMC), Bogura.
              Dedicated to saving human lives through voluntary blood donation and medical humanitarianism.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-400 font-semibold">
              <span>{siteSettings.footerTagline}</span>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Emergency Desk (SZMC)
            </h4>
            <div
              className="p-3 rounded-xl border space-y-2"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2 text-xs">
                <Phone className="w-4 h-4 text-red-400 shrink-0" />
                <span className="font-mono font-bold" style={{ color: 'var(--text-primary)' }}>
                  {siteSettings.helplinePhone}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Mail className="w-4 h-4 opacity-70 shrink-0" />
                <span>{siteSettings.helplineEmail}</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <MapPin className="w-4 h-4 opacity-70 shrink-0 mt-0.5" />
                <span>{siteSettings.helplineAddress}</span>
              </div>
            </div>
            <button
              onClick={onOpenEmergencyModal}
              className="w-full py-2 rounded-xl theme-accent-bg text-white text-xs font-bold transition-opacity hover:opacity-90"
            >
              Post Emergency Blood Request
            </button>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Quick Navigation
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => setCurrentTab('home')} className="hover:text-red-400 transition-colors">
                  Home & Live Statistics
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('find_blood')} className="hover:text-red-400 transition-colors">
                  Find Compatible Donors
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('blood_requests')} className="hover:text-red-400 transition-colors">
                  Active Blood Requests Board
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('camps')} className="hover:text-red-400 transition-colors">
                  Donation Camps Schedule
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('leaderboard')} className="hover:text-red-400 transition-colors">
                  SZMC Donor Leaderboard
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentTab('community')} className="hover:text-red-400 transition-colors">
                  Donor Stories & Community Feed
                </button>
              </li>
              {onOpenVerifyCert && (
                <li>
                  <button onClick={onOpenVerifyCert} className="hover:text-emerald-400 transition-colors text-emerald-400">
                    Verify Certificate Authenticity
                  </button>
                </li>
              )}
              {onOpenQuickJump && (
                <li>
                  <button onClick={onOpenQuickJump} className="hover:text-red-400 transition-colors">
                    Quick Jump Palette (Ctrl+K)
                  </button>
                </li>
              )}
              <li>
                <button onClick={() => setCurrentTab('admin')} className="hover:text-red-400 transition-colors text-red-400">
                  Admin & Governance Portal
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-primary)' }}>
              Exclusive Medical Institution
            </h4>
            <p className="text-xs leading-relaxed">
              This platform is exclusively engineered for the Sondhani Blood Donation Club of Shaheed Ziaur Rahman Medical College (SZMC), Bogura.
            </p>
            <div
              className="p-3 rounded-xl border space-y-1.5"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Medical Screening Notice</span>
              </div>
              <p className="text-[11px] leading-normal">
                Estimated eligibility dates are informational calculations. Actual eligibility is determined by physical medical screening and standard transfusion medicine protocols.
              </p>
            </div>
          </div>
        </div>

        <div
          className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p>
            © {new Date().getFullYear()} {siteSettings.brandName} — Shaheed Ziaur Rahman Medical College, Bogura. All rights reserved.
          </p>
          <div className="flex items-center gap-2">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for SZMC Voluntary Donors</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
