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
      label: 'REGISTERED DONORS',
      value: showPlaceholder ? '—' : animDonors.toLocaleString(),
      detail: showPlaceholder
        ? 'Loading SZMC donor registry...'
        : `${availableDonors.toLocaleString()} SZMC donors currently available`,
      icon: Users,
      color: 'text-red-400',
      bg: 'bg-red-950/30',
      border: 'border-red-800/30',
    },
    {
      label: 'VERIFIED DONATIONS',
      value: showPlaceholder ? '—' : animDonations.toLocaleString(),
      detail: 'Admin-verified donations logged at SZMC center',
      icon: Droplets,
      color: 'text-rose-400',
      bg: 'bg-rose-950/30',
      border: 'border-rose-800/30',
    },
    {
      label: 'BLOOD REQUESTS',
      value: showPlaceholder ? '—' : animRequests.toLocaleString(),
      detail: showPlaceholder
        ? 'Checking active SZMC patient calls...'
        : `${statsSummary?.openRequests ?? 0} active & scheduled patient calls`,
      icon: HeartPulse,
      color: 'text-amber-400',
      bg: 'bg-amber-950/30',
      border: 'border-amber-800/30',
    },
    {
      label: 'REQUESTS FULFILLED',
      value: showPlaceholder ? '—' : animFulfilled.toLocaleString(),
      detail: showPlaceholder
        ? 'Calculating campus fulfillment rate...'
        : `${fulfillmentRate}% campus transfusion fulfillment rate`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-950/30',
      border: 'border-emerald-800/30',
    },
  ];

  const distribution = statsSummary?.bloodGroupDistribution ?? [];

  return (
    <section ref={sectionRef} className="py-12 sm:py-16" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-red-400 uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" />
              <span>SZMC Live Database Metrics</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black mt-1">
              Impact at Shaheed Ziaur Rahman Medical College
            </h2>
          </div>
          <span
            className="text-xs px-2.5 py-1 rounded-full border opacity-80"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            Live Verified Statistics
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="relative rounded-2xl border p-6 backdrop-blur-md hover:border-white/25 hover:-translate-y-0.5 transition-all duration-200 group"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.border} border transition-transform duration-200 group-hover:scale-105`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <span className="text-[10px] font-bold opacity-50 uppercase tracking-widest">
                    SZMC
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-black tracking-tight mb-1 tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs font-bold opacity-85 tracking-wide mb-2 uppercase">
                  {stat.label}
                </div>
                <p className="text-xs opacity-70 leading-normal">{stat.detail}</p>
              </div>
            );
          })}
        </div>

        {distribution.length > 0 && (
          <div
            className="rounded-2xl border p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider opacity-85">
                Live Blood Group Supply (Click a group to search donors)
              </span>
              <span className="text-[11px] opacity-60 tabular-nums">
                {availableDonors} / {totalDonors} Available
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
              {distribution.map((entry) => {
                const ratio = entry.count > 0 ? Math.max(12, Math.min(100, Math.round((entry.availableCount / entry.count) * 100))) : 0;
                return (
                  <button
                    key={entry.group}
                    type="button"
                    onClick={() => onSelectBloodGroup?.(entry.group)}
                    className="btn-tactile group text-left p-3 rounded-xl bg-neutral-950/50 border border-white/10 hover:border-red-500/45 hover:-translate-y-0.5 transition-all"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black text-sm text-red-400">{entry.group}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-40 group-hover:opacity-100 group-hover:text-red-400 transition-all" />
                    </div>
                    <div className="text-xs font-bold tabular-nums">
                      {entry.availableCount}{' '}
                      <span className="font-normal opacity-60 text-[10px]">ready</span>
                    </div>
                    <div className="mt-2 h-1 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-500"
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

