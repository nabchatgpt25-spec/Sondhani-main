import React from 'react';
import { Users, Droplets, HeartPulse, CheckCircle2, TrendingUp } from 'lucide-react';
import { StatsSummary } from '../../types';

interface LiveStatsSectionProps {
  statsSummary?: StatsSummary;
}

export const LiveStatsSection: React.FC<LiveStatsSectionProps> = ({ statsSummary }) => {
  const totalDonors = statsSummary?.totalDonors ?? 0;
  const availableDonors = statsSummary?.availableDonors ?? 0;
  const totalDonations = statsSummary?.totalVerifiedDonations ?? 0;
  const totalRequests = statsSummary?.totalRequests ?? 0;
  const fulfilledRequests = statsSummary?.fulfilledRequests ?? 0;
  const fulfillmentRate = statsSummary?.fulfillmentRate ?? 0;

  const stats = [
    {
      label: 'REGISTERED DONORS',
      value: totalDonors.toLocaleString(),
      detail: `${availableDonors.toLocaleString()} SZMC donors currently available`,
      icon: Users,
      color: 'text-red-400',
      bg: 'bg-red-950/30',
      border: 'border-red-800/30',
    },
    {
      label: 'VERIFIED DONATIONS',
      value: totalDonations.toLocaleString(),
      detail: 'Admin-verified donations logged at SZMC center',
      icon: Droplets,
      color: 'text-rose-400',
      bg: 'bg-rose-950/30',
      border: 'border-rose-800/30',
    },
    {
      label: 'BLOOD REQUESTS',
      value: totalRequests.toLocaleString(),
      detail: `${statsSummary?.openRequests ?? 0} active & scheduled patient calls`,
      icon: HeartPulse,
      color: 'text-amber-400',
      bg: 'bg-amber-950/30',
      border: 'border-amber-800/30',
    },
    {
      label: 'REQUESTS FULFILLED',
      value: fulfilledRequests.toLocaleString(),
      detail: `${fulfillmentRate}% campus transfusion fulfillment rate`,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-950/30',
      border: 'border-emerald-800/30',
    },
  ];

  return (
    <section className="py-12 sm:py-16" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-8">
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
                className="relative rounded-2xl border p-6 backdrop-blur-md hover:border-white/25 transition-all group"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.border} border`}>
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
      </div>
    </section>
  );
};
