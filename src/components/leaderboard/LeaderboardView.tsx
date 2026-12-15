import React, { useEffect, useState } from 'react';
import { Trophy, Crown, Droplet, ArrowUpRight, BarChart3, Loader2 } from 'lucide-react';
import { Donor, StatsSummary } from '../../types';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import { DonorAvatar } from '../common/DonorAvatar';

type RankedDonor = Donor & { periodDonationCount?: number };

interface LeaderboardViewProps {
  donors: Donor[];
  statsSummary?: StatsSummary;
  accessToken?: string | null;
  onSelectDonor: (donor: Donor) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  donors,
  statsSummary,
  accessToken,
  onSelectDonor,
}) => {
  const [timeframe, setTimeframe] = useState<'month' | 'year' | 'all'>('all');
  const [rankedDonors, setRankedDonors] = useState<RankedDonor[]>(
    [...donors].sort((a, b) => b.donationCount - a.donationCount)
  );
  const [liveStats, setLiveStats] = useState<StatsSummary | undefined>(statsSummary);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (statsSummary) setLiveStats(statsSummary);
  }, [statsSummary]);

  useEffect(() => {
    let cancelled = false;
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/leaderboard?timeframe=${encodeURIComponent(timeframe)}`, {
          credentials: 'same-origin',
          headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
        });
        if (res.ok && !cancelled) {
          const data = await res.json();
          if (Array.isArray(data.donors)) setRankedDonors(data.donors);
          if (data.stats) setLiveStats(data.stats);
          setLoading(false);
          return;
        }
      } catch {
        // Fallback to local sorting on prop data
      }
      if (!cancelled) {
        setRankedDonors([...donors].sort((a, b) => b.donationCount - a.donationCount));
        setLoading(false);
      }
    };
    fetchLeaderboard();
    return () => {
      cancelled = true;
    };
  }, [timeframe, donors, accessToken]);

  const activeList = rankedDonors.filter((d) => (d.periodDonationCount ?? d.donationCount) > 0 || timeframe === 'all');
  const top1 = activeList[0];
  const top2 = activeList[1];
  const top3 = activeList[2];
  const remainingDonors = activeList.slice(3);

  const displayCount = (d: RankedDonor) =>
    timeframe === 'all' ? d.donationCount : d.periodDonationCount ?? 0;

  const fallbackTotal = donors.length;
  const computedDistribution =
    liveStats?.bloodGroupDistribution ??
    BLOOD_GROUPS.map((group) => {
      const groupDonors = donors.filter((d) => d.bloodGroup === group);
      const count = groupDonors.length;
      const availableCount = groupDonors.filter((d) => d.availabilityStatus === 'available').length;
      const pct = fallbackTotal > 0 ? Math.round((count / fallbackTotal) * 100) : 0;
      return { group, count, pct, availableCount };
    });

  const fulfillmentRate = liveStats?.fulfillmentRate ?? 0;
  const fulfilledRequests = liveStats?.fulfilledRequests ?? 0;
  const totalRequests = liveStats?.totalRequests ?? 0;
  const availableDonorsCount =
    liveStats?.availableDonors ?? donors.filter((d) => d.availabilityStatus === 'available').length;
  const totalVerifiedDonations =
    liveStats?.totalVerifiedDonations ?? donors.reduce((s, d) => s + d.donationCount, 0);

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E2DDD5] dark:border-[#232B33] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#92621A] dark:text-amber-300 uppercase tracking-wider mb-1">
            <Trophy className="w-4 h-4" />
            <span>Institutional Humanitarian Honour Roll</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#202A29] dark:text-[#F4F2ED]">
            SZMC Donor Leaderboard
          </h1>
          <p className="text-xs sm:text-sm text-[#525E5C] dark:text-[#9BA6A3] mt-1 max-w-xl">
            Recognizing dedicated blood donors of Shaheed Ziaur Rahman Medical College, Bogura.
            Only verified donations are counted in official rankings.
          </p>
        </div>

        {/* Timeframe Filter Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#161D24] border border-[#E2DDD5] dark:border-[#232B33] shrink-0 self-start md:self-auto">
          {(
            [
              { id: 'month', label: 'This Month' },
              { id: 'year', label: 'This Year' },
              { id: 'all', label: 'All Time' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTimeframe(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                timeframe === tab.id
                  ? 'bg-[#761D32] text-white shadow-sm'
                  : 'text-[#525E5C] dark:text-[#9BA6A3] hover:text-[#202A29] dark:hover:text-[#F4F2ED]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Podium or Empty Period Notice */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#525E5C] dark:text-[#9BA6A3]">
          <Loader2 className="w-4 h-4 animate-spin text-[#761D32]" />
          <span>Calculating {timeframe === 'all' ? 'all-time' : timeframe} rankings...</span>
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-10 text-center space-y-2.5">
          <Trophy className="w-10 h-10 text-[#525E5C] dark:text-[#9BA6A3] mx-auto" />
          <h3 className="font-semibold text-[#202A29] dark:text-[#F4F2ED] text-sm">
            No verified donations recorded yet for {timeframe === 'month' ? 'this month' : 'this year'}
          </h3>
          <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] max-w-md mx-auto">
            Switch to All Time to view historical SZMC lifetime rankings, or verify recent submissions in the Admin Desk.
          </p>
        </div>
      ) : (
        <>
          <div className="pt-2 pb-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#525E5C] dark:text-[#9BA6A3] text-center mb-6">
              Top 3 Sondhani SZMC Donors ({timeframe === 'month' ? 'This Month' : timeframe === 'year' ? 'This Year' : 'All Time'})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto items-end">
              {/* Rank 2 (Silver) */}
              {top2 && (
                <div
                  onClick={() => onSelectDonor(top2)}
                  className="order-2 md:order-1 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#CBD5E1] dark:border-[#3A4654] p-5 text-center hover:border-[#761D32]/50 transition-all cursor-pointer shadow-sm"
                >
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#EFECE5] dark:bg-[#1E2733] border border-[#CBD5E1] dark:border-[#3A4654] text-[#202A29] dark:text-[#E2E8F0] font-mono font-bold text-[11px] mb-3">
                    #2 SILVER
                  </div>
                  <div className="relative w-20 h-20 mx-auto mb-3">
                    <DonorAvatar
                      src={top2.avatarUrl}
                      name={top2.fullName}
                      className="w-full h-full rounded-2xl text-xl ring-2 ring-[#CBD5E1] dark:ring-[#475569]"
                    />
                    <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-md bg-[#761D32] text-white font-mono font-bold text-[10px]">
                      {top2.bloodGroup}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED]">{top2.fullName}</h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">{top2.batch}</p>
                  <div className="mt-3 pt-3 border-t border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-center gap-1.5 text-[#202A29] dark:text-[#E2E8F0] font-bold text-sm tabular-nums">
                    <Droplet className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5] fill-current" />
                    <span>{displayCount(top2)} Donations</span>
                  </div>
                </div>
              )}

              {/* Rank 1 (Gold / Podium Peak) */}
              {top1 && (
                <div
                  onClick={() => onSelectDonor(top1)}
                  className="order-1 md:order-2 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border-2 border-[#D4A64A] dark:border-amber-500/70 p-6 text-center hover:border-[#B88928] transition-all cursor-pointer shadow-md md:-translate-y-2"
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FEF7E6] dark:bg-amber-950/50 border border-[#E5C98B] dark:border-amber-500/40 text-[#92621A] dark:text-amber-300 font-mono font-bold text-[11px] mb-3 whitespace-nowrap">
                    <Crown className="w-3.5 h-3.5" />
                    <span>#1 SONDHANI HONOUREE</span>
                  </div>
                  <div className="relative w-24 h-24 mx-auto mb-3">
                    <DonorAvatar
                      src={top1.avatarUrl}
                      name={top1.fullName}
                      className="w-full h-full rounded-2xl text-2xl ring-2 ring-[#D4A64A] dark:ring-amber-400"
                    />
                    <span className="absolute -bottom-1 -right-1 px-2.5 py-0.5 rounded-md bg-[#761D32] text-white font-mono font-bold text-xs">
                      {top1.bloodGroup}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-lg text-[#202A29] dark:text-[#F4F2ED]">
                    {top1.fullName}
                  </h3>
                  <p className="text-xs text-[#92621A] dark:text-amber-300 font-medium">{top1.batch}</p>
                  <div className="mt-3 pt-3 border-t border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-center gap-1.5 text-[#761D32] dark:text-[#F4A5B5] font-bold text-base tabular-nums">
                    <Droplet className="w-4 h-4 fill-current" />
                    <span>{displayCount(top1)} Donations</span>
                  </div>
                </div>
              )}

              {/* Rank 3 (Bronze) */}
              {top3 && (
                <div
                  onClick={() => onSelectDonor(top3)}
                  className="order-3 md:order-3 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#D8B49A] dark:border-amber-800/60 p-5 text-center hover:border-[#761D32]/50 transition-all cursor-pointer shadow-sm"
                >
                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FAF2EB] dark:bg-amber-950/30 border border-[#D8B49A] dark:border-amber-800/50 text-[#8A4F2B] dark:text-amber-300 font-mono font-bold text-[11px] mb-3">
                    #3 BRONZE
                  </div>
                  <div className="relative w-20 h-20 mx-auto mb-3">
                    <DonorAvatar
                      src={top3.avatarUrl}
                      name={top3.fullName}
                      className="w-full h-full rounded-2xl text-xl ring-2 ring-[#D8B49A] dark:ring-amber-700"
                    />
                    <span className="absolute -bottom-1 -right-1 px-2 py-0.5 rounded-md bg-[#761D32] text-white font-mono font-bold text-[10px]">
                      {top3.bloodGroup}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm text-[#202A29] dark:text-[#F4F2ED]">{top3.fullName}</h3>
                  <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">{top3.batch}</p>
                  <div className="mt-3 pt-3 border-t border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-center gap-1.5 text-[#8A4F2B] dark:text-amber-300 font-bold text-sm tabular-nums">
                    <Droplet className="w-4 h-4 fill-current" />
                    <span>{displayCount(top3)} Donations</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {remainingDonors.length > 0 && (
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] overflow-hidden shadow-sm">
              <div className="p-4 sm:p-5 border-b border-[#E2DDD5] dark:border-[#232B33] flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#202A29] dark:text-[#F4F2ED]">
                  SZMC Donor Honour Roll (Ranks 4+)
                </h3>
                <span className="text-xs text-[#525E5C] dark:text-[#9BA6A3]">
                  Only verified donations count
                </span>
              </div>

              <div className="divide-y divide-[#E2DDD5] dark:divide-[#232B33]">
                {remainingDonors.map((donor, idx) => (
                  <div
                    key={donor.id}
                    onClick={() => onSelectDonor(donor)}
                    className="p-4 flex items-center justify-between gap-4 hover:bg-[#F7F5F1] dark:hover:bg-[#192029] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-7 text-center font-mono font-bold text-xs text-[#525E5C] dark:text-[#9BA6A3] tabular-nums shrink-0">
                        #{idx + 4}
                      </span>
                      <DonorAvatar
                        src={donor.avatarUrl}
                        name={donor.fullName}
                        className="w-10 h-10 rounded-xl text-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-semibold text-xs sm:text-sm text-[#202A29] dark:text-[#F4F2ED] hover:text-[#761D32] dark:hover:text-[#F4A5B5] transition-colors leading-snug break-words">
                          {donor.fullName}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-[#525E5C] dark:text-[#9BA6A3]">
                          <span className="truncate">{donor.batch}</span>
                          <span>•</span>
                          <span className="font-mono text-[#761D32] dark:text-[#F4A5B5] font-bold">
                            {donor.bloodGroup}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="font-semibold text-[#202A29] dark:text-[#F4F2ED] text-xs sm:text-sm tabular-nums">
                          {displayCount(donor)} Donations
                        </div>
                        <span className="text-[10px] text-[#234036] dark:text-[#A3D1BD] font-semibold">
                          ✓ Verified
                        </span>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-[#525E5C] dark:text-[#9BA6A3]" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* LIVE SZMC BLOOD RESERVE ANALYTICS */}
      <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] p-6 space-y-6 shadow-sm">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#761D32] dark:text-[#F4A5B5]" />
          <h2 className="font-display text-lg font-semibold text-[#202A29] dark:text-[#F4F2ED]">
            SZMC Live Blood Reserve Analytics
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#202A29] dark:text-[#F4F2ED]">
              Live Blood Group Distribution ({liveStats?.totalDonors ?? donors.length} Donors)
            </h3>
            <div className="space-y-2.5 text-xs">
              {computedDistribution.map((item) => (
                <div key={item.group} className="space-y-1">
                  <div className="flex justify-between text-[#202A29] dark:text-[#E2E6E4] text-[11px]">
                    <span className="font-semibold">
                      <span className="font-mono text-[#761D32] dark:text-[#F4A5B5]">{item.group}</span>
                      <span className="text-[#234036] dark:text-[#A3D1BD] font-medium ml-1.5 tabular-nums">
                        ({item.availableCount} available)
                      </span>
                    </span>
                    <span className="text-[#525E5C] dark:text-[#9BA6A3] tabular-nums">
                      {item.count} Donors ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-sm bg-[#E2DDD5] dark:bg-[#232B33] overflow-hidden">
                    <div
                      className="h-full bg-[#761D32] dark:bg-[#B92F45] transition-all"
                      style={{ width: `${Math.min(100, item.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#F7F5F1] dark:bg-[#0B0E11] border border-[#E2DDD5] dark:border-[#232B33] flex flex-col justify-between space-y-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#202A29] dark:text-[#F4F2ED] mb-2">
                Hospital Transfusion Fulfillment Rate
              </h3>
              <div className="font-display text-4xl font-semibold text-[#234036] dark:text-[#A3D1BD] tabular-nums">
                {fulfillmentRate}%
              </div>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] mt-1.5 leading-relaxed">
                {fulfilledRequests} out of {totalRequests} blood requests fulfilled through SZMC voluntary donors.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] space-y-2.5 text-xs text-[#202A29] dark:text-[#E2E6E4]">
              <div className="flex items-center justify-between">
                <span className="text-[#525E5C] dark:text-[#9BA6A3]">Total Verified Donations:</span>
                <span className="font-bold tabular-nums">{totalVerifiedDonations}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#525E5C] dark:text-[#9BA6A3]">Active Campus Donors:</span>
                <span className="font-bold text-[#234036] dark:text-[#A3D1BD] tabular-nums">
                  {availableDonorsCount} Available
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#525E5C] dark:text-[#9BA6A3]">Zero Commercialization:</span>
                <span className="font-bold text-[#761D32] dark:text-[#F4A5B5]">100% Non-remunerated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
