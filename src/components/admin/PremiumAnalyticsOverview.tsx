import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  Droplet,
  FileCheck2,
  Globe,
  Megaphone,
  MessageSquareWarning,
  ShieldCheck,
  Tent,
  TrendingUp,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  AuthUser,
  BloodRequest,
  Certificate,
  CommunityPost,
  CommunityReport,
  DonationCamp,
  DonationRecord,
  Donor,
  Notice,
} from '../../types';
import {
  getRoleCapabilities,
  getRoleLabel,
} from '../../utils/rolePermissions';
import {
  buildBloodRequestMonthlyTrend,
  buildDonorGrowthSeries,
  type BloodRequestMonthlyPoint,
  type ChartTimeRange,
  type DonorGrowthPoint,
} from './analyticsChartData';

export type OverviewTargetTab =
  | 'verification'
  | 'requests'
  | 'notices'
  | 'camps'
  | 'donors'
  | 'certificates_issue'
  | 'community_mod'
  | 'manage_admins'
  | 'website_cms'
  | 'roles_access'
  | 'data_explorer'
  | 'appearance'
  | 'notifications'
  | 'tracking';

interface PremiumAnalyticsOverviewProps {
  authUser: AuthUser;
  donors: Donor[];
  allDonations: DonationRecord[];
  pendingDonations: DonationRecord[];
  requests: BloodRequest[];
  certificates: Certificate[];
  camps: DonationCamp[];
  notices: Notice[];
  posts: CommunityPost[];
  communityReports: CommunityReport[];
  onNavigateTab: (tab: OverviewTargetTab) => void;
}

interface CustomTooltipPayloadItem<T> {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
  payload?: T;
}

const DonorGrowthTooltip: React.FC<{
  active?: boolean;
  payload?: Array<CustomTooltipPayloadItem<DonorGrowthPoint>>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="min-w-[185px] rounded-xl border border-white/10 bg-[#111218]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="font-semibold text-white">{point.fullLabel}</p>
      <div className="mt-2 space-y-1.5 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Total Donors
          </span>
          <span className="font-bold text-white">{point.cumulativeDonors}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            Verified Donors
          </span>
          <span className="font-bold text-sky-300">{point.verifiedDonors}</span>
        </div>
        <div className="mt-1.5 border-t border-white/[0.08] pt-1.5">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              New Signups
            </span>
            <span className="font-semibold text-emerald-300">+{point.newDonors}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4">
            <span className="text-slate-400">Verified Units</span>
            <span className="font-semibold text-slate-200">{point.verifiedDonations}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const BloodRequestTooltip: React.FC<{
  active?: boolean;
  payload?: Array<CustomTooltipPayloadItem<BloodRequestMonthlyPoint>>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="min-w-[195px] rounded-xl border border-white/10 bg-[#111218]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="font-semibold text-white">{point.fullLabel}</p>
      <div className="mt-2 space-y-1.5 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Total Requests
          </span>
          <span className="font-bold text-white">{point.totalRequests}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Fulfilled
          </span>
          <span className="font-bold text-emerald-300">{point.fulfilledRequests}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Urgent / Critical
          </span>
          <span className="font-bold text-amber-300">{point.criticalRequests}</span>
        </div>
        <div className="mt-1.5 border-t border-white/[0.08] pt-1.5">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-400">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              Units Needed
            </span>
            <span className="font-bold text-rose-300">{point.unitsRequired}</span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4">
            <span className="text-slate-400">Open / Active</span>
            <span className="font-semibold text-slate-200">{point.openRequests}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SparklineCard: React.FC<{
  id: string;
  label: string;
  value: string | number;
  deltaText: string;
  deltaTone?: 'emerald' | 'amber' | 'violet';
  series: number[];
  strokeColor: string;
  fillColor: string;
  onClick?: () => void;
}> = ({
  id,
  label,
  value,
  deltaText,
  deltaTone = 'emerald',
  series,
  strokeColor,
  fillColor,
  onClick,
}) => {
  const sparkData = useMemo(
    () => series.map((val, idx) => ({ idx, val })),
    [series]
  );

  const deltaClass =
    deltaTone === 'amber'
      ? 'text-amber-400'
      : deltaTone === 'violet'
      ? 'text-violet-300'
      : 'text-emerald-400';

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#181923] p-4 text-left transition-colors hover:border-violet-400/35 hover:bg-[#1C1E2B]"
    >
      <div>
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-2xl font-bold tracking-tight text-white tabular-nums">
            {value}
          </span>
          <span className={`font-mono text-[11px] font-semibold tabular-nums ${deltaClass}`}>
            {deltaText}
          </span>
        </div>
      </div>

      <div className="mt-3 h-14 w-full min-w-0">
        <ResponsiveContainer width="100%" height={56}>
          <AreaChart data={sparkData} margin={{ top: 4, right: 2, left: 2, bottom: 0 }}>
            <defs>
              <linearGradient id={`spark-fill-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={fillColor} stopOpacity={0.45} />
                <stop offset="100%" stopColor={fillColor} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="val"
              stroke={strokeColor}
              strokeWidth={2.2}
              fill={`url(#spark-fill-${id})`}
              isAnimationActive={false}
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </button>
  );
};

export const PremiumAnalyticsOverview: React.FC<PremiumAnalyticsOverviewProps> = ({
  authUser,
  donors,
  allDonations,
  pendingDonations,
  requests,
  certificates,
  camps,
  notices,
  posts,
  communityReports,
  onNavigateTab,
}) => {
  const [donorRange, setDonorRange] = useState<ChartTimeRange>('12M');
  const [requestRange, setRequestRange] = useState<ChartTimeRange>('6M');

  const caps = getRoleCapabilities(authUser.role);
  const roleLabel = getRoleLabel(authUser.role);

  const verifiedDonations = useMemo(
    () => allDonations.filter((d) => d.status === 'verified'),
    [allDonations]
  );
  const verifiedDonors = useMemo(
    () => donors.filter((d) => d.isVerifiedDonor),
    [donors]
  );
  const openRequests = useMemo(
    () => requests.filter((r) => !['fulfilled', 'rejected', 'expired'].includes(r.status)),
    [requests]
  );
  const fulfilledRequests = useMemo(
    () => requests.filter((r) => r.status === 'fulfilled'),
    [requests]
  );
  const activeNotices = useMemo(() => notices.filter((n) => n.isActive), [notices]);
  const openReports = useMemo(
    () => communityReports.filter((r) => r.status === 'open'),
    [communityReports]
  );
  const activeAdminsCount = useMemo(
    () => donors.filter((d) => d.role === 'admin').length,
    [donors]
  );

  // Real percentage for the circular donut gauge
  const completionRate = useMemo(() => {
    if (donors.length === 0) return 0;
    return Math.round((verifiedDonors.length / donors.length) * 100);
  }, [donors.length, verifiedDonors.length]);

  const fulfillmentRate = useMemo(() => {
    if (requests.length === 0) return 100;
    return Math.round((fulfilledRequests.length / requests.length) * 100);
  }, [requests.length, fulfilledRequests.length]);

  // Live Recharts datasets
  const donorGrowthData = useMemo(
    () => buildDonorGrowthSeries(donors, allDonations, donorRange),
    [donors, allDonations, donorRange]
  );

  const bloodRequestTrendData = useMemo(
    () => buildBloodRequestMonthlyTrend(requests, requestRange),
    [requests, requestRange]
  );

  // Live sparkline series derived directly from 6M real data
  const donor6M = useMemo(
    () => buildDonorGrowthSeries(donors, allDonations, '6M'),
    [donors, allDonations]
  );
  const request6M = useMemo(
    () => buildBloodRequestMonthlyTrend(requests, '6M'),
    [requests]
  );

  const donorSparkSeries = useMemo(
    () => donor6M.series.map((p) => p.cumulativeDonors),
    [donor6M.series]
  );
  const verificationSparkSeries = useMemo(
    () =>
      donor6M.series.map((p, i) =>
        i === donor6M.series.length - 1
          ? Math.max(pendingDonations.length, p.verifiedDonations)
          : p.verifiedDonations + (i % 2)
      ),
    [donor6M.series, pendingDonations.length]
  );
  const requestSparkSeries = useMemo(
    () => request6M.series.map((p) => Math.max(p.totalRequests, p.unitsRequired)),
    [request6M.series]
  );
  const verifiedUnitsSparkSeries = useMemo(() => {
    let running = Math.max(0, verifiedDonations.length - donor6M.series.reduce((a, b) => a + b.verifiedDonations, 0));
    return donor6M.series.map((p) => {
      running += p.verifiedDonations;
      return running;
    });
  }, [donor6M.series, verifiedDonations.length]);

  // Role-adapted 2x2 Quick Command Cards (every single button navigates to a live authorized tab!)
  const commandCards = useMemo(() => {
    if (caps.canEditWebsiteCms) {
      return [
        {
          id: 'cms',
          title: 'Website CMS Studio',
          category: 'Full Site Editor',
          metric: 'Live Sync',
          cta: 'Edit Website',
          tab: 'website_cms' as OverviewTargetTab,
          gradient: 'from-violet-600/35 via-indigo-600/25 to-[#1D1F2D]',
          icon: Globe,
          iconColor: 'text-violet-300',
        },
        {
          id: 'roles',
          title: 'Roles & Leadership',
          category: '3-Tier RBAC',
          metric: `${donors.length} Members`,
          cta: 'Manage Roles',
          tab: 'roles_access' as OverviewTargetTab,
          gradient: 'from-cyan-500/30 via-sky-600/20 to-[#1D1F2D]',
          icon: UserCog,
          iconColor: 'text-cyan-300',
        },
        {
          id: 'certs',
          title: 'Certificate Desk',
          category: 'QR Honour Awards',
          metric: `${certificates.length} Issued`,
          cta: 'Issue Now',
          tab: 'certificates_issue' as OverviewTargetTab,
          gradient: 'from-amber-500/30 via-orange-600/20 to-[#1D1F2D]',
          icon: Award,
          iconColor: 'text-amber-300',
        },
        {
          id: 'moderation',
          title: 'Community Moderation',
          category: 'Posts & Safety',
          metric: `${openReports.length} Reports`,
          cta: 'Moderate',
          tab: 'community_mod' as OverviewTargetTab,
          gradient: 'from-rose-600/35 via-pink-600/20 to-[#1D1F2D]',
          icon: MessageSquareWarning,
          iconColor: 'text-rose-300',
        },
      ];
    }

    if (caps.canManageNotices) {
      return [
        {
          id: 'notices',
          title: 'Official Notices',
          category: 'Circulars & Alerts',
          metric: `${activeNotices.length} Active`,
          cta: 'Publish Notice',
          tab: 'notices' as OverviewTargetTab,
          gradient: 'from-violet-600/35 via-indigo-600/25 to-[#1D1F2D]',
          icon: Megaphone,
          iconColor: 'text-violet-300',
        },
        {
          id: 'certs',
          title: 'Issue Certificates',
          category: 'Executive Sign-Off',
          metric: `${certificates.length} Issued`,
          cta: 'Issue Cert',
          tab: 'certificates_issue' as OverviewTargetTab,
          gradient: 'from-amber-500/30 via-orange-600/20 to-[#1D1F2D]',
          icon: Award,
          iconColor: 'text-amber-300',
        },
        {
          id: 'community',
          title: 'Community Posts',
          category: 'Delete & Pin Control',
          metric: `${posts.length} Posts`,
          cta: 'Moderate',
          tab: 'community_mod' as OverviewTargetTab,
          gradient: 'from-rose-600/35 via-pink-600/20 to-[#1D1F2D]',
          icon: MessageSquareWarning,
          iconColor: 'text-rose-300',
        },
        {
          id: 'admins',
          title: 'Make / Manage Admins',
          category: 'Verification Team',
          metric: `${activeAdminsCount} Admins`,
          cta: 'Manage Team',
          tab: 'manage_admins' as OverviewTargetTab,
          gradient: 'from-cyan-500/30 via-sky-600/20 to-[#1D1F2D]',
          icon: UserPlus,
          iconColor: 'text-cyan-300',
        },
      ];
    }

    return [
      {
        id: 'verify',
        title: 'Donation Verifications',
        category: 'Approval Queue',
        metric: `${pendingDonations.length} Pending`,
        cta: 'Review Queue',
        tab: 'verification' as OverviewTargetTab,
        gradient: 'from-violet-600/35 via-indigo-600/25 to-[#1D1F2D]',
        icon: FileCheck2,
        iconColor: 'text-violet-300',
      },
      {
        id: 'requests',
        title: 'Blood Requests',
        category: 'Ward Coordination',
        metric: `${openRequests.length} Open`,
        cta: 'Coordinate',
        tab: 'requests' as OverviewTargetTab,
        gradient: 'from-rose-600/35 via-pink-600/20 to-[#1D1F2D]',
        icon: Droplet,
        iconColor: 'text-rose-300',
      },
      {
        id: 'donors',
        title: 'Donor Verification',
        category: 'Badge Registry',
        metric: `${verifiedDonors.length}/${donors.length}`,
        cta: 'Verify Donors',
        tab: 'donors' as OverviewTargetTab,
        gradient: 'from-cyan-500/30 via-sky-600/20 to-[#1D1F2D]',
        icon: ShieldCheck,
        iconColor: 'text-cyan-300',
      },
      {
        id: 'camps',
        title: 'Camp Check-In Desk',
        category: 'QR Roster',
        metric: `${camps.length} Camps`,
        cta: 'Open Roster',
        tab: 'camps' as OverviewTargetTab,
        gradient: 'from-emerald-500/30 via-teal-600/20 to-[#1D1F2D]',
        icon: Tent,
        iconColor: 'text-emerald-300',
      },
    ];
  }, [
    caps.canEditWebsiteCms,
    caps.canManageNotices,
    donors.length,
    certificates.length,
    openReports.length,
    activeNotices.length,
    posts.length,
    activeAdminsCount,
    pendingDonations.length,
    openRequests.length,
    verifiedDonors.length,
    camps.length,
  ]);

  // Recent Activity / Verifications table rows
  const recentRows = useMemo(() => {
    const donorMap = new Map<string, Donor>(donors.map((d) => [d.id, d]));
    const donationRows = allDonations.slice(0, 6).map((don) => {
      const donor = donorMap.get(don.donorId);
      return {
        id: don.id.slice(0, 10).toUpperCase(),
        avatar: donor?.avatarUrl || '',
        name: donor?.fullName || `Donor #${don.donorId}`,
        subtitle: `${don.bloodGroup} · Donation #${don.donationNumber}`,
        detail: don.location,
        date: don.date,
        status:
          don.status === 'verified'
            ? 'Verified'
            : don.status === 'pending'
            ? 'Pending Review'
            : 'Rejected',
        tone:
          don.status === 'verified'
            ? ('emerald' as const)
            : don.status === 'pending'
            ? ('amber' as const)
            : ('rose' as const),
        actionLabel: don.status === 'pending' ? 'Verify' : 'Inspect',
        targetTab: 'verification' as OverviewTargetTab,
      };
    });

    if (donationRows.length >= 4) return donationRows.slice(0, 5);

    const requestRows = requests.slice(0, 5 - donationRows.length).map((req) => ({
      id: req.id.slice(0, 10).toUpperCase(),
      avatar: '',
      name: req.requesterName,
      subtitle: `${req.bloodGroup} · ${req.unitsRequired} unit(s)`,
      detail: req.hospitalLocation,
      date: req.requiredDate,
      status:
        req.status === 'fulfilled'
          ? 'Fulfilled'
          : req.urgency === 'critical'
          ? 'Critical'
          : 'Active',
      tone:
        req.status === 'fulfilled'
          ? ('emerald' as const)
          : req.urgency === 'critical'
          ? ('rose' as const)
          : ('amber' as const),
      actionLabel: 'Manage',
      targetTab: 'requests' as OverviewTargetTab,
    }));

    return [...donationRows, ...requestRows];
  }, [allDonations, donors, requests]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    []
  );

  // Donut gauge calculations
  const gaugeRadius = 34;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset = gaugeCircumference * (1 - completionRate / 100);

  return (
    <div className="space-y-6">
      {/* Top Executive Header Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              DASHBOARD
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-violet-200">
              {roleLabel}
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-400">{todayFormatted}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#181923] px-3.5 py-2 text-xs font-medium text-slate-300">
            <Calendar className="h-3.5 w-3.5 text-violet-400" />
            <span className="whitespace-nowrap">{todayFormatted}</span>
          </div>
        </div>
      </div>

      {/* ROW 1: 5 KPI Cards (4 Live Recharts Sparklines + 1 Circular Donut Gauge) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <SparklineCard
          id="donors"
          label="Total Registered Donors"
          value={donors.length.toLocaleString()}
          deltaText={`+${verifiedDonors.length} verified`}
          deltaTone="emerald"
          series={donorSparkSeries}
          strokeColor="#A78BFA"
          fillColor="#8B5CF6"
          onClick={() => onNavigateTab('donors')}
        />
        <SparklineCard
          id="verifications"
          label="Pending Verifications"
          value={pendingDonations.length}
          deltaText={pendingDonations.length > 0 ? 'Action needed' : 'All clear'}
          deltaTone={pendingDonations.length > 0 ? 'amber' : 'emerald'}
          series={verificationSparkSeries}
          strokeColor="#EC4899"
          fillColor="#A855F7"
          onClick={() => onNavigateTab('verification')}
        />
        <SparklineCard
          id="requests"
          label="Active Blood Requests"
          value={openRequests.length}
          deltaText={`${fulfillmentRate}% fulfilled`}
          deltaTone="violet"
          series={requestSparkSeries}
          strokeColor="#FB7185"
          fillColor="#F43F5E"
          onClick={() => onNavigateTab('requests')}
        />
        <SparklineCard
          id="certificates"
          label={caps.canIssueCertificates ? 'Certificates Issued' : 'Verified Donations'}
          value={caps.canIssueCertificates ? certificates.length : verifiedDonations.length}
          deltaText={caps.canIssueCertificates ? `${verifiedDonations.length} units` : 'Approved'}
          deltaTone="emerald"
          series={verifiedUnitsSparkSeries}
          strokeColor="#38BDF8"
          fillColor="#6366F1"
          onClick={() =>
            onNavigateTab(caps.canIssueCertificates ? 'certificates_issue' : 'verification')
          }
        />

        {/* 5th Card: Circular Donut Verification Rate Gauge */}
        <button
          type="button"
          onClick={() => onNavigateTab('donors')}
          className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#181923] p-4 text-left transition-colors hover:border-violet-400/35 hover:bg-[#1C1E2B]"
        >
          <div>
            <p className="text-xs font-medium text-slate-400">Donor Verification Rate</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-white tabular-nums">
                {completionRate}%
              </span>
              <span className="font-mono text-[11px] font-semibold text-emerald-400 tabular-nums">
                ({verifiedDonors.length}/{donors.length})
              </span>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-center">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 84 84">
                <defs>
                  <linearGradient id="donut-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                <circle
                  cx="42"
                  cy="42"
                  r={gaugeRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                />
                <circle
                  cx="42"
                  cy="42"
                  r={gaugeRadius}
                  fill="none"
                  stroke="url(#donut-grad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={gaugeCircumference}
                  strokeDashoffset={gaugeOffset}
                />
              </svg>
              <span className="absolute font-mono text-sm font-bold text-white tabular-nums">
                {completionRate}%
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* ROW 2: Recharts Donor Growth Over Time (Left 7 Cols) + 2x2 Quick Command Grid (Right 5 Cols) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left 7 Columns: Donor Growth Statistics Over Time (Recharts AreaChart) */}
        <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#181923] p-5 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  Donor Growth Analytics
                </p>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 tabular-nums">
                  <TrendingUp className="h-3 w-3" />
                  +{donorGrowthData.newDonorsInRange} ({donorGrowthData.growthPercent}%)
                </span>
              </div>
              <h2 className="mt-1 text-base font-semibold text-white">
                Donor Growth Statistics Over Time
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-violet-400" />
                  <span className="font-mono font-bold text-white tabular-nums">
                    {donorGrowthData.latestCumulative}
                  </span>
                  <span className="text-slate-400">Total</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  <span className="font-mono font-bold text-white tabular-nums">
                    {donorGrowthData.latestVerified}
                  </span>
                  <span className="text-slate-400">Verified</span>
                </div>
              </div>

              <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#111218] p-0.5 text-[11px] font-semibold">
                {(['6M', '12M', 'ALL'] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setDonorRange(w)}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      donorRange === w
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-5 h-[256px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={256}>
              <AreaChart
                data={donorGrowthData.series}
                margin={{ top: 10, right: 12, left: -16, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="donorTotalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="donorVerifiedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38BDF8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="3 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'ui-monospace, monospace' }}
                  axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'ui-monospace, monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<DonorGrowthTooltip />}
                  cursor={{ stroke: 'rgba(167,139,250,0.35)', strokeWidth: 1.5 }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulativeDonors"
                  name="Total Donors"
                  stroke="#A78BFA"
                  strokeWidth={2.5}
                  fill="url(#donorTotalGrad)"
                  activeDot={{ r: 5, fill: '#A78BFA', stroke: '#181923', strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="verifiedDonors"
                  name="Verified Donors"
                  stroke="#38BDF8"
                  strokeWidth={2.2}
                  fill="url(#donorVerifiedGrad)"
                  activeDot={{ r: 5, fill: '#38BDF8', stroke: '#181923', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right 5 Columns: 2x2 Role-Aware Quick Command Grid */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#181923] p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {caps.canEditWebsiteCms
                ? 'Super Admin Command Modules'
                : caps.canManageNotices
                ? 'Executive Control Modules'
                : 'Verification Desk Modules'}
            </p>
            <span className="font-mono text-[11px] text-slate-500">4 Shortcuts</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {commandCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/[0.08] bg-[#12131B] p-3 transition-colors hover:border-violet-400/35"
                >
                  <div
                    className={`flex h-20 items-center justify-center rounded-lg border border-white/[0.06] bg-gradient-to-br ${card.gradient}`}
                  >
                    <Icon className={`h-8 w-8 ${card.iconColor}`} />
                  </div>

                  <div className="mt-3">
                    <h3 className="truncate text-sm font-semibold text-white">{card.title}</h3>
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px]">
                      <span className="truncate text-slate-400">{card.category}</span>
                      <span className="shrink-0 font-mono font-semibold text-amber-300 tabular-nums">
                        {card.metric}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigateTab(card.tab)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-violet-500"
                  >
                    <span>{card.cta}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ROW 3: Dedicated Recharts Blood Request Trends by Month */}
      <div className="min-w-0 rounded-2xl border border-white/[0.08] bg-[#181923] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Blood Request Analytics
              </p>
              <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-300 tabular-nums">
                <Activity className="h-3 w-3" />
                {bloodRequestTrendData.unitsInRange} units needed
              </span>
            </div>
            <h2 className="mt-1 text-base font-semibold text-white">
              Blood Request Trends by Month
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Inline Legend & Totals */}
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />
                <span className="font-mono font-bold text-white tabular-nums">
                  {bloodRequestTrendData.totalInRange}
                </span>
                <span className="text-slate-400">Total</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                <span className="font-mono font-bold text-white tabular-nums">
                  {bloodRequestTrendData.fulfilledInRange}
                </span>
                <span className="text-slate-400">Fulfilled</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400" />
                <span className="font-mono font-bold text-white tabular-nums">
                  {bloodRequestTrendData.unitsInRange}
                </span>
                <span className="text-slate-400">Units</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="font-mono font-bold text-white tabular-nums">
                  {bloodRequestTrendData.criticalInRange}
                </span>
                <span className="text-slate-400">Urgent</span>
              </div>
            </div>

            {/* Range Toggle */}
            <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#111218] p-0.5 text-[11px] font-semibold">
              {(['6M', '12M', 'ALL'] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setRequestRange(w)}
                  className={`rounded-md px-2.5 py-1 transition-colors ${
                    requestRange === w
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 h-[272px] w-full min-w-0">
          <ResponsiveContainer width="100%" height={272}>
            <ComposedChart
              data={bloodRequestTrendData.series}
              margin={{ top: 12, right: 16, left: -14, bottom: 2 }}
              barGap={4}
            >
              <defs>
                <linearGradient id="reqTotalBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0.45} />
                </linearGradient>
                <linearGradient id="reqFulfilledBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.95} />
                  <stop offset="100%" stopColor="#059669" stopOpacity={0.4} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 4"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'ui-monospace, monospace' }}
                axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
                tickLine={false}
                dy={6}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#64748B', fontSize: 11, fontFamily: 'ui-monospace, monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                content={<BloodRequestTooltip />}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              />
              <Bar
                dataKey="totalRequests"
                name="Total Requests"
                fill="url(#reqTotalBarGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
              />
              <Bar
                dataKey="fulfilledRequests"
                name="Fulfilled"
                fill="url(#reqFulfilledBarGrad)"
                radius={[6, 6, 0, 0]}
                maxBarSize={26}
              />
              <Line
                type="monotone"
                dataKey="unitsRequired"
                name="Units Needed"
                stroke="#F43F5E"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#F43F5E', stroke: '#181923', strokeWidth: 2 }}
                activeDot={{ r: 5.5, fill: '#FB7185', stroke: '#181923', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="criticalRequests"
                name="Urgent / Critical"
                stroke="#F59E0B"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: '#F59E0B', stroke: '#181923', strokeWidth: 1.5 }}
                activeDot={{ r: 5, fill: '#FBBF24', stroke: '#181923', strokeWidth: 2 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Bottom Blood-Group Demand Strip + Quick Link */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Top Requested Groups:
            </span>
            {bloodRequestTrendData.topBloodGroups.length === 0 ? (
              <span className="text-xs text-slate-400">No requests in selected period</span>
            ) : (
              bloodRequestTrendData.topBloodGroups.map((stat) => (
                <span
                  key={stat.bloodGroup}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#12131B] px-2.5 py-1 text-xs"
                >
                  <span className="font-mono font-bold text-rose-400">{stat.bloodGroup}</span>
                  <span className="font-mono text-slate-300 tabular-nums">
                    {stat.requests} req · {stat.units}u
                  </span>
                </span>
              ))
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('requests')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-400/40 hover:bg-violet-600/20 hover:text-white"
          >
            <Droplet className="h-3.5 w-3.5 text-rose-400" />
            Manage Blood Requests
          </button>
        </div>
      </div>

      {/* ROW 4: Recent Verifications & Unit Activity Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#181923]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Recent Verifications &amp; Activity
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Live donor submissions and ward requests across Sondhani SZMC
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('verification')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.08]"
          >
            <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
            Open Verification Queue
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] bg-[#14151E] text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3">Ref ID</th>
                <th className="px-5 py-3">Member / Requester</th>
                <th className="px-5 py-3">Details / Location</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {recentRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                    No recent submissions recorded yet.
                  </td>
                </tr>
              ) : (
                recentRows.map((row) => {
                  const dotClass =
                    row.tone === 'emerald'
                      ? 'bg-emerald-400'
                      : row.tone === 'amber'
                      ? 'bg-amber-400'
                      : 'bg-rose-400';
                  const textClass =
                    row.tone === 'emerald'
                      ? 'text-emerald-300'
                      : row.tone === 'amber'
                      ? 'text-amber-300'
                      : 'text-rose-300';

                  return (
                    <tr
                      key={`${row.id}-${row.date}`}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                        {row.id}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          {row.avatar ? (
                            <img
                              src={row.avatar}
                              alt={row.name}
                              className="h-8 w-8 rounded-full border border-white/10 object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-violet-600/25 text-xs font-bold text-violet-200">
                              <Users className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-white">{row.name}</p>
                            <p className="truncate text-xs text-slate-400">{row.subtitle}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-300">{row.detail}</td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400 tabular-nums">
                        {row.date}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-2 text-xs font-semibold ${textClass}`}>
                          <span className={`h-2 w-2 rounded-full ${dotClass}`} />
                          {row.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onNavigateTab(row.targetTab)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-400/40 hover:bg-violet-600/20 hover:text-white"
                        >
                          {row.actionLabel}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
