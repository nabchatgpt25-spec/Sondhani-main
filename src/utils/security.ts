import type { AuthUser, BloodRequest } from '../types.ts';
import { isStaffRole } from './rolePermissions.ts';

export function escapeIlikeLiteral(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export function sanitizeImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/api/uploads/preview/') || trimmed.startsWith('/api/uploads/proof?path=')) {
    return trimmed.slice(0, 500);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return trimmed.slice(0, 500);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function sanitizeCmsImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes('..') || trimmed.startsWith('//')) return undefined;
  if (
    trimmed.startsWith('/api/uploads/preview/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('/src/assets/')
  ) {
    return trimmed.slice(0, 600);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return trimmed.slice(0, 600);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function maskPhone(phone: string): string {
  if (!phone || phone.length < 7) return '017••••••';
  return `${phone.slice(0, 3)}••••••${phone.slice(-2)}`;
}

export function isPhoneMasked(phone: string): boolean {
  if (!phone) return true;
  return phone.includes('*') || phone.includes('•') || phone.toLowerCase().includes('protected');
}

export function canViewerSeeRequestPhone(
  reqItem: Pick<BloodRequest, 'status' | 'requesterDonorId'>,
  viewer?: Pick<AuthUser, 'role' | 'donorId'> | null,
  hasPledged = false
): boolean {
  if (!viewer) return false;
  if (isStaffRole(viewer.role)) return true;
  if (reqItem.requesterDonorId && viewer.donorId === reqItem.requesterDonorId) return true;
  const isClosed =
    reqItem.status === 'fulfilled' || reqItem.status === 'rejected' || reqItem.status === 'expired';
  if (hasPledged && !isClosed) return true;
  return false;
}

export function sanitizeRequestForViewer(
  reqItem: BloodRequest,
  viewer?: Pick<AuthUser, 'role' | 'donorId'> | null,
  hasPledged = false
): BloodRequest {
  const isStaff = isStaffRole(viewer?.role);
  const isOwner = Boolean(viewer && reqItem.requesterDonorId && viewer.donorId === reqItem.requesterDonorId);
  const canSeePhone = canViewerSeeRequestPhone(reqItem, viewer, hasPledged);

  return {
    ...reqItem,
    contactPhone: canSeePhone ? reqItem.contactPhone : maskPhone(reqItem.contactPhone),
    requesterDonorId: isStaff || isOwner ? reqItem.requesterDonorId : undefined,
  };
}
