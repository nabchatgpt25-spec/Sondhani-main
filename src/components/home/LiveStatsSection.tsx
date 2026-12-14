import React, { useEffect, useRef, useState } from 'react';
import { Users, Droplets, HeartPulse, CheckCircle2, TrendingUp, ArrowUpRight } from 'lucide-react';
import { BloodGroup, StatsSummary } from '../../types';

interface LiveStatsSectionProps {
  statsSummary?: StatsSummary;
  isLoading?: boolean;
  onSelectBloodGroup?: (bloodGroup: BloodGroup) => void;
}

function useAnimatedCount(target: number, active: boolean, durationMs = 550): number {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!active) {
      setDisplay(target);
      return;
    }
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      return;
    }
    if (target <= 0) {
      setDisplay(0);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, durationMs]);

  return display;
}

export const LiveStatsSection: React.FC<LiveStatsSectionProps> = ({
  statsSummary,
  isLoading = false,
  onSelectBloodGroup,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 120) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 100px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const totalDonors = statsSummary?.totalDonors ?? 0;
  const availableDonors = statsSummary?.availableDonors ?? 0;
  const totalDonations = statsSummary?.totalVerifiedDonations ?? 0;
  const totalRequests = statsSummary?.totalRequests ?? 0;
  const fulfilledRequests = statsSummary?.fulfilledRequests ?? 0;
  const fulfillmentRate = statsSummary?.fulfillmentRate ?? 0;

  const animDonors = useAnimatedCount(totalDonors, inView);
  const animDonations = useAnimatedCount(totalDonations, inView);
  const animRequests = useAnimatedCount(totalRequests, inView);
  const animFulfilled = useAnimatedCount(fulfilledRequests, inView);
  const showPlaceholder = isLoading && !statsSummary;

  const stats = [
    {
      label: 'Registered Donors',
      value: showPlaceholder ? '—' : animDonors.toLocaleString(),
      detail: showPlaceholder
        ? 'Loading SZMC donor registry...'
        : `${availableDonors.toLocaleString()} SZMC donors currently available`,
      icon: Users,
      iconWrap: 'bg-[#761D32]/10 text-[#761D32] dark:bg-[#9E2843]/20 dark:text-[#F4A5B5]',
    },
    {
      label: 'Verified Donations',
      value: showPlaceholder ? '—' : animDonations.toLocaleString(),
      detail: 'Admin-verified donations logged at SZMC center',
      icon: Droplets,
      iconWrap: 'bg-[#B92F45]/10 text-[#B92F45] dark:bg-[#B92F45]/20 dark:text-[#F87171]',
    },
    {
      label: 'Blood Requests',
      value: showPlaceholder ? '—' : animRequests.toLocaleString(),
      detail: showPlaceholder
        ? 'Checking active SZMC patient calls...'
        : `${statsSummary?.openRequests ?? 0} active & scheduled patient calls`,
      icon: HeartPulse,
      iconWrap: 'bg-[#92621A]/10 text-[#92621A] dark:bg-[#FBBF24]/15 dark:text-[#FBBF24]',
    },
    {
      label: 'Requests Fulfilled',
      value: showPlaceholder ? '—' : animFulfilled.toLocaleString(),
      detail: showPlaceholder
        ? 'Calculating campus fulfillment rate...'
        : `${fulfillmentRate}% campus transfusion fulfillment rate`,
      icon: CheckCircle2,
      iconWrap: 'bg-[#8CA69A]/20 text-[#234036] dark:bg-[#8CA69A]/15 dark:text-[#A3D1BD]',
    },
  ];

  const distribution = statsSummary?.bloodGroupDistribution ?? [];

  return (
    <section ref={sectionRef} className="py-12 sm:py-16 bg-[var(--bg-canvas)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5] uppercase tracking-[0.08em]">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>SZMC Live Database Metrics</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] mt-1 tracking-tight">
              Impact at Shaheed Ziaur Rahman Medical College
            </h2>
          </div>
          <span className="text-[11px] font-mono uppercase tracking-[0.08em] text-[var(--text-muted)]">
            Live Verified Statistics
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 transition-colors hover:border-[var(--accent-primary)]/40"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 rounded-[var(--radius-card)] ${stat.iconWrap}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-[var(--text-muted)] uppercase tracking-widest">
                    SZMC
                  </span>
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mb-1 tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-[var(--text-primary)] tracking-wide mb-1.5 uppercase">
                  {stat.label}
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {stat.detail}
                </p>
              </div>
            );
          })}
        </div>

        {distribution.length > 0 && (
          <div className="rounded-[var(--radius-lg)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-primary)]">
                Live Blood Group Supply — Select a group to search donors
              </span>
              <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                {availableDonors} / {totalDonors} Available
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {distribution.map((entry) => {
                const ratio =
                  entry.count > 0
                    ? Math.max(12, Math.min(100, Math.round((entry.availableCount / entry.count) * 100)))
                    : 0;
                return (
                  <button
                    key={entry.group}
                    type="button"
                    onClick={() => onSelectBloodGroup?.(entry.group)}
                    className="group text-left p-3 rounded-[var(--radius-card)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono font-bold text-sm text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                        {entry.group}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[var(--text-muted)] opacity-50 group-hover:opacity-100 group-hover:text-[var(--accent-primary)] dark:group-hover:text-[#F4A5B5] transition-opacity" />
                    </div>
                    <div className="text-xs font-bold text-[var(--text-primary)] tabular-nums">
                      {entry.availableCount}{' '}
                      <span className="font-normal text-[var(--text-muted)] text-[10px]">
                        ready
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)] dark:bg-[#F4A5B5] transition-all duration-500"
                        style={{ width: `${inView ? ratio : 0}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
