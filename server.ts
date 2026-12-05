import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AccountStatus,
  Achievement,
  AdminAuditLog,
  AuthUser,
  AvailabilityStatus,
  BloodGroup,
  BloodRequest,
  Certificate,
  CommunityPost,
  DonationCamp,
  DonationRecord,
  Donor,
  InternalNotification,
  Notice,
  NoticeSeverity,
  RequestStatus,
  SiteSettings,
  UrgencyLevel,
  UserActivityLog,
  UserRole,
} from './src/types.ts';
import {
  DEFAULT_SITE_SETTINGS,
  INITIAL_ADMIN_AUDIT_LOGS,
  INITIAL_CAMPS,
  INITIAL_CERTIFICATES,
  INITIAL_DONATION_RECORDS,
  INITIAL_DONORS,
  INITIAL_NOTICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REQUESTS,
  INITIAL_USER_ACTIVITY_LOGS,
  SYSTEM_ACHIEVEMENTS,
} from './src/data/mockData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SESSION_SIGNING_KEY = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const VALID_BLOOD_GROUPS = new Set<BloodGroup>(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
const VALID_URGENCIES = new Set<UrgencyLevel>(['normal', 'urgent', 'critical']);
const VALID_STATUSES = new Set<AvailabilityStatus>(['available', 'ineligible', 'inactive']);
const VALID_ROLES = new Set<UserRole>(['donor', 'admin', 'super_admin']);
const VALID_ACCOUNT_STATUSES = new Set<AccountStatus>(['active', 'suspended']);
const VALID_NOTICE_SEVERITIES = new Set<NoticeSeverity>(['info', 'urgent', 'critical']);
const VALID_REQUEST_STATUSES = new Set<RequestStatus>([
  'pending',
  'verified',
  'active',
  'partially_fulfilled',
  'fulfilled',
  'rejected',
  'expired',
]);
const VALID_POST_TYPES = new Set(['story', 'achievement', 'certificate', 'general']);
const VALID_FONTS = new Set([
  'Plus Jakarta Sans',
  'Outfit',
  'Manrope',
  'Bricolage Grotesque',
  'DM Sans',
  'Public Sans',
  'Playfair Display',
  'Fraunces',
  'Lora',
  'JetBrains Mono',
  'IBM Plex Mono',
  'Space Mono',
]);
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const DEFAULT_AVATAR_URL =
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=240&auto=format&fit=crop&q=80';

let cachedSupabaseAdmin: SupabaseClient | null = null;
let cachedSupabaseAdminKey = '';

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  } catch {
    return null;
  }

  const key = `${url}::${serviceRoleKey.slice(0, 8)}`;
  if (!cachedSupabaseAdmin || cachedSupabaseAdminKey !== key) {
    cachedSupabaseAdmin = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedSupabaseAdminKey = key;
  }
  return cachedSupabaseAdmin;
}

function getSupabaseAuthClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_ANON_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
  } catch {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Local in-memory store used seamlessly when Supabase Secrets are not configured yet
interface LocalCredential {
  donorId: string;
  email: string;
  salt: string;
  passwordHash: string;
}

const memoryStore: {
  donors: Donor[];
  requests: BloodRequest[];
  donationRecords: DonationRecord[];
  certificates: Certificate[];
  posts: CommunityPost[];
  camps: DonationCamp[];
  notifications: InternalNotification[];
  notices: Notice[];
  siteSettings: SiteSettings;
  userActivityLogs: UserActivityLog[];
  adminAuditLogs: AdminAuditLog[];
  credentials: Map<string, LocalCredential>;
  donorMetaOverlay: Map<string, { authUserId?: string; role: UserRole; accountStatus: AccountStatus; lastSeenAt?: string }>;
} = {
  donors: structuredClone(INITIAL_DONORS),
  requests: structuredClone(INITIAL_REQUESTS),
  donationRecords: structuredClone(INITIAL_DONATION_RECORDS),
  certificates: structuredClone(INITIAL_CERTIFICATES),
  posts: structuredClone(INITIAL_POSTS),
  camps: structuredClone(INITIAL_CAMPS),
  notifications: structuredClone(INITIAL_NOTIFICATIONS),
  notices: structuredClone(INITIAL_NOTICES),
  siteSettings: structuredClone(DEFAULT_SITE_SETTINGS),
  userActivityLogs: structuredClone(INITIAL_USER_ACTIVITY_LOGS),
  adminAuditLogs: structuredClone(INITIAL_ADMIN_AUDIT_LOGS),
  credentials: new Map(),
  donorMetaOverlay: new Map(),
};

function applyDonorOverlay(donor: Donor): Donor {
  const overlay = memoryStore.donorMetaOverlay.get(donor.id);
  if (!overlay) return donor;
  return {
    ...donor,
    authUserId: overlay.authUserId ?? donor.authUserId,
    role: overlay.role ?? donor.role,
    accountStatus: overlay.accountStatus ?? donor.accountStatus,
    lastSeenAt: overlay.lastSeenAt ?? donor.lastSeenAt,
  };
}

async function upsertDonorResilient(supabase: SupabaseClient, donor: Donor) {
  memoryStore.donorMetaOverlay.set(donor.id, {
    authUserId: donor.authUserId,
    role: donor.role,
    accountStatus: donor.accountStatus,
    lastSeenAt: donor.lastSeenAt,
  });
  const fullRow = toDonorRow(donor);
  const res = await supabase.from('donors').upsert(fullRow);
  if (!res.error) return res;

  // Retry without newly added migration columns if user hasn't run updated supabase/schema.sql yet
  const { auth_user_id: _a, role: _r, account_status: _s, last_seen_at: _l, ...legacyRow } = fullRow;
  const legacyRes = await supabase.from('donors').upsert(legacyRow);
  if (!legacyRes.error) return legacyRes;

  // If Supabase RLS blocks anonymous writes (when service_role key is not yet set), keep in memoryStore.donors
  const exists = memoryStore.donors.some((d) => d.id === donor.id || d.email.toLowerCase() === donor.email.toLowerCase());
  memoryStore.donors = exists
    ? memoryStore.donors.map((d) => (d.id === donor.id ? donor : d))
    : [donor, ...memoryStore.donors];
  return legacyRes;
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function signLocalToken(payload: { sub: string; email: string; exp: number }): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(data).digest('base64url');
  return `local.${data}.${sig}`;
}

function verifyLocalToken(token: string): { sub: string; email: string } | null {
  if (!token.startsWith('local.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, data, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed?.sub || !parsed?.email || Date.now() > Number(parsed.exp)) return null;
    return { sub: String(parsed.sub), email: String(parsed.email) };
  } catch {
    return null;
  }
}

function cleanString(value: unknown, maxLength = 300): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function sanitizeImageUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed.slice(0, 500);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function maskPhone(phone: string): string {
  if (!phone || phone.length < 7) return '017••••••';
  return `${phone.slice(0, 3)}••••••${phone.slice(-2)}`;
}

function sanitizeDonorForViewer(donor: Donor, viewer?: AuthUser | null): Donor {
  const isPrivileged = viewer?.role === 'admin' || viewer?.role === 'super_admin';
  const isSelf = viewer?.donorId === donor.id;
  if (isPrivileged || isSelf) {
    return donor;
  }
  return {
    ...donor,
    phoneNumber: maskPhone(donor.phoneNumber),
    email: '',
  };
}

function getDeviceSummary(req: Request): string {
  const ua = cleanString(req.headers['user-agent'], 140);
  if (!ua) return 'Browser Session';
  if (/Mobile|Android|iPhone/i.test(ua)) return 'Mobile Browser';
  if (/Edg\//i.test(ua)) return 'Desktop (Edge)';
  if (/Chrome\//i.test(ua)) return 'Desktop (Chrome)';
  if (/Firefox\//i.test(ua)) return 'Desktop (Firefox)';
  if (/Safari\//i.test(ua)) return 'Desktop (Safari)';
  return 'Web Browser';
}

// Row mappers
function mapDonorRow(row: Record<string, any>): Donor {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    authUserId: row.auth_user_id ?? undefined,
    role: VALID_ROLES.has(row.role) ? row.role : 'donor',
    accountStatus: VALID_ACCOUNT_STATUSES.has(row.account_status) ? row.account_status : 'active',
    lastSeenAt: row.last_seen_at ?? undefined,
    fullName: String(row.full_name),
    bloodGroup: row.blood_group as BloodGroup,
    batch: String(row.batch),
    districtArea: String(row.district_area),
    avatarUrl: String(row.avatar_url || DEFAULT_AVATAR_URL),
    coverUrl: row.cover_url ?? undefined,
    availabilityStatus: row.availability_status as AvailabilityStatus,
    lastDonationDate: row.last_donation_date ?? undefined,
    estimatedNextEligibility: String(row.estimated_next_eligibility || 'Ready'),
    donationCount: Number(row.donation_count ?? 0),
    certificatesCount: Number(row.certificates_count ?? 0),
    privacyLevel: row.privacy_level ?? 'public',
    contactPreference: row.contact_preference ?? 'allow_request',
    phoneNumber: String(row.phone_number ?? ''),
    email: String(row.email ?? ''),
    bio: row.bio ?? undefined,
    achievements: Array.isArray(row.achievements) ? row.achievements : [],
    isVerifiedDonor: Boolean(row.is_verified_donor),
    joinedDate: String(row.joined_date ?? ''),
  };
}

function toDonorRow(donor: Donor) {
  return {
    id: donor.id,
    user_id: donor.userId,
    auth_user_id: donor.authUserId ?? null,
    role: donor.role,
    account_status: donor.accountStatus,
    last_seen_at: donor.lastSeenAt ?? null,
    full_name: donor.fullName,
    blood_group: donor.bloodGroup,
    batch: donor.batch,
    district_area: donor.districtArea,
    avatar_url: donor.avatarUrl,
    cover_url: donor.coverUrl ?? null,
    availability_status: donor.availabilityStatus,
    last_donation_date: donor.lastDonationDate ?? null,
    estimated_next_eligibility: donor.estimatedNextEligibility,
    donation_count: donor.donationCount,
    certificates_count: donor.certificatesCount,
    privacy_level: donor.privacyLevel,
    contact_preference: donor.contactPreference,
    phone_number: donor.phoneNumber,
    email: donor.email,
    bio: donor.bio ?? null,
    achievements: donor.achievements,
    is_verified_donor: donor.isVerifiedDonor,
    joined_date: donor.joinedDate,
  };
}

function mapRequestRow(row: Record<string, any>): BloodRequest {
  return {
    id: String(row.id),
    requesterName: String(row.requester_name),
    contactPhone: String(row.contact_phone),
    bloodGroup: row.blood_group as BloodGroup,
    unitsRequired: Number(row.units_required ?? 1),
    hospitalLocation: String(row.hospital_location),
    requiredDate: String(row.required_date),
    requiredTime: String(row.required_time),
    urgency: row.urgency as UrgencyLevel,
    additionalInfo: row.additional_info ?? undefined,
    status: row.status,
    verifiedBy: row.verified_by ?? undefined,
    createdAt: String(row.created_at),
    responsesCount: Number(row.responses_count ?? 0),
  };
}

function toRequestRow(req: BloodRequest) {
  return {
    id: req.id,
    requester_name: req.requesterName,
    contact_phone: req.contactPhone,
    blood_group: req.bloodGroup,
    units_required: req.unitsRequired,
    hospital_location: req.hospitalLocation,
    required_date: req.requiredDate,
    required_time: req.requiredTime,
    urgency: req.urgency,
    additional_info: req.additionalInfo ?? null,
    status: req.status,
    verified_by: req.verifiedBy ?? null,
    created_at: req.createdAt,
    responses_count: req.responsesCount,
  };
}

function mapDonationRow(row: Record<string, any>): DonationRecord {
  return {
    id: String(row.id),
    donorId: String(row.donor_id),
    donationNumber: Number(row.donation_number ?? 1),
    date: String(row.date),
    location: String(row.location),
    bloodGroup: row.blood_group as BloodGroup,
    status: row.status,
    verifiedBy: row.verified_by ?? undefined,
    verifiedDate: row.verified_date ?? undefined,
    verificationNotes: row.verification_notes ?? undefined,
  };
}

function toDonationRow(record: DonationRecord) {
  return {
    id: record.id,
    donor_id: record.donorId,
    donation_number: record.donationNumber,
    date: record.date,
    location: record.location,
    blood_group: record.bloodGroup,
    status: record.status,
    verified_by: record.verifiedBy ?? null,
    verified_date: record.verifiedDate ?? null,
    verification_notes: record.verificationNotes ?? null,
  };
}

function mapCertificateRow(row: Record<string, any>): Certificate {
  return {
    id: String(row.id),
    donorId: String(row.donor_id),
    donorName: String(row.donor_name),
    achievementName: String(row.achievement_name),
    verifiedDonationCount: Number(row.verified_donation_count ?? 1),
    issueDate: String(row.issue_date),
    authorizedSigner: String(row.authorized_signer),
    qrCodeUrl: String(row.qr_code_url),
  };
}

function toCertificateRow(cert: Certificate) {
  return {
    id: cert.id,
    donor_id: cert.donorId,
    donor_name: cert.donorName,
    achievement_name: cert.achievementName,
    verified_donation_count: cert.verifiedDonationCount,
    issue_date: cert.issueDate,
    authorized_signer: cert.authorizedSigner,
    qr_code_url: cert.qrCodeUrl,
  };
}

function mapPostRow(row: Record<string, any>): CommunityPost {
  return {
    id: String(row.id),
    authorId: String(row.author_id),
    authorName: String(row.author_name),
    authorBatch: String(row.author_batch),
    authorBloodGroup: row.author_blood_group as BloodGroup,
    authorAvatar: String(row.author_avatar || DEFAULT_AVATAR_URL),
    postType: row.post_type ?? 'general',
    content: String(row.content),
    imageUrl: row.image_url ?? undefined,
    donationNumber: row.donation_number ?? undefined,
    achievementTitle: row.achievement_title ?? undefined,
    likesCount: Number(row.likes_count ?? 0),
    hasLiked: Boolean(row.has_liked),
    comments: Array.isArray(row.comments) ? row.comments : [],
    timestamp: String(row.timestamp),
  };
}

function toPostRow(post: CommunityPost) {
  return {
    id: post.id,
    author_id: post.authorId,
    author_name: post.authorName,
    author_batch: post.authorBatch,
    author_blood_group: post.authorBloodGroup,
    author_avatar: post.authorAvatar,
    post_type: post.postType,
    content: post.content,
    image_url: post.imageUrl ?? null,
    donation_number: post.donationNumber ?? null,
    achievement_title: post.achievementTitle ?? null,
    likes_count: post.likesCount,
    has_liked: Boolean(post.hasLiked),
    comments: post.comments,
    timestamp: post.timestamp,
  };
}

function mapCampRow(row: Record<string, any>): DonationCamp {
  return {
    id: String(row.id),
    name: String(row.name),
    date: String(row.date),
    time: String(row.time),
    location: String(row.location),
    organizer: String(row.organizer),
    status: row.status,
    description: String(row.description),
    registeredDonorsCount: Number(row.registered_donors_count ?? 0),
    isRegistered: Boolean(row.is_registered),
  };
}

function toCampRow(camp: DonationCamp) {
  return {
    id: camp.id,
    name: camp.name,
    date: camp.date,
    time: camp.time,
    location: camp.location,
    organizer: camp.organizer,
    status: camp.status,
    description: camp.description,
    registered_donors_count: camp.registeredDonorsCount,
    is_registered: Boolean(camp.isRegistered),
  };
}

function mapNotificationRow(row: Record<string, any>): InternalNotification {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    type: row.type,
    title: String(row.title),
    message: String(row.message),
    timestamp: String(row.timestamp),
    isRead: Boolean(row.is_read),
    actionUrl: row.action_url ?? undefined,
  };
}

function toNotificationRow(notif: InternalNotification) {
  return {
    id: notif.id,
    user_id: notif.userId,
    type: notif.type,
    title: notif.title,
    message: notif.message,
    timestamp: notif.timestamp,
    is_read: notif.isRead,
    action_url: notif.actionUrl ?? null,
  };
}

function mapNoticeRow(row: Record<string, any>): Notice {
  return {
    id: String(row.id),
    title: String(row.title),
    message: String(row.message),
    severity: VALID_NOTICE_SEVERITIES.has(row.severity) ? row.severity : 'info',
    showBanner: Boolean(row.show_banner),
    pushNotification: Boolean(row.push_notification),
    isActive: Boolean(row.is_active),
    expiresAt: row.expires_at ?? undefined,
    createdBy: String(row.created_by),
    createdByRole: row.created_by_role === 'super_admin' ? 'super_admin' : 'admin',
    createdAt: String(row.created_at),
  };
}

function toNoticeRow(notice: Notice) {
  return {
    id: notice.id,
    title: notice.title,
    message: notice.message,
    severity: notice.severity,
    show_banner: notice.showBanner,
    push_notification: notice.pushNotification,
    is_active: notice.isActive,
    expires_at: notice.expiresAt ?? null,
    created_by: notice.createdBy,
    created_by_role: notice.createdByRole,
    created_at: notice.createdAt,
  };
}

function mapSiteSettingsRow(row: Record<string, any>): SiteSettings {
  return {
    id: String(row.id || 'global'),
    themeMode: row.theme_mode === 'light' ? 'light' : 'dark',
    bgCanvas: String(row.bg_canvas || DEFAULT_SITE_SETTINGS.bgCanvas),
    bgSurface: String(row.bg_surface || DEFAULT_SITE_SETTINGS.bgSurface),
    textPrimary: String(row.text_primary || DEFAULT_SITE_SETTINGS.textPrimary),
    textMuted: String(row.text_muted || DEFAULT_SITE_SETTINGS.textMuted),
    accentPrimary: String(row.accent_primary || DEFAULT_SITE_SETTINGS.accentPrimary),
    accentSecondary: String(row.accent_secondary || DEFAULT_SITE_SETTINGS.accentSecondary),
    borderSubtle: String(row.border_subtle || DEFAULT_SITE_SETTINGS.borderSubtle),
    displayFont: String(row.display_font || DEFAULT_SITE_SETTINGS.displayFont),
    bodyFont: String(row.body_font || DEFAULT_SITE_SETTINGS.bodyFont),
    monoFont: String(row.mono_font || DEFAULT_SITE_SETTINGS.monoFont),
    fontScale: Number(row.font_scale ?? 1),
    borderRadius: Number(row.border_radius ?? 16),
    brandName: String(row.brand_name || DEFAULT_SITE_SETTINGS.brandName),
    brandSubtext: String(row.brand_subtext || DEFAULT_SITE_SETTINGS.brandSubtext),
    heroHeadline: String(row.hero_headline || DEFAULT_SITE_SETTINGS.heroHeadline),
    heroHighlight: String(row.hero_highlight || DEFAULT_SITE_SETTINGS.heroHighlight),
    heroSubheadline: String(row.hero_subheadline || DEFAULT_SITE_SETTINGS.heroSubheadline),
    helplinePhone: String(row.helpline_phone || DEFAULT_SITE_SETTINGS.helplinePhone),
    helplineEmail: String(row.helpline_email || DEFAULT_SITE_SETTINGS.helplineEmail),
    helplineAddress: String(row.helpline_address || DEFAULT_SITE_SETTINGS.helplineAddress),
    footerTagline: String(row.footer_tagline || DEFAULT_SITE_SETTINGS.footerTagline),
    showEmergencyBanner: row.show_emergency_banner !== false,
    showLiveStats: row.show_live_stats !== false,
    showJourneySection: row.show_journey_section !== false,
    updatedBy: row.updated_by ?? undefined,
    updatedAt: row.updated_at ?? undefined,
  };
}

function toSiteSettingsRow(settings: SiteSettings) {
  return {
    id: 'global',
    theme_mode: settings.themeMode,
    bg_canvas: settings.bgCanvas,
    bg_surface: settings.bgSurface,
    text_primary: settings.textPrimary,
    text_muted: settings.textMuted,
    accent_primary: settings.accentPrimary,
    accent_secondary: settings.accentSecondary,
    border_subtle: settings.borderSubtle,
    display_font: settings.displayFont,
    body_font: settings.bodyFont,
    mono_font: settings.monoFont,
    font_scale: settings.fontScale,
    border_radius: settings.borderRadius,
    brand_name: settings.brandName,
    brand_subtext: settings.brandSubtext,
    hero_headline: settings.heroHeadline,
    hero_highlight: settings.heroHighlight,
    hero_subheadline: settings.heroSubheadline,
    helpline_phone: settings.helplinePhone,
    helpline_email: settings.helplineEmail,
    helpline_address: settings.helplineAddress,
    footer_tagline: settings.footerTagline,
    show_emergency_banner: settings.showEmergencyBanner,
    show_live_stats: settings.showLiveStats,
    show_journey_section: settings.showJourneySection,
    updated_by: settings.updatedBy ?? null,
    updated_at: settings.updatedAt ?? new Date().toISOString(),
  };
}

function mapUserActivityRow(row: Record<string, any>): UserActivityLog {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    userEmail: String(row.user_email),
    userRole: VALID_ROLES.has(row.user_role) ? row.user_role : 'donor',
    eventType: row.event_type,
    summary: String(row.summary),
    deviceSummary: String(row.device_summary || ''),
    createdAt: String(row.created_at),
  };
}

function toUserActivityRow(log: UserActivityLog) {
  return {
    id: log.id,
    user_id: log.userId,
    user_email: log.userEmail,
    user_role: log.userRole,
    event_type: log.eventType,
    summary: log.summary,
    device_summary: log.deviceSummary,
    created_at: log.createdAt,
  };
}

function mapAdminAuditRow(row: Record<string, any>): AdminAuditLog {
  return {
    id: String(row.id),
    actorId: String(row.actor_id),
    actorEmail: String(row.actor_email),
    actorRole: row.actor_role === 'super_admin' ? 'super_admin' : 'admin',
    action: String(row.action),
    targetTable: String(row.target_table),
    targetId: String(row.target_id),
    details: row.details && typeof row.details === 'object' ? row.details : {},
    createdAt: String(row.created_at),
  };
}

function toAdminAuditRow(log: AdminAuditLog) {
  return {
    id: log.id,
    actor_id: log.actorId,
    actor_email: log.actorEmail,
    actor_role: log.actorRole,
    action: log.action,
    target_table: log.targetTable,
    target_id: log.targetId,
    details: log.details,
    created_at: log.createdAt,
  };
}

async function recordUserActivity(
  supabase: SupabaseClient | null,
  req: Request,
  user: { id: string; email: string; role: UserRole },
  eventType: UserActivityLog['eventType'],
  summary: string
) {
  const entry: UserActivityLog = {
    id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId: user.id,
    userEmail: user.email,
    userRole: user.role,
    eventType,
    summary: cleanString(summary, 300),
    deviceSummary: getDeviceSummary(req),
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    const { error } = await supabase.from('user_activity_logs').insert(toUserActivityRow(entry));
    if (error) {
      memoryStore.userActivityLogs = [entry, ...memoryStore.userActivityLogs].slice(0, 300);
    }
  } else {
    memoryStore.userActivityLogs = [entry, ...memoryStore.userActivityLogs].slice(0, 300);
  }
}

async function recordAdminAudit(
  supabase: SupabaseClient | null,
  actor: AuthUser,
  action: string,
  targetTable: string,
  targetId: string,
  details: Record<string, unknown>
) {
  const entry: AdminAuditLog = {
    id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role === 'super_admin' ? 'super_admin' : 'admin',
    action,
    targetTable,
    targetId,
    details,
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    const { error } = await supabase.from('admin_audit_logs').insert(toAdminAuditRow(entry));
    if (error) {
      memoryStore.adminAuditLogs = [entry, ...memoryStore.adminAuditLogs].slice(0, 500);
    }
  } else {
    memoryStore.adminAuditLogs = [entry, ...memoryStore.adminAuditLogs].slice(0, 500);
  }
}

async function seedInitialDataIfEmpty(supabase: SupabaseClient) {
  const { data: existingDonors, error } = await supabase.from('donors').select('id').limit(1);
  if (error) throw error;

  if (!existingDonors || existingDonors.length === 0) {
    await supabase.from('donors').upsert(INITIAL_DONORS.map(toDonorRow));
    await supabase.from('blood_requests').upsert(INITIAL_REQUESTS.map(toRequestRow));
    await supabase.from('donation_records').upsert(INITIAL_DONATION_RECORDS.map(toDonationRow));
    await supabase.from('certificates').upsert(INITIAL_CERTIFICATES.map(toCertificateRow));
    await supabase.from('community_posts').upsert(INITIAL_POSTS.map(toPostRow));
    await supabase.from('donation_camps').upsert(INITIAL_CAMPS.map(toCampRow));
    await supabase.from('notifications').upsert(INITIAL_NOTIFICATIONS.map(toNotificationRow));
  }

  const { data: existingNotices } = await supabase.from('notices').select('id').limit(1);
  if (!existingNotices || existingNotices.length === 0) {
    await supabase.from('notices').upsert(INITIAL_NOTICES.map(toNoticeRow));
  }

  const { data: existingSettings } = await supabase.from('site_settings').select('id').eq('id', 'global').limit(1);
  if (!existingSettings || existingSettings.length === 0) {
    await supabase.from('site_settings').upsert(toSiteSettingsRow(DEFAULT_SITE_SETTINGS));
  }
}

interface AuthedRequest extends Request {
  authUser?: AuthUser;
  donorRecord?: Donor;
}

async function resolveSession(req: AuthedRequest): Promise<{ authUser: AuthUser; donor: Donor } | null> {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    // Check local fallback token first if Supabase project lacked service_role permissions
    const localVerified = verifyLocalToken(token);
    if (localVerified) {
      const { data: donorRows } = await supabase
        .from('donors')
        .select('*')
        .eq('email', localVerified.email.toLowerCase())
        .limit(1);
      const rawDonor =
        donorRows && donorRows[0]
          ? applyDonorOverlay(mapDonorRow(donorRows[0]))
          : memoryStore.donors.find((d) => d.email.toLowerCase() === localVerified.email.toLowerCase());
      if (rawDonor) {
        return {
          authUser: {
            id: rawDonor.authUserId || rawDonor.userId,
            email: rawDonor.email,
            role: rawDonor.role,
            donorId: rawDonor.id,
            fullName: rawDonor.fullName,
            accountStatus: rawDonor.accountStatus,
          },
          donor: rawDonor,
        };
      }
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user?.email) return null;

    const email = data.user.email.toLowerCase();
    let { data: donorRows, error: donorQueryErr } = await supabase
      .from('donors')
      .select('*')
      .or(`auth_user_id.eq.${data.user.id},email.eq.${email}`)
      .limit(1);

    if (donorQueryErr) {
      const fallbackRes = await supabase.from('donors').select('*').eq('email', email).limit(1);
      donorRows = fallbackRes.data;
    }

    let donor =
      donorRows && donorRows[0]
        ? applyDonorOverlay(mapDonorRow(donorRows[0]))
        : memoryStore.donors.find((d) => d.email.toLowerCase() === email)
        ? applyDonorOverlay(memoryStore.donors.find((d) => d.email.toLowerCase() === email)!)
        : null;
    if (!donor) return null;

    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    if (superAdminEmail && email === superAdminEmail && donor.role !== 'super_admin') {
      donor = { ...donor, role: 'super_admin', authUserId: data.user.id };
      await upsertDonorResilient(supabase, donor);
    }

    const authUser: AuthUser = {
      id: data.user.id,
      email,
      role: donor.role,
      donorId: donor.id,
      fullName: donor.fullName,
      accountStatus: donor.accountStatus,
    };
    return { authUser, donor };
  }

  // Local mode verification
  const verified = verifyLocalToken(token);
  if (!verified) return null;
  const donor = memoryStore.donors.find(
    (d) => d.email.toLowerCase() === verified.email.toLowerCase() || d.authUserId === verified.sub
  );
  if (!donor) return null;
  const authUser: AuthUser = {
    id: donor.authUserId || donor.userId,
    email: donor.email,
    role: donor.role,
    donorId: donor.id,
    fullName: donor.fullName,
    accountStatus: donor.accountStatus,
  };
  return { authUser, donor };
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const session = await resolveSession(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  if (session.authUser.accountStatus === 'suspended') {
    return res.status(403).json({ error: 'This account has been suspended by the Super Admin.' });
  }
  req.authUser = session.authUser;
  req.donorRecord = session.donor;
  return next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser || (req.authUser.role !== 'admin' && req.authUser.role !== 'super_admin')) {
    return res.status(403).json({ error: 'Admin or Super Admin access required.' });
  }
  return next();
}

function requireSuperAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser || req.authUser.role !== 'super_admin') {
    return res.status(403).json({ error: 'Super Admin access required.' });
  }
  return next();
}

function sanitizeSiteSettingsInput(body: Record<string, any>, actorEmail: string): SiteSettings {
  const pickColor = (val: unknown, fallback: string) =>
    typeof val === 'string' && HEX_COLOR_RE.test(val.trim()) ? val.trim() : fallback;
  const pickFont = (val: unknown, fallback: string) =>
    typeof val === 'string' && VALID_FONTS.has(val.trim()) ? val.trim() : fallback;

  const scaleRaw = Number(body.fontScale);
  const fontScale = Number.isFinite(scaleRaw) ? Math.min(1.2, Math.max(0.85, scaleRaw)) : 1;
  const radiusRaw = Number(body.borderRadius);
  const borderRadius = Number.isFinite(radiusRaw) ? Math.min(28, Math.max(4, Math.round(radiusRaw))) : 16;

  return {
    id: 'global',
    themeMode: body.themeMode === 'light' ? 'light' : 'dark',
    bgCanvas: pickColor(body.bgCanvas, DEFAULT_SITE_SETTINGS.bgCanvas),
    bgSurface: pickColor(body.bgSurface, DEFAULT_SITE_SETTINGS.bgSurface),
    textPrimary: pickColor(body.textPrimary, DEFAULT_SITE_SETTINGS.textPrimary),
    textMuted: pickColor(body.textMuted, DEFAULT_SITE_SETTINGS.textMuted),
    accentPrimary: pickColor(body.accentPrimary, DEFAULT_SITE_SETTINGS.accentPrimary),
    accentSecondary: pickColor(body.accentSecondary, DEFAULT_SITE_SETTINGS.accentSecondary),
    borderSubtle: pickColor(body.borderSubtle, DEFAULT_SITE_SETTINGS.borderSubtle),
    displayFont: pickFont(body.displayFont, DEFAULT_SITE_SETTINGS.displayFont),
    bodyFont: pickFont(body.bodyFont, DEFAULT_SITE_SETTINGS.bodyFont),
    monoFont: pickFont(body.monoFont, DEFAULT_SITE_SETTINGS.monoFont),
    fontScale,
    borderRadius,
    brandName: cleanString(body.brandName, 40) || DEFAULT_SITE_SETTINGS.brandName,
    brandSubtext: cleanString(body.brandSubtext, 60) || DEFAULT_SITE_SETTINGS.brandSubtext,
    heroHeadline: cleanString(body.heroHeadline, 80) || DEFAULT_SITE_SETTINGS.heroHeadline,
    heroHighlight: cleanString(body.heroHighlight, 80) || DEFAULT_SITE_SETTINGS.heroHighlight,
    heroSubheadline: cleanString(body.heroSubheadline, 320) || DEFAULT_SITE_SETTINGS.heroSubheadline,
    helplinePhone: cleanString(body.helplinePhone, 50) || DEFAULT_SITE_SETTINGS.helplinePhone,
    helplineEmail: cleanString(body.helplineEmail, 80) || DEFAULT_SITE_SETTINGS.helplineEmail,
    helplineAddress: cleanString(body.helplineAddress, 180) || DEFAULT_SITE_SETTINGS.helplineAddress,
    footerTagline: cleanString(body.footerTagline, 80) || DEFAULT_SITE_SETTINGS.footerTagline,
    showEmergencyBanner: body.showEmergencyBanner !== false,
    showLiveStats: body.showLiveStats !== false,
    showJourneySection: body.showJourneySection !== false,
    updatedBy: actorEmail,
    updatedAt: new Date().toISOString(),
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // =========================================================
  // AUTHENTICATION ENDPOINTS (Supabase Auth + Local Fallback)
  // =========================================================
  app.post('/api/auth/signup', async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const email = cleanString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const fullName = cleanString(body.fullName, 120) || 'New Sondhani Donor';
    const bloodGroup = VALID_BLOOD_GROUPS.has(body.bloodGroup) ? (body.bloodGroup as BloodGroup) : 'O+';
    const batch = cleanString(body.batch, 80) || 'SZMC MBBS';
    const districtArea = cleanString(body.districtArea, 120) || 'SZMC Campus, Bogura';
    const phoneNumber = cleanString(body.phoneNumber, 30);

    if (!email || !email.includes('@') || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (minimum 6 characters) are required.' });
    }

    const supabase = getSupabaseAdmin();
    const authClient = getSupabaseAuthClient();
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();

    if (supabase && authClient) {
      const { data: existingSuper, error: superCheckErr } = await supabase
        .from('donors')
        .select('id')
        .eq('role', 'super_admin')
        .limit(1);

      const overlayHasSuper = Array.from(memoryStore.donorMetaOverlay.values()).some(
        (m) => m.role === 'super_admin'
      );
      const isFirstSuperAdmin =
        !overlayHasSuper && (superCheckErr ? true : !existingSuper || existingSuper.length === 0);
      const assignedRole: UserRole =
        (superAdminEmail && email === superAdminEmail) || (isFirstSuperAdmin && Boolean(body.claimSuperAdmin))
          ? 'super_admin'
          : 'donor';

      let authUserId: string | null = null;
      let accessToken: string | null = null;

      const { data: createdAdminAuth, error: adminCreateErr } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (!adminCreateErr && createdAdminAuth?.user) {
        authUserId = createdAdminAuth.user.id;
        const { data: signInData } = await authClient.auth.signInWithPassword({ email, password });
        accessToken = signInData.session?.access_token ?? null;
      } else {
        // Fallback to standard Supabase signUp when configured key is anon/publishable
        const { data: signUpData, error: signUpErr } = await authClient.auth.signUp({
          email,
          password,
        });
        if (!signUpErr && signUpData?.user) {
          authUserId = signUpData.user.id;
          accessToken = signUpData.session?.access_token ?? null;
          if (!accessToken) {
            const { data: signInData } = await authClient.auth.signInWithPassword({ email, password });
            accessToken = signInData.session?.access_token ?? null;
          }
        } else if (
          adminCreateErr?.message?.toLowerCase().includes('not allowed') ||
          signUpErr?.message?.toLowerCase().includes('signups not allowed') ||
          signUpErr?.message?.toLowerCase().includes('email')
        ) {
          // If email signups are disabled on the external Supabase project, keep password auth active locally while persisting donor profile
          if (memoryStore.credentials.has(email)) {
            return res.status(409).json({ error: 'An account with this email already exists.' });
          }
          authUserId = `local-usr-${Date.now()}`;
          const { salt, hash } = hashPassword(password);
          const donorId = `donor-${Date.now()}`;
          memoryStore.credentials.set(email, { donorId, email, salt, passwordHash: hash });
          accessToken = signLocalToken({
            sub: authUserId,
            email,
            exp: Date.now() + 1000 * 60 * 60 * 12,
          });
        } else {
          return res.status(400).json({
            error: signUpErr?.message || adminCreateErr?.message || 'Unable to register account.',
          });
        }
      }

      if (!authUserId) {
        return res.status(400).json({ error: 'Unable to initialize user account.' });
      }

      if (!accessToken) {
        return res.status(400).json({
          error: 'Account created in Supabase Auth! Please confirm your email address, then sign in.',
        });
      }

      const existingCred = memoryStore.credentials.get(email);
      const newDonor: Donor = {
        id: existingCred?.donorId || `donor-${Date.now()}`,
        userId: authUserId,
        authUserId,
        role: assignedRole,
        accountStatus: 'active',
        lastSeenAt: new Date().toISOString(),
        fullName,
        bloodGroup,
        batch,
        districtArea,
        avatarUrl: DEFAULT_AVATAR_URL,
        availabilityStatus: 'available',
        estimatedNextEligibility: 'Ready',
        donationCount: 0,
        certificatesCount: 0,
        privacyLevel: 'public',
        contactPreference: 'allow_request',
        phoneNumber,
        email,
        achievements: [],
        isVerifiedDonor: true,
        joinedDate: new Date().toISOString().slice(0, 10),
      };

      await upsertDonorResilient(supabase, newDonor);
      await recordUserActivity(
        supabase,
        req,
        { id: authUserId, email, role: assignedRole },
        'signup',
        `Registered account as ${assignedRole}`
      );

      const authUser: AuthUser = {
        id: authUserId,
        email,
        role: assignedRole,
        donorId: newDonor.id,
        fullName: newDonor.fullName,
        accountStatus: 'active',
      };

      return res.status(201).json({
        accessToken,
        user: authUser,
        donor: newDonor,
      });
    }

    // Local preview store signup
    if (memoryStore.credentials.has(email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const hasSuperAdmin = memoryStore.donors.some((d) => d.role === 'super_admin');
    const assignedRole: UserRole =
      (superAdminEmail && email === superAdminEmail) || (!hasSuperAdmin && Boolean(body.claimSuperAdmin))
        ? 'super_admin'
        : 'donor';

    const authId = `local-usr-${Date.now()}`;
    const donorId = `donor-${Date.now()}`;
    const { salt, hash } = hashPassword(password);
    memoryStore.credentials.set(email, { donorId, email, salt, passwordHash: hash });

    const newDonor: Donor = {
      id: donorId,
      userId: authId,
      authUserId: authId,
      role: assignedRole,
      accountStatus: 'active',
      lastSeenAt: new Date().toISOString(),
      fullName,
      bloodGroup,
      batch,
      districtArea,
      avatarUrl: DEFAULT_AVATAR_URL,
      availabilityStatus: 'available',
      estimatedNextEligibility: 'Ready',
      donationCount: 0,
      certificatesCount: 0,
      privacyLevel: 'public',
      contactPreference: 'allow_request',
      phoneNumber,
      email,
      achievements: [],
      isVerifiedDonor: true,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    memoryStore.donors = [newDonor, ...memoryStore.donors];

    const accessToken = signLocalToken({
      sub: authId,
      email,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });

    await recordUserActivity(
      null,
      req,
      { id: authId, email, role: assignedRole },
      'signup',
      `Registered account as ${assignedRole}`
    );

    const authUser: AuthUser = {
      id: authId,
      email,
      role: assignedRole,
      donorId: newDonor.id,
      fullName: newDonor.fullName,
      accountStatus: 'active',
    };

    return res.status(201).json({ accessToken, user: authUser, donor: newDonor });
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    const email = cleanString(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const supabase = getSupabaseAdmin();
    const authClient = getSupabaseAuthClient();
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();

    if (supabase && authClient) {
      // Check local credential fallback first if user registered when admin API was restricted
      const localCred = memoryStore.credentials.get(email);
      if (localCred && verifyPassword(password, localCred.salt, localCred.passwordHash)) {
        const { data: donorRows } = await supabase.from('donors').select('*').eq('email', email).limit(1);
        const rawDonor =
          donorRows && donorRows[0]
            ? applyDonorOverlay(mapDonorRow(donorRows[0]))
            : memoryStore.donors.find((d) => d.id === localCred.donorId);
        if (rawDonor) {
          if (rawDonor.accountStatus === 'suspended') {
            return res.status(403).json({ error: 'Your account has been suspended by the Super Admin.' });
          }
          const authId = rawDonor.authUserId || rawDonor.userId;
          const accessToken = signLocalToken({ sub: authId, email, exp: Date.now() + 1000 * 60 * 60 * 12 });
          await recordUserActivity(supabase, req, { id: authId, email, role: rawDonor.role }, 'login', `Signed in (${rawDonor.role})`);
          return res.json({
            accessToken,
            user: {
              id: authId,
              email,
              role: rawDonor.role,
              donorId: rawDonor.id,
              fullName: rawDonor.fullName,
              accountStatus: rawDonor.accountStatus,
            },
            donor: rawDonor,
          });
        }
      }

      const { data: signInData, error: signInErr } = await authClient.auth.signInWithPassword({
        email,
        password,
      });

      if (signInErr || !signInData.session || !signInData.user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      let { data: donorRows, error: donorQueryErr } = await supabase
        .from('donors')
        .select('*')
        .or(`auth_user_id.eq.${signInData.user.id},email.eq.${email}`)
        .limit(1);
      if (donorQueryErr) {
        const fallback = await supabase.from('donors').select('*').eq('email', email).limit(1);
        donorRows = fallback.data;
      }

      let donor = donorRows && donorRows[0] ? mapDonorRow(donorRows[0]) : null;
      if (!donor) {
        const assignedRole: UserRole = superAdminEmail && email === superAdminEmail ? 'super_admin' : 'donor';
        donor = {
          id: `donor-${Date.now()}`,
          userId: signInData.user.id,
          authUserId: signInData.user.id,
          role: assignedRole,
          accountStatus: 'active',
          lastSeenAt: new Date().toISOString(),
          fullName: email.split('@')[0],
          bloodGroup: 'O+',
          batch: 'SZMC',
          districtArea: 'Bogura',
          avatarUrl: DEFAULT_AVATAR_URL,
          availabilityStatus: 'available',
          estimatedNextEligibility: 'Ready',
          donationCount: 0,
          certificatesCount: 0,
          privacyLevel: 'public',
          contactPreference: 'allow_request',
          phoneNumber: '',
          email,
          achievements: [],
          isVerifiedDonor: true,
          joinedDate: new Date().toISOString().slice(0, 10),
        };
        await supabase.from('donors').upsert(toDonorRow(donor));
      } else {
        if (donor.accountStatus === 'suspended') {
          return res.status(403).json({ error: 'Your account has been suspended by the Super Admin.' });
        }
        const nextRole: UserRole =
          superAdminEmail && email === superAdminEmail ? 'super_admin' : donor.role;
        donor = {
          ...donor,
          authUserId: signInData.user.id,
          role: nextRole,
          lastSeenAt: new Date().toISOString(),
        };
        await supabase
          .from('donors')
          .update({ auth_user_id: signInData.user.id, role: nextRole, last_seen_at: donor.lastSeenAt })
          .eq('id', donor.id);
      }

      await recordUserActivity(
        supabase,
        req,
        { id: signInData.user.id, email, role: donor.role },
        'login',
        `Signed in (${donor.role})`
      );

      const authUser: AuthUser = {
        id: signInData.user.id,
        email,
        role: donor.role,
        donorId: donor.id,
        fullName: donor.fullName,
        accountStatus: donor.accountStatus,
      };

      return res.json({
        accessToken: signInData.session.access_token,
        user: authUser,
        donor,
      });
    }

    // Local preview mode login
    const cred = memoryStore.credentials.get(email);
    if (!cred || !verifyPassword(password, cred.salt, cred.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const donorIdx = memoryStore.donors.findIndex((d) => d.id === cred.donorId);
    if (donorIdx === -1) {
      return res.status(404).json({ error: 'Donor profile not found.' });
    }

    const donor = memoryStore.donors[donorIdx];
    if (donor.accountStatus === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by the Super Admin.' });
    }

    const now = new Date().toISOString();
    memoryStore.donors[donorIdx] = { ...donor, lastSeenAt: now };
    const authId = donor.authUserId || donor.userId;
    const accessToken = signLocalToken({
      sub: authId,
      email,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    });

    await recordUserActivity(
      null,
      req,
      { id: authId, email, role: donor.role },
      'login',
      `Signed in (${donor.role})`
    );

    const authUser: AuthUser = {
      id: authId,
      email,
      role: donor.role,
      donorId: donor.id,
      fullName: donor.fullName,
      accountStatus: donor.accountStatus,
    };

    return res.json({ accessToken, user: authUser, donor: memoryStore.donors[donorIdx] });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    return res.json({ user: req.authUser, donor: req.donorRecord });
  });

  app.post('/api/auth/logout', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const supabase = getSupabaseAdmin();
    if (session) {
      await recordUserActivity(
        supabase,
        req,
        { id: session.authUser.id, email: session.authUser.email, role: session.authUser.role },
        'logout',
        'Signed out of session'
      );
    }
    return res.json({ ok: true });
  });

  // =========================================================
  // BOOTSTRAP ENDPOINT (Sanitized Public + Optional Session)
  // =========================================================
  app.get('/api/bootstrap', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const viewer = session?.authUser ?? null;
    const supabase = getSupabaseAdmin();

    if (!supabase) {
      const hasSuperAdmin = memoryStore.donors.some((d) => d.role === 'super_admin');
      return res.json({
        persisted: true,
        storageMode: 'preview',
        bootstrapNeedsSuperAdmin: !hasSuperAdmin,
        donors: memoryStore.donors.map((d) => sanitizeDonorForViewer(d, viewer)),
        requests: memoryStore.requests,
        donationRecords: memoryStore.donationRecords,
        certificates: memoryStore.certificates,
        posts: memoryStore.posts,
        camps: memoryStore.camps,
        notifications: memoryStore.notifications,
        notices: memoryStore.notices,
        siteSettings: memoryStore.siteSettings,
      });
    }

    try {
      await seedInitialDataIfEmpty(supabase);

      const [
        donorsRes,
        requestsRes,
        donationsRes,
        certsRes,
        postsRes,
        campsRes,
        notifsRes,
        noticesRes,
        settingsRes,
      ] = await Promise.all([
        supabase.from('donors').select('*').order('donation_count', { ascending: false }),
        supabase.from('blood_requests').select('*').order('created_at', { ascending: false }),
        supabase.from('donation_records').select('*').order('donation_number', { ascending: false }),
        supabase.from('certificates').select('*').order('issue_date', { ascending: false }),
        supabase.from('community_posts').select('*').order('id', { ascending: false }),
        supabase.from('donation_camps').select('*').order('date', { ascending: false }),
        supabase.from('notifications').select('*').order('id', { ascending: false }),
        supabase.from('notices').select('*').order('created_at', { ascending: false }),
        supabase.from('site_settings').select('*').eq('id', 'global').limit(1),
      ]);

      const firstError =
        donorsRes.error ||
        requestsRes.error ||
        donationsRes.error ||
        certsRes.error ||
        postsRes.error ||
        campsRes.error ||
        notifsRes.error;

      if (firstError) {
        console.error('Supabase bootstrap query error:', firstError.message);
        return res.json({ persisted: false });
      }

      const dbDonors = (donorsRes.data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
      const dbDonorIds = new Set(dbDonors.map((d) => d.id));
      const donors = [
        ...memoryStore.donors.filter((d) => !dbDonorIds.has(d.id)).map(applyDonorOverlay),
        ...dbDonors,
      ];
      const hasSuperAdmin = donors.some((d) => d.role === 'super_admin');

      return res.json({
        persisted: true,
        storageMode: 'supabase',
        bootstrapNeedsSuperAdmin: !hasSuperAdmin,
        donors: donors.map((d) => sanitizeDonorForViewer(d, viewer)),
        requests: (requestsRes.data ?? []).map(mapRequestRow),
        donationRecords: (donationsRes.data ?? []).map(mapDonationRow),
        certificates: (certsRes.data ?? []).map(mapCertificateRow),
        posts: (postsRes.data ?? []).map(mapPostRow),
        camps: (campsRes.data ?? []).map(mapCampRow),
        notifications: (notifsRes.data ?? []).map(mapNotificationRow),
        notices: noticesRes.error ? memoryStore.notices : (noticesRes.data ?? []).map(mapNoticeRow),
        siteSettings:
          !settingsRes.error && settingsRes.data && settingsRes.data[0]
            ? mapSiteSettingsRow(settingsRes.data[0])
            : memoryStore.siteSettings,
      });
    } catch (err) {
      console.error('Supabase bootstrap failed:', err);
      return res.json({ persisted: false });
    }
  });

  // =========================================================
  // PUBLIC & DONOR INTERACTION ROUTES
  // =========================================================
  app.post('/api/requests', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const body = req.body ?? {};
    const requesterName = cleanString(body.requesterName, 120);
    const contactPhone = cleanString(body.contactPhone, 30);
    const bloodGroup = body.bloodGroup as BloodGroup;
    const unitsRequired = Number(body.unitsRequired);
    const hospitalLocation = cleanString(body.hospitalLocation, 180);
    const requiredDate = cleanString(body.requiredDate, 30);
    const requiredTime = cleanString(body.requiredTime, 40);
    const urgency = body.urgency as UrgencyLevel;
    const additionalInfo = cleanString(body.additionalInfo, 500) || undefined;
    const donorId = session?.authUser.donorId || cleanString(body.donorId, 80) || 'donor-01';

    if (
      !requesterName ||
      !contactPhone ||
      !VALID_BLOOD_GROUPS.has(bloodGroup) ||
      !Number.isInteger(unitsRequired) ||
      unitsRequired < 1 ||
      unitsRequired > 20 ||
      !hospitalLocation ||
      !requiredDate ||
      !requiredTime ||
      !VALID_URGENCIES.has(urgency)
    ) {
      return res.status(400).json({ error: 'Invalid blood request payload.' });
    }

    const requestRecord: BloodRequest = {
      id: `req-${Date.now()}`,
      requesterName,
      contactPhone,
      bloodGroup,
      unitsRequired,
      hospitalLocation,
      requiredDate,
      requiredTime,
      urgency,
      additionalInfo,
      status: 'verified',
      createdAt: new Date().toISOString(),
      responsesCount: 0,
    };

    const alertNotif: InternalNotification = {
      id: `notif-${Date.now()}`,
      userId: donorId,
      title: `Emergency ${bloodGroup} Blood Required`,
      message: `${unitsRequired} unit(s) needed at ${hospitalLocation}. Contact: ${contactPhone}`,
      timestamp: 'Just now',
      type: 'emergency',
      isRead: false,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error: reqErr } = await supabase.from('blood_requests').insert(toRequestRow(requestRecord));
      if (reqErr) return res.status(500).json({ error: 'Failed to save blood request.' });
      await supabase.from('notifications').insert(toNotificationRow(alertNotif));
    } else {
      memoryStore.requests = [requestRecord, ...memoryStore.requests];
      memoryStore.notifications = [alertNotif, ...memoryStore.notifications];
    }

    if (session) {
      await recordUserActivity(
        supabase,
        req,
        { id: session.authUser.id, email: session.authUser.email, role: session.authUser.role },
        'blood_request',
        `Posted ${urgency} request for ${bloodGroup} (${unitsRequired} unit(s)) at ${hospitalLocation}`
      );
    }

    return res.status(201).json({ request: requestRecord, notification: alertNotif });
  });

  app.post('/api/requests/:id/pledge', async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing request ID.' });

    const session = await resolveSession(req);
    const supabase = getSupabaseAdmin();
    let updatedCount = 1;

    if (supabase) {
      const { data: existing } = await supabase
        .from('blood_requests')
        .select('responses_count, blood_group, hospital_location')
        .eq('id', id)
        .single();
      if (!existing) return res.status(404).json({ error: 'Request not found.' });
      updatedCount = Number(existing.responses_count ?? 0) + 1;
      await supabase.from('blood_requests').update({ responses_count: updatedCount }).eq('id', id);
    } else {
      const idx = memoryStore.requests.findIndex((r) => r.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Request not found.' });
      updatedCount = memoryStore.requests[idx].responsesCount + 1;
      memoryStore.requests[idx] = { ...memoryStore.requests[idx], responsesCount: updatedCount };
    }

    if (session) {
      await recordUserActivity(
        supabase,
        req,
        { id: session.authUser.id, email: session.authUser.email, role: session.authUser.role },
        'emergency_pledge',
        `Pledged to respond to blood request ${id}`
      );
    }

    return res.json({ ok: true, responsesCount: updatedCount });
  });

  app.post('/api/donations', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const body = req.body ?? {};
    const donorId = session?.authUser.donorId || cleanString(body.donorId, 80);
    const donationNumber = Number(body.donationNumber);
    const date = cleanString(body.date, 30);
    const location = cleanString(body.location, 180);
    const bloodGroup = body.bloodGroup as BloodGroup;
    const verificationNotes = cleanString(body.verificationNotes, 400) || undefined;

    if (
      !donorId ||
      !Number.isInteger(donationNumber) ||
      donationNumber < 1 ||
      donationNumber > 200 ||
      !date ||
      !location ||
      !VALID_BLOOD_GROUPS.has(bloodGroup)
    ) {
      return res.status(400).json({ error: 'Invalid donation submission.' });
    }

    const record: DonationRecord = {
      id: `don-${Date.now()}`,
      donorId,
      donationNumber,
      date,
      location,
      bloodGroup,
      status: 'pending',
      verificationNotes,
    };

    const notif: InternalNotification = {
      id: `notif-${Date.now()}`,
      userId: donorId,
      title: 'Donation Submission Received',
      message: `Donation #${donationNumber} submitted. It will be verified by an authorized Admin shortly.`,
      timestamp: 'Just now',
      type: 'donation_verified',
      isRead: false,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('donation_records').insert(toDonationRow(record));
      if (error) return res.status(500).json({ error: 'Failed to save donation record.' });
      await supabase.from('notifications').insert(toNotificationRow(notif));
    } else {
      memoryStore.donationRecords = [record, ...memoryStore.donationRecords];
      memoryStore.notifications = [notif, ...memoryStore.notifications];
    }

    if (session) {
      await recordUserActivity(
        supabase,
        req,
        { id: session.authUser.id, email: session.authUser.email, role: session.authUser.role },
        'donation_submit',
        `Submitted Donation #${donationNumber} (${bloodGroup}) at ${location}`
      );
    }

    return res.status(201).json({ record, notification: notif });
  });

  app.patch('/api/donors/:id/status', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const status = req.body?.status as AvailabilityStatus;
    if (!id || !VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid availability status.' });
    }

    const isOwner = req.authUser?.donorId === id;
    const isAdmin = req.authUser?.role === 'admin' || req.authUser?.role === 'super_admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only update your own availability status.' });
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('donors').update({ availability_status: status }).eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to update donor status.' });
    } else {
      memoryStore.donors = memoryStore.donors.map((d) =>
        d.id === id ? { ...d, availabilityStatus: status } : d
      );
    }

    if (req.authUser) {
      await recordUserActivity(
        supabase,
        req,
        { id: req.authUser.id, email: req.authUser.email, role: req.authUser.role },
        'profile_update',
        `Updated availability status to ${status}`
      );
    }

    return res.json({ ok: true });
  });

  app.post('/api/donors/onboard', requireAuth, async (req: AuthedRequest, res: Response) => {
    const body = req.body as Partial<Donor> | undefined;
    const targetId = req.authUser!.donorId;
    const existing = req.donorRecord!;

    const safeDonor: Donor = {
      ...existing,
      fullName: cleanString(body?.fullName, 120) || existing.fullName,
      bloodGroup: VALID_BLOOD_GROUPS.has(body?.bloodGroup as BloodGroup)
        ? (body?.bloodGroup as BloodGroup)
        : existing.bloodGroup,
      batch: cleanString(body?.batch, 80) || existing.batch,
      districtArea: cleanString(body?.districtArea, 120) || existing.districtArea,
      avatarUrl: sanitizeImageUrl(body?.avatarUrl) || existing.avatarUrl || DEFAULT_AVATAR_URL,
      availabilityStatus: VALID_STATUSES.has(body?.availabilityStatus as AvailabilityStatus)
        ? (body?.availabilityStatus as AvailabilityStatus)
        : existing.availabilityStatus,
      donationCount: Math.max(0, Math.min(200, Number(body?.donationCount ?? existing.donationCount))),
      id: targetId,
      role: existing.role,
      accountStatus: existing.accountStatus,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('donors').upsert(toDonorRow(safeDonor));
      if (error) return res.status(500).json({ error: 'Failed to save donor profile.' });
    } else {
      memoryStore.donors = memoryStore.donors.map((d) => (d.id === targetId ? safeDonor : d));
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'profile_update',
      `Completed donor profile update (${safeDonor.bloodGroup}, ${safeDonor.districtArea})`
    );

    return res.json({ donor: safeDonor });
  });

  app.post('/api/posts', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const body = req.body ?? {};
    const content = cleanString(body.content, 1500);
    if (!content) return res.status(400).json({ error: 'Post content is required.' });

    const postType = VALID_POST_TYPES.has(body.postType) ? body.postType : 'general';
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      authorId: session?.authUser.donorId || cleanString(body.authorId, 80) || 'donor-01',
      authorName: session?.donor.fullName || cleanString(body.authorName, 120) || 'Sondhani Donor',
      authorBatch: session?.donor.batch || cleanString(body.authorBatch, 80) || 'SZMC',
      authorBloodGroup:
        session?.donor.bloodGroup ||
        (VALID_BLOOD_GROUPS.has(body.authorBloodGroup) ? body.authorBloodGroup : 'O+'),
      authorAvatar: session?.donor.avatarUrl || sanitizeImageUrl(body.authorAvatar) || DEFAULT_AVATAR_URL,
      postType,
      content,
      imageUrl: sanitizeImageUrl(body.imageUrl),
      donationNumber: typeof body.donationNumber === 'number' ? body.donationNumber : undefined,
      achievementTitle: cleanString(body.achievementTitle, 80) || undefined,
      likesCount: 1,
      hasLiked: true,
      comments: [],
      timestamp: 'Just now',
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('community_posts').insert(toPostRow(post));
      if (error) return res.status(500).json({ error: 'Failed to publish post.' });
    } else {
      memoryStore.posts = [post, ...memoryStore.posts];
    }
    return res.status(201).json({ post });
  });

  app.post('/api/posts/:id/like', async (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const hasLiked = Boolean(req.body?.hasLiked);
    const likesCount = Math.max(0, Number(req.body?.likesCount ?? 0));
    if (!id) return res.status(400).json({ error: 'Missing post ID.' });

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase
        .from('community_posts')
        .update({ has_liked: hasLiked, likes_count: likesCount })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to update like.' });
    } else {
      memoryStore.posts = memoryStore.posts.map((p) =>
        p.id === id ? { ...p, hasLiked, likesCount } : p
      );
    }
    return res.json({ ok: true });
  });

  app.post('/api/posts/:id/comments', async (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const comments = Array.isArray(req.body?.comments) ? req.body.comments : null;
    if (!id || !comments) return res.status(400).json({ error: 'Invalid comment payload.' });

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('community_posts').update({ comments }).eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to add comment.' });
    } else {
      memoryStore.posts = memoryStore.posts.map((p) => (p.id === id ? { ...p, comments } : p));
    }
    return res.json({ ok: true });
  });

  app.post('/api/camps/:id/toggle-register', async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const isRegistered = Boolean(req.body?.isRegistered);
    const registeredDonorsCount = Math.max(0, Number(req.body?.registeredDonorsCount ?? 0));
    if (!id) return res.status(400).json({ error: 'Missing camp ID.' });

    const session = await resolveSession(req);
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase
        .from('donation_camps')
        .update({ is_registered: isRegistered, registered_donors_count: registeredDonorsCount })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to update camp registration.' });
    } else {
      memoryStore.camps = memoryStore.camps.map((c) =>
        c.id === id ? { ...c, isRegistered, registeredDonorsCount } : c
      );
    }

    if (session) {
      await recordUserActivity(
        supabase,
        req,
        { id: session.authUser.id, email: session.authUser.email, role: session.authUser.role },
        'camp_register',
        `${isRegistered ? 'Registered for' : 'Withdrew from'} donation camp ${id}`
      );
    }
    return res.json({ ok: true });
  });

  app.patch('/api/notifications/read-all', async (_req: Request, res: Response) => {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      await supabase.from('notifications').update({ is_read: true }).neq('is_read', true);
    } else {
      memoryStore.notifications = memoryStore.notifications.map((n) => ({ ...n, isRead: true }));
    }
    return res.json({ ok: true });
  });

  app.patch('/api/notifications/:id/read', async (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing notification ID.' });

    const supabase = getSupabaseAdmin();
    if (supabase) {
      await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    } else {
      memoryStore.notifications = memoryStore.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
    }
    return res.json({ ok: true });
  });

  // =========================================================
  // ADMIN ROUTES (admin + super_admin)
  // =========================================================
  app.get('/api/admin/donors', requireAuth, requireAdmin, async (_req: AuthedRequest, res: Response) => {
    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { data, error } = await supabase.from('donors').select('*').order('donation_count', { ascending: false });
      if (error) return res.status(500).json({ error: 'Failed to fetch donors.' });
      return res.json({ donors: (data ?? []).map(mapDonorRow) });
    }
    return res.json({ donors: memoryStore.donors });
  });

  app.patch('/api/admin/donations/:id/approve', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const notes = cleanString(req.body?.notes, 300) || 'Verified by Sondhani Admin';
    if (!id) return res.status(400).json({ error: 'Missing donation ID.' });

    const supabase = getSupabaseAdmin();
    const actor = req.authUser!;
    const verifiedDate = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    let targetDonation: DonationRecord | undefined;
    let targetDonor: Donor | undefined;

    if (supabase) {
      const { data: donRow } = await supabase.from('donation_records').select('*').eq('id', id).single();
      if (!donRow) return res.status(404).json({ error: 'Donation record not found.' });
      targetDonation = mapDonationRow(donRow);

      const { data: donorRow } = await supabase
        .from('donors')
        .select('*')
        .eq('id', targetDonation.donorId)
        .single();
      if (!donorRow) return res.status(404).json({ error: 'Target donor not found.' });
      targetDonor = mapDonorRow(donorRow);
    } else {
      targetDonation = memoryStore.donationRecords.find((d) => d.id === id);
      if (!targetDonation) return res.status(404).json({ error: 'Donation record not found.' });
      targetDonor = memoryStore.donors.find((d) => d.id === targetDonation!.donorId);
      if (!targetDonor) return res.status(404).json({ error: 'Target donor not found.' });
    }

    if (targetDonation.status === 'verified') {
      return res.status(400).json({ error: 'Donation is already verified.' });
    }

    const updatedDonation: DonationRecord = {
      ...targetDonation,
      status: 'verified',
      verifiedBy: `${actor.fullName} (${actor.role === 'super_admin' ? 'Super Admin' : 'Admin'})`,
      verifiedDate,
      verificationNotes: notes,
    };

    const newCount = targetDonor.donationCount + 1;
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 90);
    const formattedNext = nextDate.toISOString().slice(0, 10);

    // Check ALL 7 achievement milestones in SYSTEM_ACHIEVEMENTS
    const newlyUnlocked: Achievement[] = [];
    const existingIds = new Set(targetDonor.achievements.map((a) => a.id));
    for (const tier of SYSTEM_ACHIEVEMENTS) {
      if (newCount >= tier.threshold && !existingIds.has(tier.id)) {
        newlyUnlocked.push({ ...tier, unlockedAt: new Date().toISOString().slice(0, 10) });
      }
    }
    const topUnlocked = newlyUnlocked.length > 0 ? newlyUnlocked[newlyUnlocked.length - 1] : null;

    const updatedDonor: Donor = {
      ...targetDonor,
      donationCount: newCount,
      lastDonationDate: new Date().toISOString().slice(0, 10),
      estimatedNextEligibility: formattedNext,
      availabilityStatus: 'ineligible',
      achievements: [...targetDonor.achievements, ...newlyUnlocked],
      certificatesCount: targetDonor.certificatesCount + 1,
    };

    const certId = `SDN-CERT-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`;
    const newCert: Certificate = {
      id: certId,
      donorId: targetDonor.id,
      donorName: targetDonor.fullName,
      achievementName: topUnlocked?.name || 'VOLUNTARY BLOOD DONATION',
      verifiedDonationCount: newCount,
      issueDate: new Date().toISOString().slice(0, 10),
      authorizedSigner: 'President & GS, Sondhani SZMC',
      qrCodeUrl: `https://sondhani-szmc.edu.bd/verify-certificate/${certId}`,
    };

    const verifyNotif: InternalNotification = {
      id: `notif-${Date.now()}`,
      userId: targetDonor.id,
      type: 'donation_verified',
      title: `Donation #${targetDonation.donationNumber} Verified`,
      message: `Verified by ${actor.fullName}. Certificate ${certId} issued.`,
      timestamp: 'Just now',
      isRead: false,
    };

    if (supabase) {
      await supabase.from('donation_records').update(toDonationRow(updatedDonation)).eq('id', id);
      await supabase.from('donors').update(toDonorRow(updatedDonor)).eq('id', targetDonor.id);
      await supabase.from('certificates').upsert(toCertificateRow(newCert));
      await supabase.from('notifications').insert(toNotificationRow(verifyNotif));
    } else {
      memoryStore.donationRecords = memoryStore.donationRecords.map((d) => (d.id === id ? updatedDonation : d));
      memoryStore.donors = memoryStore.donors.map((d) => (d.id === targetDonor!.id ? updatedDonor : d));
      memoryStore.certificates = [newCert, ...memoryStore.certificates];
      memoryStore.notifications = [verifyNotif, ...memoryStore.notifications];
    }

    await recordAdminAudit(supabase, actor, 'verify_donation', 'donation_records', id, {
      donorId: targetDonor.id,
      newCount,
      certId,
      notes,
    });

    return res.json({
      donation: updatedDonation,
      donor: updatedDonor,
      certificate: newCert,
      unlockedAchievement: topUnlocked,
      notification: verifyNotif,
    });
  });

  app.patch('/api/admin/donations/:id/reject', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const reason = cleanString(req.body?.reason, 300) || 'Rejected by verification desk';
    if (!id) return res.status(400).json({ error: 'Missing donation ID.' });

    const supabase = getSupabaseAdmin();
    const actor = req.authUser!;

    if (supabase) {
      const { error } = await supabase
        .from('donation_records')
        .update({ status: 'rejected', verification_notes: reason, verified_by: actor.fullName })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to reject donation.' });
    } else {
      memoryStore.donationRecords = memoryStore.donationRecords.map((d) =>
        d.id === id ? { ...d, status: 'rejected', verificationNotes: reason, verifiedBy: actor.fullName } : d
      );
    }

    await recordAdminAudit(supabase, actor, 'reject_donation', 'donation_records', id, { reason });
    return res.json({ ok: true });
  });

  app.patch('/api/admin/requests/:id/status', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const status = req.body?.status as RequestStatus;
    if (!id || !VALID_REQUEST_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid request status.' });
    }

    const supabase = getSupabaseAdmin();
    const actor = req.authUser!;

    if (supabase) {
      const { error } = await supabase
        .from('blood_requests')
        .update({ status, verified_by: actor.fullName })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to update blood request.' });
    } else {
      memoryStore.requests = memoryStore.requests.map((r) =>
        r.id === id ? { ...r, status, verifiedBy: actor.fullName } : r
      );
    }

    await recordAdminAudit(supabase, actor, 'update_request_status', 'blood_requests', id, { status });
    return res.json({ ok: true });
  });

  app.post('/api/admin/camps', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const name = cleanString(body.name, 140);
    const date = cleanString(body.date, 30);
    const time = cleanString(body.time, 50);
    const location = cleanString(body.location, 180);
    const organizer = cleanString(body.organizer, 120) || 'Sondhani SZMC';
    const description = cleanString(body.description, 500);
    const status = body.status === 'live' || body.status === 'completed' ? body.status : 'upcoming';

    if (!name || !date || !time || !location || !description) {
      return res.status(400).json({ error: 'Camp name, date, time, location, and description are required.' });
    }

    const camp: DonationCamp = {
      id: `camp-${Date.now()}`,
      name,
      date,
      time,
      location,
      organizer,
      status,
      description,
      registeredDonorsCount: 0,
      isRegistered: false,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('donation_camps').insert(toCampRow(camp));
      if (error) return res.status(500).json({ error: 'Failed to create camp.' });
    } else {
      memoryStore.camps = [camp, ...memoryStore.camps];
    }

    await recordAdminAudit(supabase, req.authUser!, 'create_camp', 'donation_camps', camp.id, { name, date });
    return res.status(201).json({ camp });
  });

  app.post('/api/admin/notices', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const title = cleanString(body.title, 140);
    const message = cleanString(body.message, 600);
    const severity = VALID_NOTICE_SEVERITIES.has(body.severity) ? (body.severity as NoticeSeverity) : 'info';
    const showBanner = body.showBanner !== false;
    const pushNotification = body.pushNotification !== false;
    const expiresAt = cleanString(body.expiresAt, 40) || undefined;

    if (!title || !message) {
      return res.status(400).json({ error: 'Notice title and message are required.' });
    }

    const actor = req.authUser!;
    const notice: Notice = {
      id: `notice-${Date.now()}`,
      title,
      message,
      severity,
      showBanner,
      pushNotification,
      isActive: true,
      expiresAt,
      createdBy: actor.fullName,
      createdByRole: actor.role === 'super_admin' ? 'super_admin' : 'admin',
      createdAt: new Date().toISOString(),
    };

    let createdNotif: InternalNotification | null = null;
    if (pushNotification) {
      createdNotif = {
        id: `notif-${Date.now()}`,
        userId: 'all',
        type: 'notice',
        title: `Notice: ${title}`,
        message,
        timestamp: 'Just now',
        isRead: false,
      };
    }

    const supabase = getSupabaseAdmin();
    let savedToDb = false;
    if (supabase) {
      const { error } = await supabase.from('notices').insert(toNoticeRow(notice));
      if (!error) {
        savedToDb = true;
        if (createdNotif) {
          await supabase.from('notifications').insert(toNotificationRow(createdNotif));
        }
      }
    }
    if (!savedToDb) {
      memoryStore.notices = [notice, ...memoryStore.notices];
      if (createdNotif) {
        memoryStore.notifications = [createdNotif, ...memoryStore.notifications];
      }
    }

    await recordAdminAudit(supabase, actor, 'publish_notice', 'notices', notice.id, {
      title,
      severity,
      showBanner,
      pushNotification,
    });

    return res.status(201).json({ notice, notification: createdNotif });
  });

  app.patch('/api/admin/notices/:id/toggle', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const isActive = Boolean(req.body?.isActive);
    if (!id) return res.status(400).json({ error: 'Missing notice ID.' });

    const supabase = getSupabaseAdmin();
    let toggledDb = false;
    if (supabase) {
      const { error } = await supabase.from('notices').update({ is_active: isActive }).eq('id', id);
      if (!error) toggledDb = true;
    }
    if (!toggledDb) {
      memoryStore.notices = memoryStore.notices.map((n) => (n.id === id ? { ...n, isActive } : n));
    }

    await recordAdminAudit(supabase, req.authUser!, 'toggle_notice', 'notices', id, { isActive });
    return res.json({ ok: true });
  });

  // =========================================================
  // SUPER ADMIN ONLY ROUTES
  // =========================================================
  app.get('/api/super-admin/overview', requireAuth, requireSuperAdmin, async (_req: AuthedRequest, res: Response) => {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return res.json({
        donors: memoryStore.donors,
        requests: memoryStore.requests,
        donationRecords: memoryStore.donationRecords,
        certificates: memoryStore.certificates,
        posts: memoryStore.posts,
        camps: memoryStore.camps,
        notifications: memoryStore.notifications,
        notices: memoryStore.notices,
        siteSettings: memoryStore.siteSettings,
        userActivityLogs: memoryStore.userActivityLogs,
        adminAuditLogs: memoryStore.adminAuditLogs,
      });
    }

    const [
      donorsRes,
      requestsRes,
      donationsRes,
      certsRes,
      postsRes,
      campsRes,
      notifsRes,
      noticesRes,
      settingsRes,
      activityRes,
      auditRes,
    ] = await Promise.all([
      supabase.from('donors').select('*').order('donation_count', { ascending: false }),
      supabase.from('blood_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('donation_records').select('*').order('donation_number', { ascending: false }),
      supabase.from('certificates').select('*').order('issue_date', { ascending: false }),
      supabase.from('community_posts').select('*').order('id', { ascending: false }),
      supabase.from('donation_camps').select('*').order('date', { ascending: false }),
      supabase.from('notifications').select('*').order('id', { ascending: false }),
      supabase.from('notices').select('*').order('created_at', { ascending: false }),
      supabase.from('site_settings').select('*').eq('id', 'global').limit(1),
      supabase.from('user_activity_logs').select('*').order('created_at', { ascending: false }).limit(200),
      supabase.from('admin_audit_logs').select('*').order('created_at', { ascending: false }).limit(200),
    ]);

    const dbDonors = (donorsRes.data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
    const dbIds = new Set(dbDonors.map((d) => d.id));
    const mergedDonors = [
      ...memoryStore.donors.filter((d) => !dbIds.has(d.id)).map(applyDonorOverlay),
      ...dbDonors,
    ];

    return res.json({
      donors: mergedDonors,
      requests: (requestsRes.data ?? []).map(mapRequestRow),
      donationRecords: (donationsRes.data ?? []).map(mapDonationRow),
      certificates: (certsRes.data ?? []).map(mapCertificateRow),
      posts: (postsRes.data ?? []).map(mapPostRow),
      camps: (campsRes.data ?? []).map(mapCampRow),
      notifications: (notifsRes.data ?? []).map(mapNotificationRow),
      notices: noticesRes.error ? memoryStore.notices : (noticesRes.data ?? []).map(mapNoticeRow),
      siteSettings:
        !settingsRes.error && settingsRes.data && settingsRes.data[0]
          ? mapSiteSettingsRow(settingsRes.data[0])
          : memoryStore.siteSettings,
      userActivityLogs: activityRes.error
        ? memoryStore.userActivityLogs
        : (activityRes.data ?? []).map(mapUserActivityRow),
      adminAuditLogs: auditRes.error
        ? memoryStore.adminAuditLogs
        : (auditRes.data ?? []).map(mapAdminAuditRow),
    });
  });

  app.put('/api/super-admin/site-settings', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const sanitized = sanitizeSiteSettingsInput(req.body ?? {}, actor.email);
    const supabase = getSupabaseAdmin();

    memoryStore.siteSettings = sanitized;
    if (supabase) {
      await supabase.from('site_settings').upsert(toSiteSettingsRow(sanitized));
    }

    await recordAdminAudit(supabase, actor, 'update_theme_and_site_settings', 'site_settings', 'global', {
      themeMode: sanitized.themeMode,
      accentPrimary: sanitized.accentPrimary,
      displayFont: sanitized.displayFont,
      bodyFont: sanitized.bodyFont,
    });

    return res.json({ siteSettings: sanitized });
  });

  app.post('/api/super-admin/site-settings/reset', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const resetSettings: SiteSettings = {
      ...DEFAULT_SITE_SETTINGS,
      updatedBy: actor.email,
      updatedAt: new Date().toISOString(),
    };

    const supabase = getSupabaseAdmin();
    memoryStore.siteSettings = resetSettings;
    if (supabase) {
      await supabase.from('site_settings').upsert(toSiteSettingsRow(resetSettings));
    }

    await recordAdminAudit(supabase, actor, 'reset_site_settings', 'site_settings', 'global', {});
    return res.json({ siteSettings: resetSettings });
  });

  app.patch('/api/super-admin/users/:donorId/role', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const donorId = cleanString(req.params.donorId, 80);
    const role = req.body?.role as UserRole;
    if (!donorId || !VALID_ROLES.has(role)) {
      return res.status(400).json({ error: 'Invalid role specified.' });
    }

    const supabase = getSupabaseAdmin();
    const actor = req.authUser!;

    if (supabase) {
      const { data: allDonors } = await supabase.from('donors').select('*');
      const dbDonors = (allDonors ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
      const dbIds = new Set(dbDonors.map((d) => d.id));
      const merged = [
        ...dbDonors,
        ...memoryStore.donors.filter((d) => !dbIds.has(d.id)).map(applyDonorOverlay),
      ];
      const superAdmins = merged.filter((d) => d.role === 'super_admin');
      const isTargetSuper = superAdmins.some((s) => s.id === donorId);
      if (isTargetSuper && role !== 'super_admin' && superAdmins.length <= 1) {
        return res.status(400).json({ error: 'Cannot demote the last remaining Super Admin.' });
      }
      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId,
        role,
        accountStatus: existingOverlay?.accountStatus ?? 'active',
        lastSeenAt: existingOverlay?.lastSeenAt,
      });
      memoryStore.donors = memoryStore.donors.map((d) => (d.id === donorId ? { ...d, role } : d));
      await supabase.from('donors').update({ role }).eq('id', donorId);
    } else {
      const superCount = memoryStore.donors.filter((d) => d.role === 'super_admin').length;
      const target = memoryStore.donors.find((d) => d.id === donorId);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (target.role === 'super_admin' && role !== 'super_admin' && superCount <= 1) {
        return res.status(400).json({ error: 'Cannot demote the last remaining Super Admin.' });
      }
      memoryStore.donors = memoryStore.donors.map((d) => (d.id === donorId ? { ...d, role } : d));
    }

    await recordAdminAudit(supabase, actor, 'change_role', 'donors', donorId, { role });
    return res.json({ ok: true });
  });

  app.patch('/api/super-admin/users/:donorId/status', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const donorId = cleanString(req.params.donorId, 80);
    const accountStatus = req.body?.accountStatus as AccountStatus;
    if (!donorId || !VALID_ACCOUNT_STATUSES.has(accountStatus)) {
      return res.status(400).json({ error: 'Invalid account status.' });
    }
    if (req.authUser!.donorId === donorId && accountStatus === 'suspended') {
      return res.status(400).json({ error: 'You cannot suspend your own Super Admin account.' });
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId,
        role: existingOverlay?.role ?? 'donor',
        accountStatus,
        lastSeenAt: existingOverlay?.lastSeenAt,
      });
      memoryStore.donors = memoryStore.donors.map((d) =>
        d.id === donorId ? { ...d, accountStatus } : d
      );
      await supabase.from('donors').update({ account_status: accountStatus }).eq('id', donorId);
    } else {
      memoryStore.donors = memoryStore.donors.map((d) =>
        d.id === donorId ? { ...d, accountStatus } : d
      );
    }

    await recordAdminAudit(supabase, req.authUser!, 'update_account_status', 'donors', donorId, { accountStatus });
    return res.json({ ok: true });
  });

  app.post('/api/super-admin/notifications/broadcast', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const title = cleanString(req.body?.title, 140);
    const message = cleanString(req.body?.message, 500);
    const type =
      req.body?.type === 'emergency' || req.body?.type === 'notice' ? req.body.type : 'system';
    const userId = cleanString(req.body?.userId, 80) || 'all';

    if (!title || !message) {
      return res.status(400).json({ error: 'Notification title and message are required.' });
    }

    const notif: InternalNotification = {
      id: `notif-${Date.now()}`,
      userId,
      type,
      title,
      message,
      timestamp: 'Just now',
      isRead: false,
    };

    const supabase = getSupabaseAdmin();
    if (supabase) {
      const { error } = await supabase.from('notifications').insert(toNotificationRow(notif));
      if (error) return res.status(500).json({ error: 'Failed to broadcast notification.' });
    } else {
      memoryStore.notifications = [notif, ...memoryStore.notifications];
    }

    await recordAdminAudit(supabase, req.authUser!, 'broadcast_notification', 'notifications', notif.id, {
      title,
      type,
      userId,
    });
    return res.status(201).json({ notification: notif });
  });

  const ALLOWED_CRUD_TABLES = new Set([
    'donors',
    'blood_requests',
    'donation_records',
    'certificates',
    'community_posts',
    'donation_camps',
    'notices',
    'notifications',
  ]);

  app.patch('/api/super-admin/records/:table/:id', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const table = cleanString(req.params.table, 40);
    const id = cleanString(req.params.id, 80);
    const updates = req.body ?? {};
    if (!ALLOWED_CRUD_TABLES.has(table) || !id) {
      return res.status(400).json({ error: 'Invalid table or record ID.' });
    }

    const supabase = getSupabaseAdmin();
    const actor = req.authUser!;

    // Whitelisted field transformations per table
    let dbPatch: Record<string, any> = {};
    if (table === 'donors') {
      if (updates.fullName !== undefined) dbPatch.full_name = cleanString(updates.fullName, 120);
      if (updates.bloodGroup !== undefined && VALID_BLOOD_GROUPS.has(updates.bloodGroup))
        dbPatch.blood_group = updates.bloodGroup;
      if (updates.batch !== undefined) dbPatch.batch = cleanString(updates.batch, 80);
      if (updates.districtArea !== undefined) dbPatch.district_area = cleanString(updates.districtArea, 120);
      if (updates.donationCount !== undefined)
        dbPatch.donation_count = Math.max(0, Math.min(500, Number(updates.donationCount) || 0));
      if (updates.availabilityStatus !== undefined && VALID_STATUSES.has(updates.availabilityStatus))
        dbPatch.availability_status = updates.availabilityStatus;
      if (updates.phoneNumber !== undefined) dbPatch.phone_number = cleanString(updates.phoneNumber, 30);
    } else if (table === 'blood_requests') {
      if (updates.hospitalLocation !== undefined) dbPatch.hospital_location = cleanString(updates.hospitalLocation, 180);
      if (updates.unitsRequired !== undefined)
        dbPatch.units_required = Math.max(1, Math.min(20, Number(updates.unitsRequired) || 1));
      if (updates.urgency !== undefined && VALID_URGENCIES.has(updates.urgency)) dbPatch.urgency = updates.urgency;
      if (updates.status !== undefined && VALID_REQUEST_STATUSES.has(updates.status)) dbPatch.status = updates.status;
    } else if (table === 'notices') {
      if (updates.title !== undefined) dbPatch.title = cleanString(updates.title, 140);
      if (updates.message !== undefined) dbPatch.message = cleanString(updates.message, 600);
      if (updates.severity !== undefined && VALID_NOTICE_SEVERITIES.has(updates.severity))
        dbPatch.severity = updates.severity;
      if (updates.isActive !== undefined) dbPatch.is_active = Boolean(updates.isActive);
      if (updates.showBanner !== undefined) dbPatch.show_banner = Boolean(updates.showBanner);
    } else if (table === 'donation_camps') {
      if (updates.name !== undefined) dbPatch.name = cleanString(updates.name, 140);
      if (updates.location !== undefined) dbPatch.location = cleanString(updates.location, 180);
      if (updates.date !== undefined) dbPatch.date = cleanString(updates.date, 30);
      if (updates.status !== undefined) dbPatch.status = cleanString(updates.status, 20);
    } else if (table === 'community_posts') {
      if (updates.content !== undefined) dbPatch.content = cleanString(updates.content, 1500);
    } else if (table === 'certificates') {
      if (updates.donorName !== undefined) dbPatch.donor_name = cleanString(updates.donorName, 120);
      if (updates.achievementName !== undefined) dbPatch.achievement_name = cleanString(updates.achievementName, 80);
    }

    if (Object.keys(dbPatch).length === 0) {
      return res.status(400).json({ error: 'No valid editable fields provided.' });
    }

    if (supabase) {
      const { error } = await supabase.from(table).update(dbPatch).eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to update record.' });
    } else {
      if (table === 'donors') {
        memoryStore.donors = memoryStore.donors.map((d) =>
          d.id === id
            ? {
                ...d,
                ...(updates.fullName !== undefined ? { fullName: dbPatch.full_name } : {}),
                ...(updates.bloodGroup !== undefined ? { bloodGroup: dbPatch.blood_group } : {}),
                ...(updates.batch !== undefined ? { batch: dbPatch.batch } : {}),
                ...(updates.districtArea !== undefined ? { districtArea: dbPatch.district_area } : {}),
                ...(updates.donationCount !== undefined ? { donationCount: dbPatch.donation_count } : {}),
                ...(updates.availabilityStatus !== undefined ? { availabilityStatus: dbPatch.availability_status } : {}),
                ...(updates.phoneNumber !== undefined ? { phoneNumber: dbPatch.phone_number } : {}),
              }
            : d
        );
      } else if (table === 'blood_requests') {
        memoryStore.requests = memoryStore.requests.map((r) =>
          r.id === id
            ? {
                ...r,
                ...(updates.hospitalLocation !== undefined ? { hospitalLocation: dbPatch.hospital_location } : {}),
                ...(updates.unitsRequired !== undefined ? { unitsRequired: dbPatch.units_required } : {}),
                ...(updates.urgency !== undefined ? { urgency: dbPatch.urgency } : {}),
                ...(updates.status !== undefined ? { status: dbPatch.status } : {}),
              }
            : r
        );
      } else if (table === 'notices') {
        memoryStore.notices = memoryStore.notices.map((n) =>
          n.id === id
            ? {
                ...n,
                ...(updates.title !== undefined ? { title: dbPatch.title } : {}),
                ...(updates.message !== undefined ? { message: dbPatch.message } : {}),
                ...(updates.severity !== undefined ? { severity: dbPatch.severity } : {}),
                ...(updates.isActive !== undefined ? { isActive: dbPatch.is_active } : {}),
                ...(updates.showBanner !== undefined ? { showBanner: dbPatch.show_banner } : {}),
              }
            : n
        );
      } else if (table === 'donation_camps') {
        memoryStore.camps = memoryStore.camps.map((c) =>
          c.id === id
            ? {
                ...c,
                ...(updates.name !== undefined ? { name: dbPatch.name } : {}),
                ...(updates.location !== undefined ? { location: dbPatch.location } : {}),
                ...(updates.date !== undefined ? { date: dbPatch.date } : {}),
                ...(updates.status !== undefined ? { status: dbPatch.status } : {}),
              }
            : c
        );
      } else if (table === 'community_posts') {
        memoryStore.posts = memoryStore.posts.map((p) =>
          p.id === id ? { ...p, content: dbPatch.content ?? p.content } : p
        );
      } else if (table === 'certificates') {
        memoryStore.certificates = memoryStore.certificates.map((c) =>
          c.id === id
            ? {
                ...c,
                ...(updates.donorName !== undefined ? { donorName: dbPatch.donor_name } : {}),
                ...(updates.achievementName !== undefined ? { achievementName: dbPatch.achievement_name } : {}),
              }
            : c
        );
      }
    }

    await recordAdminAudit(supabase, actor, 'edit_record', table, id, dbPatch);
    return res.json({ ok: true });
  });

  app.delete('/api/super-admin/records/:table/:id', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const table = cleanString(req.params.table, 40);
    const id = cleanString(req.params.id, 80);
    if (!ALLOWED_CRUD_TABLES.has(table) || !id) {
      return res.status(400).json({ error: 'Invalid table or record ID.' });
    }
    if (table === 'donors' && id === req.authUser!.donorId) {
      return res.status(400).json({ error: 'Cannot delete your own active Super Admin record.' });
    }

    const supabase = getSupabaseAdmin();
    if (supabase) {
      await supabase.from(table).delete().eq('id', id);
    }
    if (table === 'donors') memoryStore.donors = memoryStore.donors.filter((x) => x.id !== id);
    if (table === 'blood_requests') memoryStore.requests = memoryStore.requests.filter((x) => x.id !== id);
    if (table === 'donation_records') memoryStore.donationRecords = memoryStore.donationRecords.filter((x) => x.id !== id);
    if (table === 'certificates') memoryStore.certificates = memoryStore.certificates.filter((x) => x.id !== id);
    if (table === 'community_posts') memoryStore.posts = memoryStore.posts.filter((x) => x.id !== id);
    if (table === 'donation_camps') memoryStore.camps = memoryStore.camps.filter((x) => x.id !== id);
    if (table === 'notices') memoryStore.notices = memoryStore.notices.filter((x) => x.id !== id);
    if (table === 'notifications') memoryStore.notifications = memoryStore.notifications.filter((x) => x.id !== id);

    await recordAdminAudit(supabase, req.authUser!, 'delete_record', table, id, {});
    return res.json({ ok: true });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
