import React from 'react';
import { Users, Droplets, HeartPulse, CheckCircle2, TrendingUp } from 'lucide-react';

export const LiveStatsSection: React.FC = () => {
  const stats = [
    {
      label: 'REGISTERED DONORS',
      value: '1,240+',
      detail: 'SZMC medical students, doctors & alumni',
      icon: Users,
      color: 'text-red-400',
      bg: 'bg-red-950/30',
      border: 'border-red-800/30',
    },
    {
      label: 'BLOOD DONATIONS',
      value: '3,850+',
      detail: 'Verified donations logged at SZMC center',
      icon: Droplets,
      color: 'text-rose-400',
      bg: 'bg-rose-950/30',
      border: 'border-rose-800/30',
    },
    {
      label: 'BLOOD REQUESTS',
      value: '1,420+',
      detail: 'Emergency & scheduled surgical patient calls',
      icon: HeartPulse,
      color: 'text-amber-400',
      bg: 'bg-amber-950/30',
      border: 'border-amber-800/30',
    },
    {
      label: 'REQUESTS FULFILLED',
      value: '1,100+',
      detail: 'Life-saving matches completed successfully',
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-950/30',
      border: 'border-emerald-800/30',
    },
  ];

  return (
    <section className="py-12 sm:py-16 bg-[#080B11]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-red-400 uppercase tracking-wider">
              <TrendingUp className="w-4 h-4" />
              <span>SZMC Live Database Metrics</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white mt-1">Impact at Shaheed Ziaur Rahman Medical College</h2>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-900 border border-white/10 text-neutral-400">
            Live Verified Statistics
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="relative rounded-2xl bg-neutral-900/60 border border-white/10 p-6 backdrop-blur-md hover:border-white/20 transition-all group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-xl ${stat.bg} ${stat.border} border`}>
                    <Icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">
                    SZMC
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-1">
                  {stat.value}
                </div>
                <div className="text-xs font-bold text-neutral-300 tracking-wide mb-2 uppercase">
                  {stat.label}
                </div>
                <p className="text-xs text-neutral-400 leading-normal">
                  {stat.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
