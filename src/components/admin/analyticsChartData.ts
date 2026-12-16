import type { BloodGroup, BloodRequest, DonationRecord, Donor } from '../../types';

export type ChartTimeRange = '6M' | '12M' | 'ALL';

export interface BloodRequestMonthlyPoint {
  monthKey: string;
  label: string;
  fullLabel: string;
  totalRequests: number;
  fulfilledRequests: number;
  openRequests: number;
  criticalRequests: number;
  unitsRequired: number;
}

export interface DonorGrowthPoint {
  monthKey: string;
  label: string;
  fullLabel: string;
  cumulativeDonors: number;
  verifiedDonors: number;
  newDonors: number;
  verifiedDonations: number;
}

export interface BloodGroupDemandStat {
  bloodGroup: BloodGroup;
  requests: number;
  units: number;
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface ParsedMonth {
  year: number;
  month: number; // 0-indexed (0..11)
  key: string; // YYYY-MM
}

function parseToMonth(dateStr?: string | null): ParsedMonth | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  const isoMatch = /^(\d{4})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    if (year >= 2000 && year <= 2100 && month >= 0 && month <= 11) {
      return {
        year,
        month,
        key: `${year}-${String(month + 1).padStart(2, '0')}`,
      };
    }
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  const year = parsed.getUTCFullYear();
  const month = parsed.getUTCMonth();
  return {
    year,
    month,
    key: `${year}-${String(month + 1).padStart(2, '0')}`,
  };
}

function monthIndex(year: number, month: number): number {
  return year * 12 + month;
}

function fromMonthIndex(idx: number): ParsedMonth {
  const year = Math.floor(idx / 12);
  const month = ((idx % 12) + 12) % 12;
  return {
    year,
    month,
    key: `${year}-${String(month + 1).padStart(2, '0')}`,
  };
}

function formatMonthLabel(year: number, month: number, includeYear: boolean): string {
  const shortYear = String(year).slice(-2);
  return includeYear ? `${MONTH_SHORT[month]} '${shortYear}` : MONTH_SHORT[month];
}

function formatFullMonthLabel(year: number, month: number): string {
  return `${MONTH_SHORT[month]} ${year}`;
}

function getCurrentMonth(): ParsedMonth {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  return {
    year,
    month,
    key: `${year}-${String(month + 1).padStart(2, '0')}`,
  };
}

function buildContiguousMonths(startIdx: number, endIdx: number): ParsedMonth[] {
  const safeStart = Math.min(startIdx, endIdx);
  const months: ParsedMonth[] = [];
  for (let i = safeStart; i <= endIdx; i++) {
    months.push(fromMonthIndex(i));
  }
  return months;
}

/**
 * Aggregates live BloodRequest records into monthly trend buckets for Recharts.
 * Uses createdAt (falling back to requiredDate) and anchors cleanly so real records
 * are always visible across 6M, 12M, and ALL timeframes.
 */
export function buildBloodRequestMonthlyTrend(
  requests: BloodRequest[],
  range: ChartTimeRange
): {
  series: BloodRequestMonthlyPoint[];
  totalInRange: number;
  fulfilledInRange: number;
  criticalInRange: number;
  unitsInRange: number;
  topBloodGroups: BloodGroupDemandStat[];
} {
  const current = getCurrentMonth();
  const currentIdx = monthIndex(current.year, current.month);

  const parsedEntries: Array<{ req: BloodRequest; m: ParsedMonth; idx: number }> = [];
  for (const req of requests) {
    const m = parseToMonth(req.createdAt) || parseToMonth(req.requiredDate) || current;
    parsedEntries.push({ req, m, idx: monthIndex(m.year, m.month) });
  }

  let latestIdx = currentIdx;
  let earliestIdx = currentIdx - 5;

  if (parsedEntries.length > 0) {
    const maxDataIdx = Math.max(...parsedEntries.map((e) => e.idx));
    const minDataIdx = Math.min(...parsedEntries.map((e) => e.idx));

    // Anchor end to current month unless all requests are older than 6 months or scheduled in the future
    if (maxDataIdx > currentIdx) {
      latestIdx = maxDataIdx;
    } else if (currentIdx - maxDataIdx >= 6 && range !== 'ALL') {
      latestIdx = maxDataIdx;
    }

    earliestIdx = minDataIdx;
  }

  let startIdx: number;
  if (range === '6M') {
    startIdx = latestIdx - 5;
  } else if (range === '12M') {
    startIdx = latestIdx - 11;
  } else {
    // ALL: span from earliest request (at least 6 months, capped at last 24 months for legible monthly bars)
    const spanStart = Math.min(earliestIdx, latestIdx - 5);
    startIdx = Math.max(spanStart, latestIdx - 23);
  }

  const months = buildContiguousMonths(startIdx, latestIdx);
  const includeYear = months.length > 8 || months[0].year !== months[months.length - 1].year;

  const bucketMap = new Map<string, BloodRequestMonthlyPoint>();
  for (const m of months) {
    bucketMap.set(m.key, {
      monthKey: m.key,
      label: formatMonthLabel(m.year, m.month, includeYear),
      fullLabel: formatFullMonthLabel(m.year, m.month),
      totalRequests: 0,
      fulfilledRequests: 0,
      openRequests: 0,
      criticalRequests: 0,
      unitsRequired: 0,
    });
  }

  const groupMap = new Map<BloodGroup, BloodGroupDemandStat>();
  let totalInRange = 0;
  let fulfilledInRange = 0;
  let criticalInRange = 0;
  let unitsInRange = 0;

  for (const { req, m } of parsedEntries) {
    const bucket = bucketMap.get(m.key);
    if (!bucket) continue;

    const units = Math.max(1, Number(req.unitsRequired) || 1);
    const isFulfilled = req.status === 'fulfilled';
    const isOpen = !['fulfilled', 'rejected', 'expired'].includes(req.status);
    const isCriticalOrUrgent = req.urgency === 'critical' || req.urgency === 'urgent';

    bucket.totalRequests += 1;
    if (isFulfilled) bucket.fulfilledRequests += 1;
    if (isOpen) bucket.openRequests += 1;
    if (isCriticalOrUrgent) bucket.criticalRequests += 1;
    bucket.unitsRequired += units;

    totalInRange += 1;
    if (isFulfilled) fulfilledInRange += 1;
    if (isCriticalOrUrgent) criticalInRange += 1;
    unitsInRange += units;

    const prevGroup = groupMap.get(req.bloodGroup) || {
      bloodGroup: req.bloodGroup,
      requests: 0,
      units: 0,
    };
    prevGroup.requests += 1;
    prevGroup.units += units;
    groupMap.set(req.bloodGroup, prevGroup);
  }

  const topBloodGroups = Array.from(groupMap.values())
    .sort((a, b) => b.requests - a.requests || b.units - a.units)
    .slice(0, 5);

  return {
    series: months.map((m) => bucketMap.get(m.key)!),
    totalInRange,
    fulfilledInRange,
    criticalInRange,
    unitsInRange,
    topBloodGroups,
  };
}

/**
 * Aggregates live Donor registration & Donation verification timelines into cumulative
 * growth curves + monthly signup velocity for Recharts.
 */
export function buildDonorGrowthSeries(
  donors: Donor[],
  allDonations: DonationRecord[],
  range: ChartTimeRange
): {
  series: DonorGrowthPoint[];
  newDonorsInRange: number;
  growthPercent: number;
  latestCumulative: number;
  latestVerified: number;
} {
  const current = getCurrentMonth();
  const currentIdx = monthIndex(current.year, current.month);

  const parsedDonors = donors.map((donor) => {
    const m = parseToMonth(donor.joinedDate) || current;
    return { donor, m, idx: monthIndex(m.year, m.month) };
  });

  const parsedDonations = allDonations
    .filter((d) => d.status === 'verified')
    .map((donation) => {
      const m = parseToMonth(donation.date) || current;
      return { donation, m, idx: monthIndex(m.year, m.month) };
    });

  let latestIdx = currentIdx;
  let earliestIdx = currentIdx - 5;

  const allIndices = [
    ...parsedDonors.map((d) => d.idx),
    ...parsedDonations.map((d) => d.idx),
  ];

  if (allIndices.length > 0) {
    const maxDataIdx = Math.max(...allIndices);
    const minDataIdx = Math.min(...allIndices);
    if (maxDataIdx > currentIdx) {
      latestIdx = maxDataIdx;
    } else if (currentIdx - maxDataIdx >= 6 && range !== 'ALL') {
      latestIdx = maxDataIdx;
    }
    earliestIdx = minDataIdx;
  }

  // If ALL spans more than 24 months, sample by quarter-end or cap cleanly while preserving cumulative accuracy
  if (range === 'ALL' && latestIdx - earliestIdx > 23) {
    const step = Math.ceil((latestIdx - earliestIdx + 1) / 14);
    const checkpoints: number[] = [];
    for (let idx = earliestIdx; idx < latestIdx; idx += step) {
      checkpoints.push(idx);
    }
    if (checkpoints[checkpoints.length - 1] !== latestIdx) {
      checkpoints.push(latestIdx);
    }

    let prevCheckpointIdx = -Infinity;
    const series: DonorGrowthPoint[] = checkpoints.map((cpIdx) => {
      const m = fromMonthIndex(cpIdx);
      const cumulativeDonors = parsedDonors.filter((d) => d.idx <= cpIdx).length;
      const verifiedDonors = parsedDonors.filter(
        (d) => d.idx <= cpIdx && d.donor.isVerifiedDonor
      ).length;
      const newDonors = parsedDonors.filter(
        (d) => d.idx > prevCheckpointIdx && d.idx <= cpIdx
      ).length;
      const verifiedDonations = parsedDonations.filter(
        (d) => d.idx > prevCheckpointIdx && d.idx <= cpIdx
      ).length;
      prevCheckpointIdx = cpIdx;

      return {
        monthKey: m.key,
        label: formatMonthLabel(m.year, m.month, true),
        fullLabel: formatFullMonthLabel(m.year, m.month),
        cumulativeDonors,
        verifiedDonors,
        newDonors,
        verifiedDonations,
      };
    });

    const firstTotal = series[0]?.cumulativeDonors ?? 0;
    const latestCumulative = series[series.length - 1]?.cumulativeDonors ?? donors.length;
    const latestVerified =
      series[series.length - 1]?.verifiedDonors ??
      donors.filter((d) => d.isVerifiedDonor).length;
    const newDonorsInRange = donors.length;
    const growthPercent =
      firstTotal > 0
        ? Math.round(((latestCumulative - firstTotal) / firstTotal) * 100)
        : latestCumulative > 0
        ? 100
        : 0;

    return {
      series,
      newDonorsInRange,
      growthPercent,
      latestCumulative,
      latestVerified,
    };
  }

  let startIdx: number;
  if (range === '6M') {
    startIdx = latestIdx - 5;
  } else if (range === '12M') {
    startIdx = latestIdx - 11;
  } else {
    startIdx = Math.min(earliestIdx, latestIdx - 5);
  }

  const months = buildContiguousMonths(startIdx, latestIdx);
  const includeYear = months.length > 8 || months[0].year !== months[months.length - 1].year;

  let runningDonors = parsedDonors.filter((d) => d.idx < startIdx).length;
  let runningVerified = parsedDonors.filter(
    (d) => d.idx < startIdx && d.donor.isVerifiedDonor
  ).length;
  const baselineBeforeWindow = runningDonors;

  const donorsByMonth = new Map<string, { total: number; verified: number }>();
  for (const { donor, m, idx } of parsedDonors) {
    if (idx < startIdx || idx > latestIdx) continue;
    const entry = donorsByMonth.get(m.key) || { total: 0, verified: 0 };
    entry.total += 1;
    if (donor.isVerifiedDonor) entry.verified += 1;
    donorsByMonth.set(m.key, entry);
  }

  const donationsByMonth = new Map<string, number>();
  for (const { m, idx } of parsedDonations) {
    if (idx < startIdx || idx > latestIdx) continue;
    donationsByMonth.set(m.key, (donationsByMonth.get(m.key) || 0) + 1);
  }

  let newDonorsInRange = 0;
  const series: DonorGrowthPoint[] = months.map((m) => {
    const added = donorsByMonth.get(m.key) || { total: 0, verified: 0 };
    runningDonors += added.total;
    runningVerified += added.verified;
    newDonorsInRange += added.total;

    return {
      monthKey: m.key,
      label: formatMonthLabel(m.year, m.month, includeYear),
      fullLabel: formatFullMonthLabel(m.year, m.month),
      cumulativeDonors: runningDonors,
      verifiedDonors: runningVerified,
      newDonors: added.total,
      verifiedDonations: donationsByMonth.get(m.key) || 0,
    };
  });

  const latestCumulative = series[series.length - 1]?.cumulativeDonors ?? donors.length;
  const latestVerified =
    series[series.length - 1]?.verifiedDonors ??
    donors.filter((d) => d.isVerifiedDonor).length;

  const growthPercent =
    baselineBeforeWindow > 0
      ? Math.round((newDonorsInRange / baselineBeforeWindow) * 100)
      : newDonorsInRange > 0
      ? 100
      : 0;

  return {
    series,
    newDonorsInRange,
    growthPercent,
    latestCumulative,
    latestVerified,
  };
}
