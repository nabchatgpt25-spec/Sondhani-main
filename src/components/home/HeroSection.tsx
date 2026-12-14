import React from 'react';
import {
  Search,
  HeartHandshake,
  ShieldCheck,
  Award,
  Droplet,
  ArrowUpRight,
  Activity,
} from 'lucide-react';
import { BloodGroup, SiteSettings, StatsSummary } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { Button } from '../ui';

interface HeroSectionProps {
  onBecomeDonor: () => void;
  onFindBlood: () => void;
  onSelectBloodGroup?: (bloodGroup: BloodGroup) => void;
  siteSettings?: SiteSettings;
  statsSummary?: StatsSummary;
}

const ALL_BLOOD_GROUPS: BloodGroup[] = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onBecomeDonor,
  onFindBlood,
  onSelectBloodGroup,
  siteSettings = DEFAULT_SITE_SETTINGS,
  statsSummary,
}) => {
  const distribution = statsSummary?.bloodGroupDistribution ?? [];
  const distMap = new Map<
    BloodGroup,
    NonNullable<StatsSummary['bloodGroupDistribution']>[number]
  >(distribution.map((item) => [item.group, item]));
  const totalAvailable = statsSummary?.availableDonors ?? 0;
  const totalDonors = statsSummary?.totalDonors ?? 0;
  const openRequests = statsSummary?.openRequests ?? 0;

  return (
    <section className="relative pt-8 pb-12 sm:pt-12 sm:pb-16 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Editorial Copy & Dual CTAs */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold uppercase tracking-[0.12em] text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              <span className="w-2 h-2 rounded-sm bg-[var(--accent-primary)] dark:bg-[#F4A5B5]" />
              <span>
                {siteSettings.brandName} · {siteSettings.brandSubtext}
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[56px] font-bold tracking-tight leading-[1.08] text-[var(--text-primary)]">
              {siteSettings.heroHeadline} <br />
              <span className="text-[var(--accent-primary)] dark:text-[#F4A5B5]">{siteSettings.heroHighlight}</span>
            </h1>

            <p className="text-base sm:text-[17px] text-[var(--text-muted)] font-normal max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {siteSettings.heroSubheadline}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                onClick={onBecomeDonor}
                leftIcon={<HeartHandshake className="w-5 h-5" />}
                className="w-full sm:w-auto px-7"
              >
                Become a Donor
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={onFindBlood}
                leftIcon={<Search className="w-[18px] h-[18px] text-[var(--accent-primary)] dark:text-[#F4A5B5]" />}
                className="w-full sm:w-auto px-7 bg-[var(--bg-surface)]"
              >
                Find Blood
              </Button>
            </div>

            <div className="pt-5 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2.5 text-xs text-[var(--text-muted)] border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[var(--accent-sage-ink)]" />
                <span className="font-medium">100% Verified Records</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[var(--status-warning-text)]" />
                <span className="font-medium">Official SZMC Certificates</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Droplet className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                <span className="font-medium">Zero Commercialization</span>
              </div>
            </div>
          </div>

          {/* Right: Swiss Live Reserve & Clinical Readiness Card */}
          <div className="lg:col-span-5">
            <div className="rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 shadow-[var(--shadow-sm)] space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <p className="text-[10px] font-mono font-semibold uppercase tracking-[0.1em] text-[var(--text-muted)]">
                    SZMC Transfusion Reserve
                  </p>
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)] mt-0.5">
                    Campus Blood Readiness
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--accent-sage-ink)] whitespace-nowrap shrink-0">
                  <span className="w-2 h-2 rounded-full bg-[#3B6B58] dark:bg-[#8CA69A]" />
                  <span>Active Desk</span>
                </span>
              </div>

              {/* 2-up Readout */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-[var(--radius-card)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                  <div className="text-[11px] font-medium text-[var(--text-muted)]">
                    Ready Donors
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1 tabular-nums">
                    {statsSummary ? totalAvailable.toLocaleString() : '—'}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5 tabular-nums">
                    {statsSummary ? `of ${totalDonors} registered` : 'Syncing registry'}
                  </div>
                </div>

                <div className="p-3.5 rounded-[var(--radius-card)] bg-[var(--status-danger-bg)] border border-[var(--status-danger-border)]">
                  <div className="text-[11px] font-medium text-[var(--status-danger-text)]">
                    Open Patient Calls
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent-secondary)] mt-1 tabular-nums">
                    {statsSummary ? openRequests.toLocaleString() : '—'}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--status-danger-text)] opacity-85 mt-0.5">
                    24/7 Emergency Desk
                  </div>
                </div>
              </div>

              {/* 8-Blood-Group Reserve Grid */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] mb-2.5">
                  <span>Reserve by Blood Group</span>
                  <span className="font-mono">Tap group to filter</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {ALL_BLOOD_GROUPS.map((group) => {
                    const entry = distMap.get(group);
                    const avail = entry?.availableCount ?? 0;
                    const total = entry?.count ?? 0;
                    const ratio = total > 0 ? Math.max(12, Math.min(100, Math.round((avail / total) * 100))) : 0;
                    return (
                      <button
                        key={group}
                        type="button"
                        onClick={() => (onSelectBloodGroup ? onSelectBloodGroup(group) : onFindBlood())}
                        className="group text-left p-2.5 rounded-[var(--radius-card)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                            {group}
                          </span>
                          <ArrowUpRight className="w-3 h-3 text-[var(--text-muted)] opacity-50 group-hover:opacity-100 group-hover:text-[var(--accent-primary)] dark:group-hover:text-[#F4A5B5] transition-opacity" />
                        </div>
                        <div className="text-sm font-bold text-[var(--text-primary)] mt-1 tabular-nums">
                          {statsSummary ? avail : '—'}
                        </div>
                        <div className="mt-1.5 h-1 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--accent-primary)] dark:bg-[#F4A5B5] transition-all duration-500"
                            style={{ width: `${statsSummary ? ratio : 0}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
                  <Activity className="w-3.5 h-3.5 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                  <span>SZMC Medical Campus, Bogura</span>
                </span>
                <button
                  type="button"
                  onClick={onFindBlood}
                  className="font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] hover:underline"
                >
                  Search Directory
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
