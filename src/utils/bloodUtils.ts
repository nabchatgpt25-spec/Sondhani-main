import type { BloodGroup } from '../types.ts';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Blood compatibility matrix: Can donor give to recipient?
export const isBloodCompatible = (donor: BloodGroup, recipient: BloodGroup): boolean => {
  const compatibilityMap: Record<BloodGroup, BloodGroup[]> = {
    'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal donor
    'O+': ['O+', 'A+', 'B+', 'AB+'],
    'A-': ['A-', 'A+', 'AB-', 'AB+'],
    'A+': ['A+', 'AB+'],
    'B-': ['B-', 'B+', 'AB-', 'AB+'],
    'B+': ['B+', 'AB+'],
    'AB-': ['AB-', 'AB+'],
    'AB+': ['AB+'], // Universal recipient for receiving, gives only to AB+
  };

  return compatibilityMap[donor]?.includes(recipient) ?? false;
};

// Compatible donors for a given recipient blood group
export const getCompatibleDonorsFor = (recipient: BloodGroup): BloodGroup[] => {
  const recipientCanReceiveFrom: Record<BloodGroup, BloodGroup[]> = {
    'O-': ['O-'],
    'O+': ['O-', 'O+'],
    'A-': ['O-', 'A-'],
    'A+': ['O-', 'O+', 'A-', 'A+'],
    'B-': ['O-', 'B-'],
    'B+': ['O-', 'O+', 'B-', 'B+'],
    'AB-': ['O-', 'A-', 'B-', 'AB-'],
    'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'], // Universal recipient
  };

  return recipientCanReceiveFrom[recipient] || [];
};

// Calculate next estimated eligibility (standard 90 days after donation)
export const calculateNextEligibilityDate = (lastDonationDateStr: string): string => {
  try {
    const lastDate = new Date(lastDonationDateStr);
    if (isNaN(lastDate.getTime())) {
      return new Date().toISOString().split('T')[0];
    }
    const nextDate = new Date(lastDate);
    nextDate.setDate(nextDate.getDate() + 90);
    return nextDate.toISOString().split('T')[0];
  } catch {
    return 'Available Now';
  }
};

// Check if currently eligible based on date
export const isDateEligible = (nextEligibleDateStr: string): boolean => {
  try {
    const targetDate = new Date(nextEligibleDateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today >= targetDate;
  } catch {
    return true;
  }
};

// Mask phone number for public privacy
export const maskPhoneNumber = (phone: string): string => {
  if (!phone || phone.length < 7) return '017••••••';
  const start = phone.slice(0, 3);
  const end = phone.slice(-2);
  return `${start}••••••${end}`;
};

// Generate Certificate ID
export const generateCertificateId = (seedNumber: number): string => {
  const year = new Date().getFullYear();
  const padded = String(seedNumber).padStart(6, '0');
  return `SDN-CERT-${year}-${padded}`;
};

export const STANDARD_REST_DAYS = 90;
const DAY_MS = 1000 * 60 * 60 * 24;

function parseUtcDayMs(value?: string | null): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === 'ready') return null;
  const isoDay = trimmed.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDay)) {
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  const ms = Date.parse(`${isoDay}T00:00:00Z`);
  return Number.isFinite(ms) ? ms : null;
}

export interface DonorEligibilityInput {
  availabilityStatus: 'available' | 'ineligible' | 'inactive';
  lastDonationDate?: string;
  estimatedNextEligibility?: string;
}

export interface DonorEligibilitySummary {
  state: 'available' | 'cooldown' | 'cooldown_elapsed' | 'inactive';
  daysElapsed: number;
  daysRemaining: number;
  totalDays: number;
  percent: number;
  nextEligibleDate: string;
  readyForReminder: boolean;
}

export function evaluateDonorEligibility(
  donor: DonorEligibilityInput,
  todayIso: string = new Date().toISOString().slice(0, 10)
): DonorEligibilitySummary {
  const todayMs = parseUtcDayMs(todayIso) ?? Date.now();
  const lastMs = parseUtcDayMs(donor.lastDonationDate);
  const rawNextMs = parseUtcDayMs(donor.estimatedNextEligibility);
  const effectiveNextMs =
    rawNextMs !== null ? rawNextMs : lastMs !== null ? lastMs + STANDARD_REST_DAYS * DAY_MS : null;
  const derivedNextDate =
    donor.estimatedNextEligibility && donor.estimatedNextEligibility.toLowerCase() !== 'ready'
      ? donor.estimatedNextEligibility
      : effectiveNextMs !== null
      ? new Date(effectiveNextMs).toISOString().slice(0, 10)
      : 'Ready';

  if (donor.availabilityStatus === 'inactive') {
    return {
      state: 'inactive',
      daysElapsed: 0,
      daysRemaining: 0,
      totalDays: STANDARD_REST_DAYS,
      percent: 0,
      nextEligibleDate: donor.estimatedNextEligibility || 'Paused',
      readyForReminder: false,
    };
  }

  if (
    donor.availabilityStatus === 'available' ||
    (donor.estimatedNextEligibility || '').trim().toLowerCase() === 'ready'
  ) {
    return {
      state: 'available',
      daysElapsed: STANDARD_REST_DAYS,
      daysRemaining: 0,
      totalDays: STANDARD_REST_DAYS,
      percent: 100,
      nextEligibleDate: 'Ready',
      readyForReminder: false,
    };
  }

  if (effectiveNextMs !== null) {
    const totalDays =
      lastMs !== null && effectiveNextMs > lastMs
        ? Math.max(1, Math.round((effectiveNextMs - lastMs) / DAY_MS))
        : STANDARD_REST_DAYS;
    const daysRemaining = Math.max(0, Math.ceil((effectiveNextMs - todayMs) / DAY_MS));
    const daysElapsed = Math.max(0, Math.min(totalDays, totalDays - daysRemaining));
    const percent = Math.round((daysElapsed / totalDays) * 100);
    const elapsed = daysRemaining === 0;
    return {
      state: elapsed ? 'cooldown_elapsed' : 'cooldown',
      daysElapsed,
      daysRemaining,
      totalDays,
      percent,
      nextEligibleDate: derivedNextDate,
      readyForReminder: elapsed,
    };
  }

  return {
    state: 'cooldown',
    daysElapsed: 45,
    daysRemaining: 45,
    totalDays: STANDARD_REST_DAYS,
    percent: 50,
    nextEligibleDate: donor.estimatedNextEligibility || 'In Cooldown',
    readyForReminder: false,
  };
}

export interface RecoveryStage {
  id: 'plasma' | 'rbc' | 'iron' | 'final' | 'ready';
  label: string;
  detail: string;
  milestoneDay: number;
}

export interface SmartEligibilityCountdown {
  hasDonationHistory: boolean;
  resolvedLastDonationDate: string | null;
  pendingDonationDate: string | null;
  nextEligibleDateIso: string | null;
  totalIntervalDays: number;
  daysElapsed: number;
  exactDaysRemaining: number;
  liveCountdown: {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  };
  progressPercent: number;
  isEligibleNow: boolean;
  statusMismatch: 'marked_available_during_cooldown' | 'still_in_cooldown_after_ready' | null;
  recoveryStage: RecoveryStage;
}

export function calculateSmartEligibilityCountdown(
  donor: DonorEligibilityInput,
  donationHistory: Array<{ date: string; status: 'pending' | 'verified' | 'rejected' }> = [],
  intervalDays: number = STANDARD_REST_DAYS,
  nowMs: number = Date.now()
): SmartEligibilityCountdown {
  const safeInterval = Math.max(1, Math.round(intervalDays || STANDARD_REST_DAYS));
  const nowDate = new Date(nowMs);
  const todayIso = nowDate.toISOString().slice(0, 10);
  const todayStartMs = parseUtcDayMs(todayIso) ?? nowMs;

  // Resolve the most recent valid donation date across donor profile + verified history
  let latestDonationMs: number | null = parseUtcDayMs(donor.lastDonationDate);
  let latestPendingMs: number | null = null;

  for (const record of donationHistory) {
    const recMs = parseUtcDayMs(record.date);
    if (recMs === null) continue;
    if (record.status === 'verified') {
      if (latestDonationMs === null || recMs > latestDonationMs) {
        latestDonationMs = recMs;
      }
    } else if (record.status === 'pending') {
      if (latestPendingMs === null || recMs > latestPendingMs) {
        latestPendingMs = recMs;
      }
    }
  }

  const resolvedLastDonationDate =
    latestDonationMs !== null ? new Date(latestDonationMs).toISOString().slice(0, 10) : null;
  const pendingDonationDate =
    latestPendingMs !== null && (latestDonationMs === null || latestPendingMs > latestDonationMs)
      ? new Date(latestPendingMs).toISOString().slice(0, 10)
      : null;

  // Derive exact target eligibility timestamp (UTC midnight of eligible date)
  let targetMs: number | null = null;
  if (latestDonationMs !== null) {
    targetMs = latestDonationMs + safeInterval * DAY_MS;
  } else {
    const rawEstMs = parseUtcDayMs(donor.estimatedNextEligibility);
    if (rawEstMs !== null) {
      targetMs = rawEstMs;
    }
  }

  const hasDonationHistory = latestDonationMs !== null || targetMs !== null;

  if (!hasDonationHistory || targetMs === null) {
    return {
      hasDonationHistory: false,
      resolvedLastDonationDate: null,
      pendingDonationDate,
      nextEligibleDateIso: null,
      totalIntervalDays: safeInterval,
      daysElapsed: safeInterval,
      exactDaysRemaining: 0,
      liveCountdown: { days: 0, hours: 0, minutes: 0, seconds: 0 },
      progressPercent: 100,
      isEligibleNow: true,
      statusMismatch:
        donor.availabilityStatus === 'ineligible' ? 'still_in_cooldown_after_ready' : null,
      recoveryStage: {
        id: 'ready',
        label: 'Ready for First Donation',
        detail: 'No recent donation cooldown on file. Eligible for routine SZMC screening.',
        milestoneDay: safeInterval,
      },
    };
  }

  const nextEligibleDateIso = new Date(targetMs).toISOString().slice(0, 10);
  const exactDaysRemaining = Math.max(0, Math.ceil((targetMs - todayStartMs) / DAY_MS));
  const rawElapsed =
    latestDonationMs !== null
      ? Math.max(0, Math.floor((todayStartMs - latestDonationMs) / DAY_MS))
      : Math.max(0, safeInterval - exactDaysRemaining);
  const daysElapsed = rawElapsed;
  const clampedElapsed = Math.min(safeInterval, daysElapsed);
  const progressPercent = Math.min(100, Math.max(0, Math.round((clampedElapsed / safeInterval) * 100)));
  const isEligibleNow = exactDaysRemaining === 0;

  // Live remaining hours/minutes/seconds until eligible date UTC start
  const remainingMs = Math.max(0, targetMs - nowMs);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const liveDays = Math.floor(totalSeconds / 86400);
  const liveHours = Math.floor((totalSeconds % 86400) / 3600);
  const liveMinutes = Math.floor((totalSeconds % 3600) / 60);
  const liveSeconds = totalSeconds % 60;

  let statusMismatch: SmartEligibilityCountdown['statusMismatch'] = null;
  if (!isEligibleNow && donor.availabilityStatus === 'available') {
    statusMismatch = 'marked_available_during_cooldown';
  } else if (isEligibleNow && donor.availabilityStatus === 'ineligible') {
    statusMismatch = 'still_in_cooldown_after_ready';
  }

  let recoveryStage: RecoveryStage;
  if (isEligibleNow) {
    recoveryStage = {
      id: 'ready',
      label: 'Full Rest Interval Complete',
      detail: `Your ${safeInterval}-day recovery interval is complete and you are eligible for routine SZMC screening.`,
      milestoneDay: safeInterval,
    };
  } else if (daysElapsed <= 2) {
    recoveryStage = {
      id: 'plasma',
      label: 'Plasma Volume Replenishment',
      detail: 'Fluid and plasma volume restore within 24–48 hours. Stay well hydrated today.',
      milestoneDay: 2,
    };
  } else if (daysElapsed <= 42) {
    recoveryStage = {
      id: 'rbc',
      label: 'Red Blood Cell Regeneration',
      detail: 'Bone marrow is actively rebuilding red blood cells. Focus on balanced protein and fluids.',
      milestoneDay: 42,
    };
  } else if (daysElapsed <= 75) {
    recoveryStage = {
      id: 'iron',
      label: 'Iron & Ferritin Replenishment',
      detail: 'Your body is rebuilding iron reserves. Iron-rich meals with vitamin C support faster recovery.',
      milestoneDay: 75,
    };
  } else {
    recoveryStage = {
      id: 'final',
      label: 'Final Clearance Window',
      detail: 'Almost there—your standard whole-blood recovery window is nearly complete.',
      milestoneDay: safeInterval,
    };
  }

  return {
    hasDonationHistory: true,
    resolvedLastDonationDate,
    pendingDonationDate,
    nextEligibleDateIso,
    totalIntervalDays: safeInterval,
    daysElapsed,
    exactDaysRemaining,
    liveCountdown: {
      days: liveDays,
      hours: liveHours,
      minutes: liveMinutes,
      seconds: liveSeconds,
    },
    progressPercent,
    isEligibleNow,
    statusMismatch,
    recoveryStage,
  };
}

export function formatCompactBatch(rawBatch?: string): string {
  const trimmed = (rawBatch || '').trim();
  if (!trimmed) return 'Z-34';

  const zMatch = trimmed.match(/\b[zZ]\s*[-–]?\s*(\d{1,3})\b/);
  if (zMatch) {
    return `Z-${zMatch[1]}`;
  }

  const batchNumMatch = trimmed.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*Batch\b/i);
  if (batchNumMatch) {
    return `Z-${batchNumMatch[1]}`;
  }

  const bareNumberMatch = trimmed.match(/^\d{1,2}$/);
  if (bareNumberMatch) {
    return `Z-${bareNumberMatch[0]}`;
  }

  const lower = trimmed.toLowerCase();
  if (lower.includes('1st year')) return 'Z-34';
  if (lower.includes('2nd year')) return 'Z-33';
  if (lower.includes('3rd year')) return 'Z-32';
  if (lower.includes('4th year')) return 'Z-31';
  if (lower.includes('5th year')) return 'Z-30';
  if (lower.includes('intern')) return 'Z-29';
  if (lower.includes('alumni')) return 'Z-18';
  if (lower === 'szmc' || lower === 'szmc mbbs' || lower === 'szmc donor') return 'Z-34';

  return trimmed.replace(/^SZMC\s+/i, '');
}
