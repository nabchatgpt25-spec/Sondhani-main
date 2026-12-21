import type { UserRole } from '../types.ts';

export const ALL_USER_ROLES: readonly UserRole[] = [
  'donor',
  'admin',
  'secretary',
  'president',
  'super_admin',
] as const;

export const STAFF_ROLES: readonly UserRole[] = [
  'admin',
  'secretary',
  'president',
  'super_admin',
] as const;

export const EXECUTIVE_ROLES: readonly UserRole[] = [
  'secretary',
  'president',
  'super_admin',
] as const;

/**
 * Layer 3+: Any role that can access the Admin Portal workspace.
 * Includes: admin (Normal Admin), secretary, president, super_admin.
 */
export function isStaffRole(role?: UserRole | string | null): boolean {
  return (
    role === 'admin' ||
    role === 'secretary' ||
    role === 'president' ||
    role === 'super_admin'
  );
}

/**
 * Layer 2+: Executive leadership & Super Admin.
 * Includes: president, secretary, super_admin.
 * Has authority to: publish notices, make/revoke normal admins, delete/pin community posts,
 * moderate community reports, issue certificates, manage camps, and broadcast announcements.
 */
export function isExecutiveRole(role?: UserRole | string | null): boolean {
  return role === 'secretary' || role === 'president' || role === 'super_admin';
}

/**
 * Layer 1: Full System Super Admin.
 */
export function isSuperAdminRole(role?: UserRole | string | null): boolean {
  return role === 'super_admin';
}

/**
 * Only Super Admin and General Secretary can switch the homepage Hero view
 * between the Present (centered) and Previous (editorial split) layouts.
 */
export function canSwitchHeroView(role?: UserRole | string | null): boolean {
  return role === 'super_admin' || role === 'secretary';
}

/**
 * Only Super Admin and General Secretary can edit the official Bangla/English
 * unit names and choose which language displays on the site.
 */
export function canManageUnitName(role?: UserRole | string | null): boolean {
  return role === 'super_admin' || role === 'secretary';
}

export function getRoleLabel(role?: UserRole | string | null): string {
  switch (role) {
    case 'super_admin':
      return 'Super Admin';
    case 'president':
      return 'President';
    case 'secretary':
      return 'General Secretary';
    case 'admin':
      return 'Admin';
    default:
      return 'Donor';
  }
}

export function getRoleShortBadge(role?: UserRole | string | null): string {
  switch (role) {
    case 'super_admin':
      return 'Super Admin';
    case 'president':
      return 'President';
    case 'secretary':
      return 'Secretary';
    case 'admin':
      return 'Admin';
    default:
      return 'Donor';
  }
}

export function getRoleDeskTitle(role?: UserRole | string | null): string {
  switch (role) {
    case 'super_admin':
      return 'Super Admin Studio';
    case 'president':
      return 'President Desk';
    case 'secretary':
      return 'Secretary Desk';
    case 'admin':
      return 'Admin Verification Desk';
    default:
      return 'Donor Portal';
  }
}

export function getRoleTierSummary(role?: UserRole | string | null): string {
  switch (role) {
    case 'super_admin':
      return 'Full platform authority: Website CMS, appearance, data CRUD, executive appointments, audit logs, and all unit operations.';
    case 'president':
      return 'Executive leadership authority: official notices, certificate issuance, community moderation, admin appointments, and donor/request verifications.';
    case 'secretary':
      return 'General Secretary authority: official notices, certificate issuance, community moderation, admin appointments, camps, and verifications.';
    case 'admin':
      return 'Verification desk authority: approve/reject donations, verify donor profiles, coordinate blood requests, and manage camp check-ins.';
    default:
      return 'Voluntary blood donor and community member account.';
  }
}

export interface RoleCapabilities {
  canAccessAdminPortal: boolean;
  // Layer 3 — Normal Admin (Verification & Routine Desk)
  canVerifyDonations: boolean;
  canVerifyDonors: boolean;
  canUpdateRequestStatus: boolean;
  canCheckInCamps: boolean;
  // Layer 2 — President & General Secretary (Executive Authority)
  canManageNotices: boolean;
  canIssueCertificates: boolean;
  canModerateCommunity: boolean;
  canManageNormalAdmins: boolean;
  canManageCamps: boolean;
  canBroadcastNotifications: boolean;
  // Layer 1 — Super Admin Only
  canEditWebsiteCms: boolean;
  canManageAppearance: boolean;
  canAccessDataCrud: boolean;
  canManageAllRoles: boolean;
  canSuspendUsers: boolean;
  canViewAuditLogs: boolean;
}

export function getRoleCapabilities(role?: UserRole | string | null): RoleCapabilities {
  const isStaff = isStaffRole(role);
  const isExec = isExecutiveRole(role);
  const isSuper = isSuperAdminRole(role);

  return {
    canAccessAdminPortal: isStaff,
    // Layer 3+
    canVerifyDonations: isStaff,
    canVerifyDonors: isStaff,
    canUpdateRequestStatus: isStaff,
    canCheckInCamps: isStaff,
    // Layer 2+
    canManageNotices: isExec,
    canIssueCertificates: isExec,
    canModerateCommunity: isExec,
    canManageNormalAdmins: isExec,
    canManageCamps: isExec,
    canBroadcastNotifications: isExec,
    // Layer 1 only
    canEditWebsiteCms: isSuper,
    canManageAppearance: isSuper,
    canAccessDataCrud: isSuper,
    canManageAllRoles: isSuper,
    canSuspendUsers: isSuper,
    canViewAuditLogs: isSuper,
  };
}
