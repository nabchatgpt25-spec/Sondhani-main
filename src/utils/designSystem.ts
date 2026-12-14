import type { AvailabilityStatus, BloodGroup, RequestStatus, UrgencyLevel } from '../types';

const BENGALI_SANS_FALLBACK = "'Noto Sans Bengali', system-ui, -apple-system, sans-serif";
const BENGALI_SERIF_FALLBACK = "'Noto Serif Bengali', Georgia, serif";

export function buildFontFamilyStack(
  fontName: string | undefined,
  kind: 'display' | 'body' | 'mono'
): string {
  const clean = String(fontName || '').replace(/["';{}]/g, '').trim();
  if (kind === 'mono') {
    const primary = clean || 'JetBrains Mono';
    return `'${primary}', ui-monospace, SFMono-Regular, monospace`;
  }
  if (kind === 'display') {
    const primary = clean || 'Manrope';
    const isSerif = /fraunces|playfair|lora|cormorant|serif/i.test(primary);
    return isSerif
      ? `'${primary}', ${BENGALI_SERIF_FALLBACK}`
      : `'${primary}', ${BENGALI_SANS_FALLBACK}`;
  }
  const primary = clean || 'DM Sans';
  return `'${primary}', ${BENGALI_SANS_FALLBACK}`;
}

export function getDonorInitials(name: string | undefined | null): string {
  const cleaned = String(name || 'SD')
    .replace(/^(Dr\.?|Prof\.?)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface BadgeToneSpec {
  label: string;
  tone: 'success' | 'warning' | 'danger' | 'burgundy' | 'neutral';
  liveDot?: boolean;
}

export function getAvailabilityMeta(status: AvailabilityStatus): BadgeToneSpec {
  switch (status) {
    case 'available':
      return { label: 'Available', tone: 'success', liveDot: true };
    case 'ineligible':
      return { label: 'Cooldown', tone: 'warning' };
    case 'inactive':
    default:
      return { label: 'Paused', tone: 'neutral' };
  }
}

export function getRequestStatusMeta(status: RequestStatus): BadgeToneSpec {
  switch (status) {
    case 'verified':
    case 'active':
      return { label: 'Verified Active', tone: 'danger', liveDot: true };
    case 'partially_fulfilled':
      return { label: 'Partial Pledge', tone: 'warning' };
    case 'fulfilled':
      return { label: 'Fulfilled', tone: 'success' };
    case 'rejected':
      return { label: 'Declined', tone: 'neutral' };
    case 'expired':
      return { label: 'Expired', tone: 'neutral' };
    case 'pending':
    default:
      return { label: 'Pending Review', tone: 'warning' };
  }
}

export function getUrgencyMeta(urgency: UrgencyLevel): BadgeToneSpec {
  switch (urgency) {
    case 'critical':
      return { label: 'Critical', tone: 'danger' };
    case 'urgent':
      return { label: 'Urgent', tone: 'warning' };
    case 'normal':
    default:
      return { label: 'Standard', tone: 'burgundy' };
  }
}

export function getBloodGroupTone(bloodGroup: BloodGroup): 'rare' | 'crimson' | 'burgundy' {
  if (bloodGroup === 'AB-' || bloodGroup === 'B-' || bloodGroup === 'A-' || bloodGroup === 'O-') {
    return 'crimson';
  }
  if (bloodGroup === 'AB+' || bloodGroup === 'O+') {
    return 'burgundy';
  }
  return 'rare';
}
