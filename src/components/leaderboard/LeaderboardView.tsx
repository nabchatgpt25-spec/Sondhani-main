import React, { useState } from 'react';
import { Trophy, Medal, Award, Crown, Droplet, Users, ArrowUpRight, BarChart3, PieChart, ShieldCheck } from 'lucide-react';
import { Donor } from '../../types';

interface LeaderboardViewProps {
  donors: Donor[];
  onSelectDonor: (donor: Donor) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ donors, onSelectDonor }) => {
  const [timeframe, setTimeframe] = useState<'month' | 'year' | 'all'>('all');

  // Sort donors by donation count descending
  const sortedDonors = [...donors].sort((a, b) => b.donationCount - a.donationCount);
  const top1 = sortedDonors[0];
  const top2 = sortedDonors[1];
  const top3 = sortedDonors[2];
  const remainingDonors = sortedDonors.slice(3);

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-yellow-400 uppercase tracking-wider mb-1">
            <Trophy className="w-4 h-4" />
            <span>Institutional Humanitarian Honour Roll</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            SZMC Donor Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 max-w-xl">
            Recognizing dedicated blood donors of Shaheed Ziaur Rahman Medical College, Bogura. 
            The purpose is recognition and inspiration, celebrating life-saving selflessness.
          </p>
        </div>

        {/* Timeframe Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-neutral-900 border border-white/10 shrink-0">
          <button
            onClick={() => setTimeframe('month')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeframe === 'month'
                ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            This Month
          </button>
          <button
            onClick={() => setTimeframe('year')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeframe === 'year'
                ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            This Year
          </button>
          <button
            onClick={() => setTimeframe('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              timeframe === 'all'
                ? 'bg-red-600 text-white shadow-md shadow-red-700/30'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* TOP 3 PODIUM (Section 28) */}
      <div className="pt-4 pb-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400 text-center mb-6">
          Top 3 Sondhani SZMC Donors
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto items-end">
          {/* Rank 2 (Silver) */}
          {top2 && (
            <div 
              onClick={() => onSelectDonor(top2)}
              className="order-2 md:order-1 rounded-3xl bg-neutral-900/70 border border-slate-400/30 p-5 text-center backdrop-blur-xl hover:border-slate-300 transition-all cursor-pointer shadow-xl relative"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-slate-300 text-neutral-950 font-black text-xs shadow-md">
                #2 SILVER
              </div>
              <div className="relative w-20 h-20 mx-auto mt-2 mb-3">
                <img
                  src={top2.avatarUrl}
                  alt={top2.fullName}
                  className="w-full h-full rounded-2xl object-cover ring-2 ring-slate-300 shadow-md"
                />
                <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-md bg-red-600 text-white font-bold text-[10px]">
                  {top2.bloodGroup}
                </span>
              </div>
              <h3 className="font-bold text-sm text-white">{top2.fullName}</h3>
              <p className="text-xs text-neutral-400">{top2.batch}</p>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-center gap-1.5 text-slate-300 font-bold text-sm">
                <Droplet className="w-4 h-4 fill-slate-300 text-slate-300" />
                <span>{top2.donationCount} Donations</span>
              </div>
            </div>
          )}

          {/* Rank 1 (Gold / Podium Peak) */}
          {top1 && (
            <div 
              onClick={() => onSelectDonor(top1)}
              className="order-1 md:order-2 rounded-3xl bg-gradient-to-b from-amber-950/40 via-neutral-900 to-neutral-900 border-2 border-amber-500/60 p-6 text-center backdrop-blur-xl hover:border-amber-400 transition-all cursor-pointer shadow-2xl relative scale-105"
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-neutral-950 font-black text-xs shadow-lg flex items-center gap-1">
                <Crown className="w-3.5 h-3.5" />
                <span>#1 SONDHANI LEGEND</span>
              </div>
              <div className="relative w-24 h-24 mx-auto mt-2 mb-3">
                <img
                  src={top1.avatarUrl}
                  alt={top1.fullName}
                  className="w-full h-full rounded-2xl object-cover ring-4 ring-amber-400 shadow-2xl"
                />
                <span className="absolute -bottom-1 -right-1 px-2.5 py-0.5 rounded-md bg-red-600 text-white font-bold text-xs">
                  {top1.bloodGroup}
                </span>
              </div>
              <h3 className="font-black text-base text-white">{top1.fullName}</h3>
              <p className="text-xs text-amber-300/80 font-medium">{top1.batch}</p>
              <div className="mt-3 pt-3 border-t border-amber-500/20 flex items-center justify-center gap-1.5 text-amber-300 font-black text-lg">
                <Droplet className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span>{top1.donationCount} Donations</span>
              </div>
            </div>
          )}

          {/* Rank 3 (Bronze) */}
          {top3 && (
            <div 
              onClick={() => onSelectDonor(top3)}
              className="order-3 md:order-3 rounded-3xl bg-neutral-900/70 border border-amber-800/40 p-5 text-center backdrop-blur-xl hover:border-amber-700 transition-all cursor-pointer shadow-xl relative"
            >
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-amber-700 text-white font-black text-xs shadow-md">
                #3 BRONZE
              </div>
              <div className="relative w-20 h-20 mx-auto mt-2 mb-3">
                <img
                  src={top3.avatarUrl}
                  alt={top3.fullName}
                  className="w-full h-full rounded-2xl object-cover ring-2 ring-amber-700 shadow-md"
                />
                <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-md bg-red-600 text-white font-bold text-[10px]">
                  {top3.bloodGroup}
                </span>
              </div>
              <h3 className="font-bold text-sm text-white">{top3.fullName}</h3>
              <p className="text-xs text-neutral-400">{top3.batch}</p>
              <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-center gap-1.5 text-amber-500 font-bold text-sm">
                <Droplet className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>{top3.donationCount} Donations</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Remaining Donors Ranked Table */}
      <div className="rounded-3xl bg-neutral-900/60 border border-white/10 overflow-hidden shadow-xl">
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            SZMC Donor Honor Roll (Ranks 4+)
          </h3>
          <span className="text-xs text-neutral-400">Only verified donations count</span>
        </div>

        <div className="divide-y divide-white/5">
          {remainingDonors.map((donor, idx) => (
            <div
              key={donor.id}
              onClick={() => onSelectDonor(donor)}
              className="p-4 flex items-center justify-between gap-4 hover:bg-white/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <span className="w-6 text-center font-mono font-bold text-xs text-neutral-500">
                  #{idx + 4}
                </span>
                <img
                  src={donor.avatarUrl}
                  alt={donor.fullName}
                  className="w-10 h-10 rounded-xl object-cover ring-1 ring-white/10"
                />
                <div>
                  <h4 className="font-bold text-xs sm:text-sm text-white hover:text-red-400 transition-colors">
                    {donor.fullName}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                    <span>{donor.batch}</span>
                    <span>•</span>
                    <span className="text-red-400 font-semibold">{donor.bloodGroup}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="font-bold text-white text-xs sm:text-sm">
                    {donor.donationCount} Donations
                  </div>
                  <span className="text-[10px] text-emerald-400 font-medium">✓ Verified</span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-neutral-500" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SZMC BLOOD ANALYTICS SECTION (Section 29) */}
      <div className="rounded-3xl bg-neutral-900/40 border border-white/10 p-6 space-y-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-red-400" />
          <h2 className="text-lg font-bold text-white">SZMC Blood Reserve Analytics</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Blood Group Distribution Bar Chart */}
          <div className="p-4.5 rounded-2xl bg-neutral-950/70 border border-white/5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300">
              SZMC Donor Blood Group Distribution
            </h3>
            <div className="space-y-2 text-xs">
              {[
                { group: 'O+', pct: 36, count: '446 Donors' },
                { group: 'A+', pct: 28, count: '347 Donors' },
                { group: 'B+', pct: 24, count: '298 Donors' },
                { group: 'AB+', pct: 7, count: '87 Donors' },
                { group: 'O- (Universal)', pct: 3, count: '37 Donors' },
                { group: 'A- / B- / AB- (Rare)', pct: 2, count: '25 Donors' },
              ].map((item, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-neutral-300 text-[11px]">
                    <span className="font-semibold">{item.group}</span>
                    <span className="text-neutral-400">{item.count} ({item.pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-neutral-900 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-red-600 to-rose-600 rounded-full"
                      style={{ width: `${item.pct * 2.5}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Monthly Request Fulfillment & Hospital Impact */}
          <div className="p-4.5 rounded-2xl bg-neutral-950/70 border border-white/5 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300 mb-2">
                Hospital Transfusion Fulfillment Rate
              </h3>
              <div className="text-3xl font-black text-emerald-400">77.4%</div>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                1,100 out of 1,420 emergency and scheduled transfusion calls fulfilled through SZMC voluntary donors.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-900 border border-white/5 space-y-2 text-xs text-neutral-300">
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Average Emergency Response:</span>
                <span className="font-bold text-white">42 Minutes</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Active Campus Donors:</span>
                <span className="font-bold text-emerald-400">890 Available</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-400">Zero Commercialization:</span>
                <span className="font-bold text-red-400">100% Non-remunerated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
