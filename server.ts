import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { WebSocketServer, WebSocket } from 'ws';
import {
  parseYouTubeUrl,
  isValidYouTubeId,
  VIDEO_STORY_CATEGORIES,
  VIDEO_OVERLAY_ACCENTS,
  isValidVideoDuration,
  normalizeVideoCategory,
  type VideoOverlayAccent,
} from './src/utils/youtubeUtils.ts';
import type {
  AboutPageContent,
  AboutPillarItem,
  AccountStatus,
  Achievement,
  AdminAuditLog,
  AuthUser,
  AvailabilityStatus,
  BloodGroup,
  BloodRequest,
  Certificate,
  CommitteeType,
  CommunityComment,
  CommunityPost,
  CommunityPostType,
  CommunityReport,
  CommunitySocialState,
  ContactFaqItem,
  ContactPreference,
  DonationCamp,
  DonationCampaignItem,
  DonationRecord,
  Donor,
  EventNewsCategory,
  EventNewsItem,
  HomepageCopyContent,
  InternalNotification,
  JourneyStepItem,
  LeadershipMember,
  Notice,
  NoticeSeverity,
  OnGoingProjectItem,
  PastPresidentRecord,
  PostVisibility,
  PrivacyLevel,
  ReactionType,
  ReportReason,
  RequestStatus,
  SiteContentOverride,
  SiteSettings,
  StatsSummary,
  UrgencyLevel,
  UserActivityLog,
  UserRole,
  CertificateTemplateConfig,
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
import { BLOOD_GROUPS, getCompatibleDonorsFor } from './src/utils/bloodUtils.ts';
import { registerStudioRoutes } from './server/studioRoutes.ts';
import {
  escapeIlikeLiteral,
  maskPhone,
  sanitizeCmsImageUrl,
  sanitizeImageUrl,
  sanitizeRequestForViewer,
} from './src/utils/security.ts';
import {
  getRoleLabel,
  isExecutiveRole,
  isStaffRole,
} from './src/utils/rolePermissions.ts';
import {
  OAUTH_STATE_COOKIE_NAME,
  type OAuthProvider,
  consumeOAuthState,
  createOAuthState,
  getRedirectUri,
  renderOAuthCallbackHtml,
} from './server/oauthHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'sondhani_session';
const DESIGNATED_SUPER_ADMIN_EMAIL = 'nurulanambashiroppo@gmail.com';

function isDesignatedSuperAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === DESIGNATED_SUPER_ADMIN_EMAIL);
}

function enforceRolePolicy(
  email: string | undefined | null,
  role: UserRole,
  emailVerified = true
): UserRole {
  if (isDesignatedSuperAdminEmail(email) && emailVerified) {
    return 'super_admin';
  }
  return role === 'super_admin' ? 'donor' : role;
}
if (
  process.env.NODE_ENV === 'production' &&
  !process.env.SESSION_SECRET?.trim() &&
  !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
) {
  console.warn('[Security] SESSION_SECRET is not set in production; ephemeral key generated per process.');
}
const SESSION_TTL_STANDARD_MS = 1000 * 60 * 60 * 12;
const SESSION_TTL_REMEMBERED_MS = 1000 * 60 * 60 * 24 * 30;

function getSessionTtlMs(rememberMe: boolean): number {
  return rememberMe ? SESSION_TTL_REMEMBERED_MS : SESSION_TTL_STANDARD_MS;
}

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET?.trim() ||
  (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
    ? crypto
        .createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY.trim())
        .update('sondhani-szmc-local-session-key')
        .digest('hex')
    : process.env.NODE_ENV !== 'production'
    ? crypto
        .createHmac('sha256', __dirname)
        .update('sondhani-szmc-dev-session-key')
        .digest('hex')
    : crypto.randomBytes(32).toString('hex'));

type RealtimeEventPayload = {
  type: string;
  scope?: string;
  path?: string;
  method?: string;
  onlineCount?: number;
  timestamp: string;
};

const realtimeClients = new Set<WebSocket>();
const realtimeClientAlive = new WeakMap<WebSocket, boolean>();

function broadcastRealtimeEvent(payload: Omit<RealtimeEventPayload, 'timestamp'> & { timestamp?: string }) {
  if (realtimeClients.size === 0) return;
  const serialized = JSON.stringify({
    ...payload,
    timestamp: payload.timestamp || new Date().toISOString(),
  });
  for (const client of realtimeClients) {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(serialized);
      } catch {
        // Ignore transient write failures; socket close/heartbeat handles cleanup
      }
    }
  }
}

function classifyRealtimeScope(pathname: string): string | null {
  if (
    pathname.startsWith('/api/auth/login') ||
    pathname.startsWith('/api/auth/logout') ||
    pathname.startsWith('/api/auth/forgot-password') ||
    pathname.startsWith('/api/auth/reset-password') ||
    pathname.startsWith('/api/auth/oauth') ||
    pathname.startsWith('/api/uploads')
  ) {
    return null;
  }
  if (pathname.startsWith('/api/requests')) return 'requests';
  if (pathname.startsWith('/api/donors') || pathname.startsWith('/api/auth/signup')) return 'donors';
  if (pathname.startsWith('/api/community') || pathname.startsWith('/api/video-stories')) return 'community';
  if (pathname.startsWith('/api/donations')) return 'donations';
  if (pathname.startsWith('/api/camps')) return 'camps';
  if (pathname.startsWith('/api/notifications')) return 'notifications';
  if (pathname.startsWith('/api/notices')) return 'notices';
  if (pathname.startsWith('/api/settings')) return 'settings';
  if (pathname.startsWith('/api/certificates')) return 'certificates';
  if (pathname.startsWith('/api/super-admin')) return 'admin';
  return 'general';
}

const VALID_BLOOD_GROUPS = new Set<BloodGroup>(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
const VALID_URGENCIES = new Set<UrgencyLevel>(['normal', 'urgent', 'critical']);
const VALID_STATUSES = new Set<AvailabilityStatus>(['available', 'ineligible', 'inactive']);
const VALID_PRIVACIES = new Set<PrivacyLevel>(['public', 'limited', 'private']);
const VALID_CONTACT_PREFS = new Set<ContactPreference>(['allow_request', 'hide_contact']);
const VALID_ROLES = new Set<UserRole>(['donor', 'admin', 'secretary', 'president', 'super_admin']);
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
const VALID_DONATION_STATUSES = new Set(['pending', 'verified', 'rejected']);
const VALID_CAMP_STATUSES = new Set(['upcoming', 'live', 'completed']);
const VALID_POST_TYPES = new Set<CommunityPostType>([
  'story',
  'achievement',
  'volunteer',
  'discussion',
  'announcement',
  'certificate',
  'video_story',
  'general',
]);
const VALID_VIDEO_CATEGORIES = new Set<string>(VIDEO_STORY_CATEGORIES);
const VALID_VIDEO_OVERLAY_ACCENTS = new Set<string>(VIDEO_OVERLAY_ACCENTS);
const videoStoryViewCooldowns = new Map<string, number>();
const VIDEO_VIEW_COOLDOWN_MS = 10 * 60 * 1000;
const VALID_REACTION_TYPES = new Set<ReactionType>(['like', 'salute', 'inspire', 'support']);
const VALID_POST_VISIBILITIES = new Set<PostVisibility>(['community', 'followers']);
const VALID_REPORT_REASONS = new Set<ReportReason>([
  'blood_request_misplaced',
  'spam',
  'harassment',
  'misinformation',
  'privacy',
  'other',
]);
const VALID_REPORT_ACTIONS = new Set(['dismiss', 'resolve', 'remove_post']);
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
const DEFAULT_AVATAR_URL = '';

let cachedSupabaseAdmin: SupabaseClient | null = null;
let cachedSupabaseAdminKey = '';
let cachedSupabaseAuth: SupabaseClient | null = null;
let cachedSupabaseAuthKey = '';
let normalizedTableWarningLogged = false;
let rlsWarningLogged = false;

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
}

function isLikelyAnonSupabaseKey(key: string): boolean {
  if (!key) return true;
  if (key.startsWith('sb_publishable_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return payload?.role === 'anon' || payload?.role === 'authenticated';
  } catch {
    return false;
  }
}

function normalizeSupabaseUrl(raw?: string): string | null {
  const trimmed = raw?.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return trimmed;
  } catch {
    return null;
  }
}

function getSupabaseAdmin(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceRoleKey) return null;

  const key = `${url}::${serviceRoleKey.slice(0, 12)}`;
  if (!cachedSupabaseAdmin || cachedSupabaseAdminKey !== key) {
    cachedSupabaseAdmin = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedSupabaseAdminKey = key;
  }
  return cachedSupabaseAdmin;
}

let cachedDbReadyState: { ok: boolean; checkedAt: number } | null = null;

async function getOperationalSupabase(): Promise<SupabaseClient | null> {
  const client = getSupabaseAdmin();
  if (!client) return null;
  const now = Date.now();
  if (cachedDbReadyState && now - cachedDbReadyState.checkedAt < 15_000) {
    return cachedDbReadyState.ok ? client : null;
  }
  try {
    const [donorRes, reqRes] = await Promise.all([
      client.from('donors').select('id').limit(1),
      client.from('blood_requests').select('id').limit(1),
    ]);
    const err = donorRes.error || reqRes.error;
    if (err) {
      logSchemaWarningOnce(donorRes.error ? 'donors.probe' : 'blood_requests.probe', err);
      cachedDbReadyState = { ok: false, checkedAt: now };
      return null;
    }
    cachedDbReadyState = { ok: true, checkedAt: now };
    return client;
  } catch (err) {
    logSchemaWarningOnce('donors.probe', err);
    cachedDbReadyState = { ok: false, checkedAt: now };
    return null;
  }
}

function getSupabaseAuthClient(): SupabaseClient | null {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const key =
    process.env.SUPABASE_ANON_KEY?.trim() ||
    process.env.VITE_SUPABASE_ANON_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;

  const cacheKey = `${url}::${key.slice(0, 12)}`;
  if (!cachedSupabaseAuth || cachedSupabaseAuthKey !== cacheKey) {
    cachedSupabaseAuth = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    cachedSupabaseAuthKey = cacheKey;
  }
  return cachedSupabaseAuth;
}

function isMissingRelationError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42P01' || code === 'PGRST205' || msg.includes('could not find the table') || msg.includes('does not exist');
}

function isRlsOrPermissionError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || '').toLowerCase();
  return code === '42501' || msg.includes('row-level security') || msg.includes('permission denied');
}

function logSchemaWarningOnce(context: string, err: any) {
  if (isRlsOrPermissionError(err) && !rlsWarningLogged) {
    rlsWarningLogged = true;
    console.warn(`[Supabase RLS] Write blocked on ${context}. Check SUPABASE_SERVICE_ROLE_KEY or run /supabase/schema.sql.`);
  } else if (isMissingRelationError(err) && !normalizedTableWarningLogged) {
    normalizedTableWarningLogged = true;
    console.warn(`[Supabase Schema] Missing relation (${context}). Run /supabase/schema.sql to enable all relational features.`);
  }
}

const CMS_DATA_DIR = path.resolve(process.cwd(), 'data');
const CMS_CONTENT_FILE = path.resolve(CMS_DATA_DIR, 'site-content.json');
const ROLE_OVERRIDES_FILE = path.resolve(CMS_DATA_DIR, 'role-overrides.json');
const CMS_UPLOADS_DIR = path.resolve(CMS_DATA_DIR, 'cms-uploads');
const SAFE_UPLOAD_FILENAME_RE = /^[a-zA-Z0-9._-]{4,120}$/;

function loadPersistedRoleOverrides(): Map<
  string,
  { authUserId?: string; role: UserRole; accountStatus: AccountStatus; lastSeenAt?: string }
> {
  const map = new Map<
    string,
    { authUserId?: string; role: UserRole; accountStatus: AccountStatus; lastSeenAt?: string }
  >();
  try {
    if (!fs.existsSync(ROLE_OVERRIDES_FILE)) return map;
    const raw = fs.readFileSync(ROLE_OVERRIDES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [donorId, entry] of Object.entries(parsed as Record<string, any>)) {
        if (!entry || typeof entry !== 'object') continue;
        const role = VALID_ROLES.has(entry.role) ? (entry.role as UserRole) : 'donor';
        const accountStatus: AccountStatus =
          entry.accountStatus === 'suspended' ? 'suspended' : 'active';
        map.set(donorId, {
          authUserId: typeof entry.authUserId === 'string' ? entry.authUserId : undefined,
          role,
          accountStatus,
          lastSeenAt: typeof entry.lastSeenAt === 'string' ? entry.lastSeenAt : undefined,
        });
      }
    }
  } catch (err) {
    console.warn('[RBAC] Unable to read persisted role-overrides.json:', err);
  }
  return map;
}

function persistRoleOverridesToDisk() {
  try {
    ensureCmsDataDirs();
    const serialized: Record<
      string,
      { authUserId?: string; role: UserRole; accountStatus: AccountStatus; lastSeenAt?: string }
    > = {};
    for (const [donorId, entry] of memoryStore.donorMetaOverlay.entries()) {
      serialized[donorId] = entry;
    }
    const tmpFile = `${ROLE_OVERRIDES_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(serialized, null, 2), 'utf8');
    fs.renameSync(tmpFile, ROLE_OVERRIDES_FILE);
  } catch (err) {
    console.warn('[RBAC] Unable to write role-overrides.json:', err);
  }
}

async function persistDonorRoleToDb(
  supabase: SupabaseClient,
  donorId: string,
  role: UserRole
): Promise<{ error: any }> {
  const res = await supabase.from('donors').update({ role }).eq('id', donorId);
  if (!res.error) return { error: null };
  // Graceful fallback if remote Supabase table still has a legacy CHECK constraint on ('donor','admin','super_admin')
  if (role === 'president' || role === 'secretary') {
    const fallbackRes = await supabase.from('donors').update({ role: 'admin' }).eq('id', donorId);
    if (!fallbackRes.error) return { error: null };
  }
  return { error: res.error };
}

function ensureCmsDataDirs() {
  try {
    fs.mkdirSync(CMS_DATA_DIR, { recursive: true });
    fs.mkdirSync(CMS_UPLOADS_DIR, { recursive: true });
  } catch {
    // Non-fatal in read-only environments; in-memory store continues to operate
  }
}

function loadPersistedSiteContent(): SiteContentOverride | null {
  try {
    if (!fs.existsSync(CMS_CONTENT_FILE)) return null;
    const raw = fs.readFileSync(CMS_CONTENT_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as SiteContentOverride;
    }
  } catch (err) {
    console.warn('[CMS] Unable to read persisted site-content.json:', err);
  }
  return null;
}

function persistSiteContentToDisk(content: SiteContentOverride | null) {
  try {
    ensureCmsDataDirs();
    if (!content) {
      if (fs.existsSync(CMS_CONTENT_FILE)) {
        fs.unlinkSync(CMS_CONTENT_FILE);
      }
      return;
    }
    const tmpFile = `${CMS_CONTENT_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(content, null, 2), 'utf8');
    fs.renameSync(tmpFile, CMS_CONTENT_FILE);
  } catch (err) {
    console.warn('[CMS] Unable to write site-content.json:', err);
  }
}

function resolveSafeCmsUploadPath(fileId: string): string | null {
  if (!SAFE_UPLOAD_FILENAME_RE.test(fileId)) return null;
  const resolved = path.resolve(CMS_UPLOADS_DIR, fileId);
  if (!resolved.startsWith(CMS_UPLOADS_DIR + path.sep)) return null;
  return resolved;
}

function persistCmsUploadToDisk(fileId: string, buffer: Buffer) {
  const targetPath = resolveSafeCmsUploadPath(fileId);
  if (!targetPath) return;
  try {
    ensureCmsDataDirs();
    fs.writeFileSync(targetPath, buffer);
  } catch (err) {
    console.warn('[CMS] Unable to persist uploaded media file to disk:', err);
  }
}

function readCmsUploadFromDisk(fileId: string): { buffer: Buffer; mimeType: string } | null {
  const targetPath = resolveSafeCmsUploadPath(fileId);
  if (!targetPath) return null;
  try {
    if (!fs.existsSync(targetPath)) return null;
    const buffer = fs.readFileSync(targetPath);
    const ext = path.extname(fileId).toLowerCase();
    const mimeType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
        ? 'image/webp'
        : ext === '.gif'
        ? 'image/gif'
        : 'image/jpeg';
    return { buffer, mimeType };
  } catch {
    return null;
  }
}

const VALID_EVENT_CATEGORIES = new Set<EventNewsCategory>([
  'Blood Drive',
  'Health Camp',
  'Humanitarian Relief',
  'Campus',
]);

const VALID_ACTION_TABS = new Set([
  'home',
  'find_blood',
  'blood_requests',
  'camps',
  'community',
  'our_works',
  'about',
  'contact',
  'leadership',
  'events_news',
  'leaderboard',
]);

function deriveInitialsFromName(name: string): string {
  const cleaned = name
    .replace(/\b(prof|dr|md|mr|mrs|ms)\.?/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SZ';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function sanitizeLeadershipList(
  rawList: unknown,
  committee: CommitteeType
): LeadershipMember[] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  const result: LeadershipMember[] = [];
  const maxItems = committee === 'executive' ? 35 : 60;
  for (const item of rawList.slice(0, maxItems)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanString(rec.name, 120);
    const designation = cleanString(rec.designation, 120);
    if (!name || !designation) continue;
    const id = cleanString(rec.id, 80) || `${committee}-${crypto.randomBytes(4).toString('hex')}`;
    const photoUrl = sanitizeCmsImageUrl(rec.photoUrl);
    const rawResp = Array.isArray(rec.responsibilities) ? rec.responsibilities : [];
    const responsibilities = rawResp
      .map((r) => cleanString(r, 240))
      .filter(Boolean)
      .slice(0, 12);
    const initialsInput = cleanString(rec.initials, 4).toUpperCase();
    result.push({
      id,
      committee,
      featured: Boolean(rec.featured),
      name,
      designation,
      affiliation: cleanString(rec.affiliation, 200),
      tenure: cleanString(rec.tenure, 80) || '2025–2026 Session',
      officeDesk: cleanString(rec.officeDesk, 140),
      photoUrl,
      initials: initialsInput || deriveInitialsFromName(name),
      speech: cleanString(rec.speech, 1200) || undefined,
      bio: cleanString(rec.bio, 1200),
      responsibilities,
    });
  }
  return result.length > 0 ? result : undefined;
}

function sanitizePastPresidentsList(rawList: unknown): PastPresidentRecord[] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  const result: PastPresidentRecord[] = [];
  for (const item of rawList.slice(0, 120)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = cleanString(rec.name, 120);
    if (!name) continue;
    const id = cleanString(rec.id, 80) || `past-${crypto.randomBytes(4).toString('hex')}`;
    const eraLabel = cleanString(rec.eraLabel, 60) || 'Tenure';
    const roleTitle = cleanString(rec.roleTitle, 80) || 'President';
    const spotlightRole = cleanString(rec.spotlightRole, 120) || `${roleTitle} (${eraLabel})`;
    const badgeLabel = cleanString(rec.badgeLabel, 40) || undefined;
    const photoUrl = sanitizeCmsImageUrl(rec.photoUrl);
    const initialsInput = cleanString(rec.initials, 4).toUpperCase();
    const contributions = (Array.isArray(rec.contributions) ? rec.contributions : [])
      .map((c) => cleanString(c, 220))
      .filter(Boolean)
      .slice(0, 12);
    result.push({
      id,
      eraLabel,
      fromDate: cleanString(rec.fromDate, 24) || '01/01/2025',
      toDate: cleanString(rec.toDate, 24) || 'Present',
      name,
      roleTitle,
      spotlightRole,
      badgeLabel,
      photoUrl,
      initials: initialsInput || deriveInitialsFromName(name),
      quote: cleanString(rec.quote, 600),
      bio: cleanString(rec.bio, 1200),
      contributions:
        contributions.length > 0
          ? contributions
          : ['Led voluntary blood donation and campus humanitarian service'],
      batchLabel: cleanString(rec.batchLabel, 120) || 'MBBS Alumni · SZMC',
      officeDesk: cleanString(rec.officeDesk, 120) || 'Unit Leadership',
    });
  }
  return result.length > 0 ? result : undefined;
}

function sanitizeProjectsList(rawList: unknown): OnGoingProjectItem[] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  const result: OnGoingProjectItem[] = [];
  for (const item of rawList.slice(0, 30)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = cleanString(rec.title, 160);
    if (!title) continue;
    const id = cleanString(rec.id, 80) || `proj-${crypto.randomBytes(4).toString('hex')}`;
    const actionTabRaw = cleanString(rec.actionTab, 40);
    const actionTab = VALID_ACTION_TABS.has(actionTabRaw) ? actionTabRaw : 'our_works';
    const highlights = (Array.isArray(rec.highlights) ? rec.highlights : [])
      .map((h) => cleanString(h, 240))
      .filter(Boolean)
      .slice(0, 10);
    result.push({
      id,
      title,
      category: cleanString(rec.category, 80) || 'Humanitarian Program',
      shortDescription: cleanString(rec.shortDescription, 420),
      fullOverview: cleanString(rec.fullOverview, 2000),
      location: cleanString(rec.location, 160),
      cadence: cleanString(rec.cadence, 120),
      highlights,
      imageUrl: sanitizeCmsImageUrl(rec.imageUrl) || '',
      relatedWorkId: cleanString(rec.relatedWorkId, 100) || 'voluntary-blood-donation',
      actionLabel: cleanString(rec.actionLabel, 80) || 'Explore Program',
      actionTab,
    });
  }
  return result.length > 0 ? result : undefined;
}

function sanitizeEventsList(rawList: unknown): EventNewsItem[] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  const result: EventNewsItem[] = [];
  for (const item of rawList.slice(0, 50)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const titleBn = cleanString(rec.titleBn, 260);
    const titleEn = cleanString(rec.titleEn, 260);
    if (!titleBn && !titleEn) continue;
    const catRaw = cleanString(rec.category, 40) as EventNewsCategory;
    const category: EventNewsCategory = VALID_EVENT_CATEGORIES.has(catRaw) ? catRaw : 'Campus';
    const paragraphs = (Array.isArray(rec.paragraphs) ? rec.paragraphs : [])
      .map((p) => cleanString(p, 1600))
      .filter(Boolean)
      .slice(0, 15);
    result.push({
      id: cleanString(rec.id, 80) || `evt-${crypto.randomBytes(4).toString('hex')}`,
      category,
      date: cleanString(rec.date, 30) || new Date().toISOString().slice(0, 10),
      displayDate: cleanString(rec.displayDate, 40) || new Date().toISOString().slice(0, 10),
      titleBn: titleBn || titleEn,
      titleEn: titleEn || titleBn,
      summary: cleanString(rec.summary, 600),
      venue: cleanString(rec.venue, 200),
      imageUrl: sanitizeCmsImageUrl(rec.imageUrl) || '',
      paragraphs,
    });
  }
  return result.length > 0 ? result : undefined;
}

function sanitizeCampaignsList(rawList: unknown): DonationCampaignItem[] | undefined {
  if (!Array.isArray(rawList)) return undefined;
  const result: DonationCampaignItem[] = [];
  for (const item of rawList.slice(0, 12)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const title = cleanString(rec.title, 160);
    if (!title) continue;
    const accentTone = rec.accentTone === 'emerald' ? 'emerald' : 'crimson';
    const whatSupportCovers = (Array.isArray(rec.whatSupportCovers) ? rec.whatSupportCovers : [])
      .map((p) => cleanString(p, 260))
      .filter(Boolean)
      .slice(0, 10);
    result.push({
      id: cleanString(rec.id, 80) || `camp-${crypto.randomBytes(4).toString('hex')}`,
      title,
      subtitle: cleanString(rec.subtitle, 140),
      impactNote: cleanString(rec.impactNote, 260),
      description: cleanString(rec.description, 1400),
      whatSupportCovers,
      inKindAccepted: cleanString(rec.inKindAccepted, 360),
      imageUrl: sanitizeCmsImageUrl(rec.imageUrl) || '',
      accentTone,
    });
  }
  return result.length > 0 ? result : undefined;
}

function sanitizeAboutContent(rawAbout: unknown): Partial<AboutPageContent> | undefined {
  if (!rawAbout || typeof rawAbout !== 'object') return undefined;
  const rec = rawAbout as Record<string, unknown>;
  const about: Partial<AboutPageContent> = {};
  const setStr = (key: keyof AboutPageContent, maxLen: number) => {
    if (typeof rec[key] === 'string') {
      (about as any)[key] = cleanString(rec[key], maxLen);
    }
  };
  setStr('pageSubtitle', 600);
  setStr('backgroundHeading', 120);
  setStr('pullQuote', 600);
  setStr('closingNote', 800);
  setStr('missionHeading', 120);
  setStr('missionText', 1400);
  setStr('visionHeading', 120);
  setStr('visionText', 1400);
  setStr('objectivesHeading', 120);
  setStr('pillarsHeading', 120);
  setStr('contactSubtitle', 600);

  if (Array.isArray(rec.backgroundParagraphs)) {
    const paras = rec.backgroundParagraphs
      .map((p) => cleanString(p, 1600))
      .filter(Boolean)
      .slice(0, 12);
    if (paras.length > 0) about.backgroundParagraphs = paras;
  }
  if (Array.isArray(rec.objectives)) {
    const objs = rec.objectives
      .map((o) => cleanString(o, 400))
      .filter(Boolean)
      .slice(0, 20);
    if (objs.length > 0) about.objectives = objs;
  }
  if (Array.isArray(rec.pillars)) {
    const pillars: AboutPillarItem[] = rec.pillars
      .slice(0, 8)
      .map((p, idx) => {
        const pr = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
        return {
          num: cleanString(pr.num, 8) || String(idx + 1).padStart(2, '0'),
          title: cleanString(pr.title, 120),
          desc: cleanString(pr.desc, 400),
        };
      })
      .filter((p) => p.title.length > 0);
    if (pillars.length > 0) about.pillars = pillars;
  }
  if (Array.isArray(rec.faqs)) {
    const faqs: ContactFaqItem[] = rec.faqs
      .slice(0, 20)
      .map((f) => {
        const fr = (f && typeof f === 'object' ? f : {}) as Record<string, unknown>;
        return {
          q: cleanString(fr.q, 280),
          a: cleanString(fr.a, 1200),
        };
      })
      .filter((f) => f.q.length > 0 && f.a.length > 0);
    if (faqs.length > 0) about.faqs = faqs;
  }
  return about;
}

function sanitizeHomepageContent(rawHome: unknown): Partial<HomepageCopyContent> | undefined {
  if (!rawHome || typeof rawHome !== 'object') return undefined;
  const rec = rawHome as Record<string, unknown>;
  const hp: Partial<HomepageCopyContent> = {};
  const setStr = (key: keyof HomepageCopyContent, maxLen: number) => {
    if (typeof rec[key] === 'string') {
      (hp as any)[key] = cleanString(rec[key], maxLen);
    }
  };
  if (
    rec.heroViewVariant === 'editorial_split' ||
    rec.heroViewVariant === 'centered' ||
    rec.heroViewVariant === 'alternate_wave'
  ) {
    hp.heroViewVariant = rec.heroViewVariant;
  }
  if (rec.impactHubVariant === 'compact_hub' || rec.impactHubVariant === 'classic') {
    hp.impactHubVariant = rec.impactHubVariant;
  }
  if (rec.unitNameLanguage === 'bn' || rec.unitNameLanguage === 'en') {
    hp.unitNameLanguage = rec.unitNameLanguage;
  }
  setStr('unitNameBn', 160);
  setStr('unitNameEn', 160);
  if (typeof rec.heroImageUrl === 'string') {
    const cleanUrl = sanitizeCmsImageUrl(rec.heroImageUrl);
    if (cleanUrl) hp.heroImageUrl = cleanUrl;
  }
  setStr('heroTrustNote', 240);
  setStr('journeyEyebrow', 120);
  setStr('journeyTitle', 180);
  setStr('journeyQuote', 320);
  setStr('communityEyebrow', 120);
  setStr('communityTitle', 180);
  setStr('executiveEyebrow', 120);
  setStr('executiveHeading', 140);
  setStr('executiveSubtitle', 400);
  setStr('advisoryEyebrow', 120);
  setStr('advisoryHeading', 140);
  setStr('advisorySubtitle', 400);
  setStr('projectsEyebrow', 120);
  setStr('projectsHeading', 140);
  setStr('projectsSubtitle', 400);
  setStr('eventsEyebrow', 120);
  setStr('eventsHeading', 140);
  setStr('eventsSubtitle', 400);
  setStr('noticeEyebrow', 120);
  setStr('noticeHeading', 140);
  setStr('noticeSubtitle', 400);
  setStr('campaignsEyebrow', 120);
  setStr('campaignsHeading', 160);
  setStr('campaignsSubtitle', 500);

  if (Array.isArray(rec.journeySteps)) {
    const steps: JourneyStepItem[] = rec.journeySteps
      .slice(0, 8)
      .map((s, idx) => {
        const sr = (s && typeof s === 'object' ? s : {}) as Record<string, unknown>;
        return {
          num: cleanString(sr.num, 8) || String(idx + 1).padStart(2, '0'),
          title: cleanString(sr.title, 80),
          desc: cleanString(sr.desc, 260),
        };
      })
      .filter((s) => s.title.length > 0);
    if (steps.length > 0) hp.journeySteps = steps;
  }
  return hp;
}

const VALID_CERT_MODES = new Set(['styled', 'uploaded']);
const VALID_CERT_THEMES = new Set(['parchment', 'ivory', 'crimson', 'emerald', 'slate']);
const VALID_CERT_BORDERS = new Set(['double', 'solid', 'ornate', 'none']);
const VALID_CERT_FONTS = new Set(['serif', 'modern']);
const VALID_CERT_BG_FITS = new Set(['cover', 'contain']);
const VALID_CERT_SCRIMS = new Set(['none', 'light', 'dark']);

function clampNum(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function sanitizeCertificateTemplateInput(
  raw: unknown,
  existing?: Partial<CertificateTemplateConfig>
): Partial<CertificateTemplateConfig> | undefined {
  if (!raw || typeof raw !== 'object') return existing;
  const r = raw as Record<string, unknown>;
  const out: Partial<CertificateTemplateConfig> = { ...(existing ?? {}) };

  if (typeof r.mode === 'string' && VALID_CERT_MODES.has(r.mode)) {
    out.mode = r.mode as CertificateTemplateConfig['mode'];
  }
  if (typeof r.themePreset === 'string' && VALID_CERT_THEMES.has(r.themePreset)) {
    out.themePreset = r.themePreset as CertificateTemplateConfig['themePreset'];
  }
  if (typeof r.borderStyle === 'string' && VALID_CERT_BORDERS.has(r.borderStyle)) {
    out.borderStyle = r.borderStyle as CertificateTemplateConfig['borderStyle'];
  }
  if (typeof r.fontStyle === 'string' && VALID_CERT_FONTS.has(r.fontStyle)) {
    out.fontStyle = r.fontStyle as CertificateTemplateConfig['fontStyle'];
  }
  if (typeof r.backgroundFit === 'string' && VALID_CERT_BG_FITS.has(r.backgroundFit)) {
    out.backgroundFit = r.backgroundFit as CertificateTemplateConfig['backgroundFit'];
  }
  if (typeof r.overlayScrim === 'string' && VALID_CERT_SCRIMS.has(r.overlayScrim)) {
    out.overlayScrim = r.overlayScrim as CertificateTemplateConfig['overlayScrim'];
  }
  if (typeof r.accentColor === 'string' && HEX_COLOR_RE.test(r.accentColor.trim())) {
    out.accentColor = r.accentColor.trim().toUpperCase();
  }
  if (typeof r.textColor === 'string' && HEX_COLOR_RE.test(r.textColor.trim())) {
    out.textColor = r.textColor.trim().toUpperCase();
  }

  const stringFields: Array<[keyof CertificateTemplateConfig, number]> = [
    ['orgTitle', 100],
    ['orgSubtitle', 180],
    ['certificateTitle', 120],
    ['presentedText', 160],
    ['bodyPrefix', 260],
    ['bodySuffix', 200],
    ['footerNote', 240],
    ['primarySignerName', 120],
    ['primarySignerTitle', 160],
    ['secondarySignerName', 120],
    ['secondarySignerTitle', 160],
  ];
  for (const [key, maxLen] of stringFields) {
    if (key in r && typeof r[key] === 'string') {
      (out as Record<string, unknown>)[key] = cleanString(r[key], maxLen);
    }
  }

  const urlFields: Array<keyof CertificateTemplateConfig> = [
    'customBackgroundUrl',
    'customLogoUrl',
    'signatureImageUrl',
    'secondarySignatureImageUrl',
    'sealImageUrl',
  ];
  for (const key of urlFields) {
    if (key in r) {
      const val = r[key];
      if (val === '' || val === null) {
        (out as Record<string, unknown>)[key] = '';
      } else if (typeof val === 'string') {
        const cleanUrl = sanitizeCmsImageUrl(val);
        if (cleanUrl) {
          (out as Record<string, unknown>)[key] = cleanUrl;
        }
      }
    }
  }

  const boolFields: Array<keyof CertificateTemplateConfig> = [
    'showLogo',
    'showOrgHeader',
    'showCertificateTitle',
    'showBodyText',
    'showAchievementBadge',
    'showWatermark',
    'showCornerOrnaments',
    'showQr',
    'showIssueMeta',
    'showSignatures',
    'showSeal',
  ];
  for (const key of boolFields) {
    if (key in r && typeof r[key] === 'boolean') {
      (out as Record<string, unknown>)[key] = r[key];
    }
  }

  if ('watermarkOpacity' in r) {
    out.watermarkOpacity = clampNum(r.watermarkOpacity, 0, 40, existing?.watermarkOpacity ?? 6);
  }
  if ('backgroundOpacity' in r) {
    out.backgroundOpacity = clampNum(r.backgroundOpacity, 20, 100, existing?.backgroundOpacity ?? 100);
  }
  if ('overlayScrimOpacity' in r) {
    out.overlayScrimOpacity = clampNum(r.overlayScrimOpacity, 0, 80, existing?.overlayScrimOpacity ?? 25);
  }
  if ('nameYPercent' in r) {
    out.nameYPercent = clampNum(r.nameYPercent, 15, 78, existing?.nameYPercent ?? 44);
  }
  if ('detailsYPercent' in r) {
    out.detailsYPercent = clampNum(r.detailsYPercent, 25, 86, existing?.detailsYPercent ?? 60);
  }
  if ('footerYPercent' in r) {
    out.footerYPercent = clampNum(r.footerYPercent, 60, 94, existing?.footerYPercent ?? 84);
  }

  out.updatedAt = new Date().toISOString();
  return out;
}

function sanitizeSiteContentInput(body: unknown, actorEmail: string): SiteContentOverride {
  const rec = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const existing = memoryStore.siteContent ?? {};
  return {
    executiveCommittee: sanitizeLeadershipList(rec.executiveCommittee, 'executive') ?? existing.executiveCommittee,
    advisoryCommittee: sanitizeLeadershipList(rec.advisoryCommittee, 'advisory') ?? existing.advisoryCommittee,
    pastPresidents: sanitizePastPresidentsList(rec.pastPresidents) ?? existing.pastPresidents,
    about: sanitizeAboutContent(rec.about) ?? existing.about,
    ongoingProjects: sanitizeProjectsList(rec.ongoingProjects) ?? existing.ongoingProjects,
    eventsAndNews: sanitizeEventsList(rec.eventsAndNews) ?? existing.eventsAndNews,
    donationCampaigns: sanitizeCampaignsList(rec.donationCampaigns) ?? existing.donationCampaigns,
    achievements: Array.isArray(rec.achievements)
      ? rec.achievements
          .slice(0, 24)
          .map((item, idx) => {
            const r = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
            const title = cleanString(r.title, 180);
            if (!title) return null;
            return {
              id: cleanString(r.id, 80) || `ach-${idx + 1}`,
              badgeLabel: cleanString(r.badgeLabel, 40) || 'Achievement',
              title,
              summary: cleanString(r.summary, 420),
              displayDate: cleanString(r.displayDate, 40),
              venue: cleanString(r.venue, 160),
              impactLabel: cleanString(r.impactLabel, 60) || undefined,
              imageUrl:
                typeof r.imageUrl === 'string'
                  ? sanitizeCmsImageUrl(r.imageUrl) || ''
                  : '',
              paragraphs: Array.isArray(r.paragraphs)
                ? r.paragraphs.map((p) => cleanString(p, 1200)).filter(Boolean).slice(0, 12)
                : [],
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item))
      : existing.achievements,
    homepage: sanitizeHomepageContent(rec.homepage) ?? existing.homepage,
    certificateTemplate: sanitizeCertificateTemplateInput(
      rec.certificateTemplate,
      existing.certificateTemplate
    ),
    updatedAt: new Date().toISOString(),
    updatedBy: actorEmail,
  };
}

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
  siteContent: SiteContentOverride | null;
  userActivityLogs: UserActivityLog[];
  adminAuditLogs: AdminAuditLog[];
  credentials: Map<string, LocalCredential>;
  donorMetaOverlay: Map<string, { authUserId?: string; role: UserRole; accountStatus: AccountStatus; lastSeenAt?: string }>;
  campRegistrations: Map<string, Set<string>>;
  postLikes: Map<string, Set<string>>;
  postReactions: Map<string, Map<string, ReactionType>>;
  postBookmarks: Map<string, Set<string>>;
  donorFollows: Map<string, Set<string>>;
  donorBlocks: Map<string, Set<string>>;
  communityReports: CommunityReport[];
  requestPledges: Map<string, Set<string>>;
  notificationReads: Map<string, Set<string>>;
  contactRequests: Array<{
    id: string;
    targetDonorId: string;
    requesterDonorId?: string;
    requesterName: string;
    requesterPhone: string;
    reason: string;
    createdAt: string;
  }>;
  uploadedFiles: Map<string, { buffer: Buffer; mimeType: string; ownerDonorId: string; isPrivate: boolean }>;
  revokedTokenHashes: Set<string>;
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
  siteContent: loadPersistedSiteContent(),
  userActivityLogs: structuredClone(INITIAL_USER_ACTIVITY_LOGS),
  adminAuditLogs: structuredClone(INITIAL_ADMIN_AUDIT_LOGS),
  credentials: new Map(),
  donorMetaOverlay: loadPersistedRoleOverrides(),
  campRegistrations: new Map(),
  postLikes: new Map(),
  postReactions: new Map(),
  postBookmarks: new Map(),
  donorFollows: new Map(),
  donorBlocks: new Map(),
  communityReports: [],
  requestPledges: new Map(),
  notificationReads: new Map(),
  contactRequests: [],
  uploadedFiles: new Map(),
  revokedTokenHashes: new Set(),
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

if (memoryStore.donorMetaOverlay.size > 0) {
  memoryStore.donors = memoryStore.donors.map(applyDonorOverlay);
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

  if (!isRlsOrPermissionError(res.error)) {
    const { auth_user_id: _a, role: _r, account_status: _s, last_seen_at: _l, ...legacyRow } = fullRow;
    const legacyRes = await supabase.from('donors').upsert(legacyRow);
    if (!legacyRes.error) return legacyRes;
    logSchemaWarningOnce('donors', legacyRes.error);
    return legacyRes;
  }

  logSchemaWarningOnce('donors', res.error);
  return res;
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

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signLocalToken(payload: { sub: string; email: string; exp: number }): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SIGNING_KEY).update(data).digest('base64url');
  return `local.${data}.${sig}`;
}

function verifyLocalToken(token: string): { sub: string; email: string } | null {
  if (memoryStore.revokedTokenHashes.has(hashToken(token))) return null;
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

function parseCookies(req: Request): Record<string, string> {
  const raw = req.headers.cookie;
  if (!raw) return {};
  const result: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function setSessionCookie(req: Request, res: Response, token: string, rememberMe = true) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps,
    path: '/',
    ...(rememberMe ? { maxAge: SESSION_TTL_REMEMBERED_MS } : {}),
  });
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: isHttps ? 'none' : 'lax',
    secure: isHttps,
    path: '/',
  });
  if (isHttps) {
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'none',
      secure: true,
      partitioned: true,
      path: '/',
    } as any);
  }
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const bearer = header.slice('Bearer '.length).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function cleanString(value: unknown, maxLength = 300): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isValidIsoCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function normalizeHostHeader(raw: string): string {
  return raw.split(',')[0].trim().toLowerCase();
}

function urlMatchesRequestHost(urlString: string, requestHost: string): boolean {
  if (!urlString || !requestHost) return false;
  try {
    const parsed = new URL(urlString);
    const urlHost = parsed.host.toLowerCase();
    if (urlHost === requestHost) return true;
    const stripDefaultPort = (h: string, proto: string) =>
      proto === 'https:' ? h.replace(/:443$/, '') : proto === 'http:' ? h.replace(/:80$/, '') : h;
    return (
      stripDefaultPort(parsed.host.toLowerCase(), parsed.protocol) ===
      stripDefaultPort(requestHost, parsed.protocol)
    );
  } catch {
    return false;
  }
}

function sanitizeDonorForViewer(donor: Donor, viewer?: AuthUser | null): Donor | null {
  const isPrivileged = isStaffRole(viewer?.role);
  const isSelf = viewer?.donorId === donor.id;
  if (isPrivileged || isSelf) {
    return donor;
  }
  if (donor.accountStatus === 'suspended' || donor.privacyLevel === 'private') {
    return null;
  }
  if (donor.privacyLevel === 'limited') {
    return {
      ...donor,
      phoneNumber: maskPhone(donor.phoneNumber),
      email: '',
      districtArea: 'SZMC / Bogura Region',
    };
  }
  return {
    ...donor,
    phoneNumber:
      donor.contactPreference === 'hide_contact' ? 'Protected (Admin Desk)' : maskPhone(donor.phoneNumber),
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
    privacyLevel: VALID_PRIVACIES.has(row.privacy_level) ? row.privacy_level : 'public',
    contactPreference: VALID_CONTACT_PREFS.has(row.contact_preference) ? row.contact_preference : 'allow_request',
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
    requesterDonorId: row.requester_donor_id ?? undefined,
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

function toRequestRow(reqItem: BloodRequest, includeRequesterDonorId = true) {
  const row: Record<string, any> = {
    id: reqItem.id,
    requester_name: reqItem.requesterName,
    contact_phone: reqItem.contactPhone,
    blood_group: reqItem.bloodGroup,
    units_required: reqItem.unitsRequired,
    hospital_location: reqItem.hospitalLocation,
    required_date: reqItem.requiredDate,
    required_time: reqItem.requiredTime,
    urgency: reqItem.urgency,
    additional_info: reqItem.additionalInfo ?? null,
    status: reqItem.status,
    verified_by: reqItem.verifiedBy ?? null,
    created_at: reqItem.createdAt,
    responses_count: reqItem.responsesCount,
  };
  if (includeRequesterDonorId) {
    row.requester_donor_id = reqItem.requesterDonorId ?? null;
  }
  return row;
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
    proofUrl: row.proof_url ?? undefined,
  };
}

function toDonationRow(record: DonationRecord, includeProofUrl = true) {
  const row: Record<string, any> = {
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
  if (includeProofUrl && record.proofUrl !== undefined) {
    row.proof_url = record.proofUrl ?? null;
  }
  return row;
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

function emptyReactionCounts(): Record<ReactionType, number> {
  return { like: 0, salute: 0, inspire: 0, support: 0 };
}

function normalizeReactionCounts(raw: unknown, fallbackLikes = 0): Record<ReactionType, number> {
  const base = emptyReactionCounts();
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    base.like = Math.max(0, Number(obj.like ?? 0) || 0);
    base.salute = Math.max(0, Number(obj.salute ?? 0) || 0);
    base.inspire = Math.max(0, Number(obj.inspire ?? 0) || 0);
    base.support = Math.max(0, Number(obj.support ?? 0) || 0);
  }
  const sum = base.like + base.salute + base.inspire + base.support;
  if (sum === 0 && fallbackLikes > 0) {
    base.like = fallbackLikes;
  }
  return base;
}

function mapPostRow(row: Record<string, any>): CommunityPost {
  const likesCount = Number(row.likes_count ?? 0);
  return {
    id: String(row.id),
    authorId: String(row.author_id),
    authorName: String(row.author_name),
    authorBatch: String(row.author_batch),
    authorBloodGroup: row.author_blood_group as BloodGroup,
    authorAvatar: String(row.author_avatar || DEFAULT_AVATAR_URL),
    postType: (VALID_POST_TYPES.has(row.post_type) ? row.post_type : 'general') as CommunityPostType,
    visibility: (row.visibility === 'followers' ? 'followers' : 'community') as PostVisibility,
    isPinned: Boolean(row.is_pinned),
    content: String(row.content),
    imageUrl: row.image_url ?? undefined,
    donationNumber: row.donation_number ?? undefined,
    achievementTitle: row.achievement_title ?? undefined,
    mentions: Array.isArray(row.mentions) ? row.mentions.map(String) : [],
    likesCount,
    hasLiked: false,
    reactions: normalizeReactionCounts(row.reactions, likesCount),
    userReaction: null,
    isBookmarked: false,
    bookmarksCount: 0,
    comments: Array.isArray(row.comments) ? row.comments : [],
    timestamp: String(row.timestamp),
    createdAt: row.created_at ? String(row.created_at) : undefined,
    videoUrl: row.video_url ? String(row.video_url) : undefined,
    videoId: row.video_id ? String(row.video_id) : undefined,
    videoTitle: row.video_title ? String(row.video_title) : undefined,
    videoCategory: row.video_category ? String(row.video_category) : undefined,
    videoDonorName: row.video_donor_name ? String(row.video_donor_name) : undefined,
    videoDonorBatch: row.video_donor_batch ? String(row.video_donor_batch) : undefined,
    videoDuration: row.video_duration ? String(row.video_duration) : undefined,
    videoSeriesLabel: row.video_series_label ? String(row.video_series_label) : undefined,
    viewsCount: Number.isFinite(Number(row.views_count)) ? Math.max(0, Number(row.views_count)) : 0,
    overlayLine1: row.overlay_line_1 ? String(row.overlay_line_1) : undefined,
    overlayLine2: row.overlay_line_2 ? String(row.overlay_line_2) : undefined,
    overlayAccent:
      row.overlay_accent && VALID_VIDEO_OVERLAY_ACCENTS.has(String(row.overlay_accent))
        ? (String(row.overlay_accent) as VideoOverlayAccent)
        : undefined,
    showOverlayText: row.show_overlay_text === false ? false : true,
    featuredDonorId: row.featured_donor_id ? String(row.featured_donor_id) : undefined,
    featuredQuote: row.featured_quote ? String(row.featured_quote) : undefined,
    featuredPortraitUrl: row.featured_portrait_url ? String(row.featured_portrait_url) : undefined,
    featuredDonationLabel: row.featured_donation_label ? String(row.featured_donation_label) : undefined,
    featuredCtaLabel: row.featured_cta_label ? String(row.featured_cta_label) : undefined,
    isFeaturedStory: Boolean(row.is_featured_story),
    isPublished: row.is_published !== false,
    showInFeed: row.show_in_feed !== false,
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
    visibility: post.visibility ?? 'community',
    is_pinned: Boolean(post.isPinned),
    content: post.content,
    image_url: post.imageUrl ?? null,
    donation_number: post.donationNumber ?? null,
    achievement_title: post.achievementTitle ?? null,
    mentions: post.mentions ?? [],
    reactions: post.reactions ?? emptyReactionCounts(),
    likes_count: post.likesCount,
    has_liked: false,
    comments: post.comments,
    timestamp: post.timestamp,
    video_url: post.videoUrl ?? null,
    video_id: post.videoId ?? null,
    video_title: post.videoTitle ?? null,
    video_category: post.videoCategory ?? null,
    video_donor_name: post.videoDonorName ?? null,
    video_donor_batch: post.videoDonorBatch ?? null,
    video_duration: post.videoDuration ?? null,
    video_series_label: post.videoSeriesLabel ?? null,
    views_count: Math.max(0, Math.round(Number(post.viewsCount ?? 0))),
    overlay_line_1: post.overlayLine1 ?? null,
    overlay_line_2: post.overlayLine2 ?? null,
    overlay_accent: post.overlayAccent ?? null,
    show_overlay_text: post.showOverlayText !== false,
    featured_donor_id: post.featuredDonorId ?? null,
    featured_quote: post.featuredQuote ?? null,
    featured_portrait_url: post.featuredPortraitUrl ?? null,
    featured_donation_label: post.featuredDonationLabel ?? null,
    featured_cta_label: post.featuredCtaLabel ?? null,
    is_featured_story: Boolean(post.isFeaturedStory),
    is_published: post.isPublished !== false,
    show_in_feed: post.showInFeed !== false,
  };
}

function toLegacyPostRow(post: CommunityPost) {
  const legacyType =
    post.postType === 'story' ||
    post.postType === 'achievement' ||
    post.postType === 'certificate' ||
    post.postType === 'general'
      ? post.postType
      : 'general';
  return {
    id: post.id,
    author_id: post.authorId,
    author_name: post.authorName,
    author_batch: post.authorBatch,
    author_blood_group: post.authorBloodGroup,
    author_avatar: post.authorAvatar,
    post_type: legacyType,
    content: post.content,
    image_url: post.imageUrl ?? null,
    donation_number: post.donationNumber ?? null,
    achievement_title: post.achievementTitle ?? null,
    likes_count: post.likesCount,
    has_liked: false,
    comments: post.comments,
    timestamp: post.timestamp,
  };
}

function parseMentionedDonors(
  text: string,
  allDonors: Donor[],
  excludeDonorId?: string
): Donor[] {
  if (!text || !text.includes('@')) return [];
  const lowerText = text.toLowerCase();
  const matched: Donor[] = [];
  const seen = new Set<string>();

  for (const d of allDonors) {
    if (d.id === excludeDonorId) continue;
    if (d.privacyLevel === 'private' || d.accountStatus === 'suspended') continue;
    const fullHandle = `@${d.fullName.toLowerCase()}`;
    const firstToken = d.fullName.split(/\s+/)[0]?.toLowerCase() ?? '';
    const compactHandle = `@${d.fullName.replace(/\s+/g, '').toLowerCase()}`;
    const matchedFull = lowerText.includes(fullHandle) || lowerText.includes(compactHandle);
    const matchedFirst =
      firstToken.length >= 4 &&
      new RegExp(`@${firstToken.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z0-9_])`, 'i').test(text);
    if ((matchedFull || matchedFirst) && !seen.has(d.id)) {
      seen.add(d.id);
      matched.push(d);
      if (matched.length >= 8) break;
    }
  }
  return matched;
}

function isBlockedBetween(
  donorA: string | undefined,
  donorB: string | undefined,
  blocksByBlocker: Map<string, Set<string>>
): boolean {
  if (!donorA || !donorB || donorA === donorB) return false;
  return Boolean(blocksByBlocker.get(donorA)?.has(donorB) || blocksByBlocker.get(donorB)?.has(donorA));
}

function buildCommunitySocialFromMaps(
  viewer: AuthUser | null,
  followsByFollower: Map<string, Set<string>>,
  bookmarksByDonor: Map<string, Set<string>>,
  blocksByBlocker: Map<string, Set<string>>,
  reports: CommunityReport[]
): CommunitySocialState {
  const viewerId = viewer?.donorId;
  const isStaff = isStaffRole(viewer?.role);
  const followingIds = viewerId ? Array.from(followsByFollower.get(viewerId) ?? []) : [];
  const followerCounts: Record<string, number> = {};
  const followerIds: string[] = [];
  const followingMap: Record<string, string[]> = {};

  for (const [followerId, set] of followsByFollower.entries()) {
    const arr = Array.from(set);
    if (arr.length > 0) followingMap[followerId] = arr;
    for (const targetId of arr) {
      followerCounts[targetId] = (followerCounts[targetId] ?? 0) + 1;
      if (viewerId && targetId === viewerId) {
        followerIds.push(followerId);
      }
    }
  }

  return {
    followingIds,
    followerIds,
    followerCounts,
    followingMap,
    bookmarkedPostIds: viewerId ? Array.from(bookmarksByDonor.get(viewerId) ?? []) : [],
    blockedDonorIds: viewerId ? Array.from(blocksByBlocker.get(viewerId) ?? []) : [],
    ...(isStaff ? { reports } : {}),
  };
}

function enrichAndFilterPostsForViewer(
  rawPosts: CommunityPost[],
  allDonors: Donor[],
  viewer: AuthUser | null,
  followsByFollower: Map<string, Set<string>>,
  bookmarksByDonor: Map<string, Set<string>>,
  blocksByBlocker: Map<string, Set<string>>,
  reactionsByPost: Map<string, Map<string, ReactionType>>,
  legacyLikedPostIds: Set<string>
): CommunityPost[] {
  const viewerId = viewer?.donorId;
  const isStaff = isStaffRole(viewer?.role);
  const donorById = new Map(allDonors.map((d) => [d.id, d]));
  const viewerFollowing = viewerId ? followsByFollower.get(viewerId) ?? new Set<string>() : new Set<string>();
  const viewerBookmarks = viewerId ? bookmarksByDonor.get(viewerId) ?? new Set<string>() : new Set<string>();

  const bookmarkCounts = new Map<string, number>();
  for (const set of bookmarksByDonor.values()) {
    for (const pid of set) {
      bookmarkCounts.set(pid, (bookmarkCounts.get(pid) ?? 0) + 1);
    }
  }

  return rawPosts
    .filter((post) => {
      if (post.postType === 'video_story' && post.isPublished === false && !isExecutiveRole(viewer?.role)) {
        return false;
      }
      if (viewerId && !isStaff && isBlockedBetween(viewerId, post.authorId, blocksByBlocker)) {
        return false;
      }
      if (post.visibility === 'followers') {
        if (!viewerId) return false;
        if (!isStaff && post.authorId !== viewerId && !viewerFollowing.has(post.authorId)) {
          return false;
        }
      }
      return true;
    })
    .map((post) => {
      const author = donorById.get(post.authorId);
      const postReactionMap = reactionsByPost.get(post.id);
      const baseReactions = normalizeReactionCounts(post.reactions, post.likesCount);
      const userReaction: ReactionType | null = viewerId
        ? postReactionMap?.get(viewerId) ?? (legacyLikedPostIds.has(post.id) ? 'like' : null)
        : null;
      const totalReactions =
        baseReactions.like + baseReactions.salute + baseReactions.inspire + baseReactions.support;
      const likesCount = Math.max(totalReactions, post.likesCount);

      const safeComments = (post.comments ?? [])
        .filter((c) => !(viewerId && !isStaff && c.authorId && isBlockedBetween(viewerId, c.authorId, blocksByBlocker)))
        .map((c) => {
          const cAuthor = c.authorId ? donorById.get(c.authorId) : undefined;
          return {
            ...c,
            authorBatch: c.authorBatch ?? cAuthor?.batch,
            authorBloodGroup: c.authorBloodGroup ?? cAuthor?.bloodGroup,
            authorVerified: c.authorVerified ?? cAuthor?.isVerifiedDonor,
          };
        });

      return {
        ...post,
        authorRole: author?.role ?? post.authorRole ?? 'donor',
        authorVerified: author?.isVerifiedDonor ?? post.authorVerified ?? false,
        authorDonationCount: author?.donationCount ?? post.authorDonationCount ?? 0,
        visibility: post.visibility ?? 'community',
        isPinned: Boolean(post.isPinned),
        reactions: baseReactions,
        userReaction,
        hasLiked: Boolean(userReaction),
        likesCount,
        isBookmarked: viewerBookmarks.has(post.id),
        bookmarksCount: bookmarkCounts.get(post.id) ?? 0,
        comments: safeComments,
      };
    })
    .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)));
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
    isRegistered: false,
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
    is_registered: false,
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
    entityId: row.entity_id ?? undefined,
  };
}

function toNotificationRow(notif: InternalNotification, includeEntityId = true) {
  const row: Record<string, any> = {
    id: notif.id,
    user_id: notif.userId,
    type: notif.type,
    title: notif.title,
    message: notif.message,
    timestamp: notif.timestamp,
    is_read: notif.isRead,
    action_url: notif.actionUrl ?? null,
  };
  if (includeEntityId) {
    row.entity_id = notif.entityId ?? null;
  }
  return row;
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
    createdByRole: VALID_ROLES.has(row.created_by_role) ? row.created_by_role : 'admin',
    createdAt: String(row.created_at),
  };
}

function toNoticeRow(notice: Notice, legacyRole = false) {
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
    created_by_role:
      legacyRole && (notice.createdByRole === 'president' || notice.createdByRole === 'secretary')
        ? 'admin'
        : notice.createdByRole,
    created_at: notice.createdAt,
  };
}

function mapSiteSettingsRow(row: Record<string, any>): SiteSettings {
  return {
    id: String(row.id || 'global'),
    themeMode:
      row.theme_mode === 'dark'
        ? 'dark'
        : row.theme_mode === 'light'
        ? 'light'
        : DEFAULT_SITE_SETTINGS.themeMode,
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
    borderRadius: Number(row.border_radius ?? DEFAULT_SITE_SETTINGS.borderRadius),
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
  const detailsObj = row.details && typeof row.details === 'object' ? row.details : {};
  const resolvedRole: UserRole =
    VALID_ROLES.has(detailsObj._actorRole)
      ? detailsObj._actorRole
      : VALID_ROLES.has(row.actor_role)
      ? row.actor_role
      : 'admin';
  return {
    id: String(row.id),
    actorId: String(row.actor_id),
    actorEmail: String(row.actor_email),
    actorRole: resolvedRole,
    action: String(row.action),
    targetTable: String(row.target_table),
    targetId: String(row.target_id),
    details: detailsObj,
    createdAt: String(row.created_at),
  };
}

function toAdminAuditRow(log: AdminAuditLog, legacyRole = false) {
  return {
    id: log.id,
    actor_id: log.actorId,
    actor_email: log.actorEmail,
    actor_role:
      legacyRole && (log.actorRole === 'president' || log.actorRole === 'secretary')
        ? 'admin'
        : log.actorRole,
    action: log.action,
    target_table: log.targetTable,
    target_id: log.targetId,
    details: { ...log.details, _actorRole: log.actorRole },
    created_at: log.createdAt,
  };
}

async function insertNotificationResilient(supabase: SupabaseClient | null, notif: InternalNotification) {
  if (!supabase) {
    memoryStore.notifications = [notif, ...memoryStore.notifications];
    return { error: null };
  }
  const res = await supabase.from('notifications').insert(toNotificationRow(notif, true));
  if (!res.error) return res;
  // Retry without entity_id if migration hasn't run yet
  const legacyRes = await supabase.from('notifications').insert(toNotificationRow(notif, false));
  if (legacyRes.error) {
    logSchemaWarningOnce('notifications', legacyRes.error);
    memoryStore.notifications = [notif, ...memoryStore.notifications];
  }
  return legacyRes;
}

async function insertRequestResilient(supabase: SupabaseClient | null, reqItem: BloodRequest) {
  if (!supabase) {
    memoryStore.requests = [reqItem, ...memoryStore.requests];
    return { error: null };
  }
  const res = await supabase.from('blood_requests').insert(toRequestRow(reqItem, true));
  if (!res.error) return res;
  const legacyRes = await supabase.from('blood_requests').insert(toRequestRow(reqItem, false));
  if (legacyRes.error) logSchemaWarningOnce('blood_requests', legacyRes.error);
  return legacyRes;
}

async function insertDonationResilient(supabase: SupabaseClient | null, record: DonationRecord) {
  if (!supabase) {
    memoryStore.donationRecords = [record, ...memoryStore.donationRecords];
    return { error: null };
  }
  const res = await supabase.from('donation_records').insert(toDonationRow(record, true));
  if (!res.error) return res;
  const legacyRes = await supabase.from('donation_records').insert(toDonationRow(record, false));
  if (legacyRes.error) logSchemaWarningOnce('donation_records', legacyRes.error);
  return legacyRes;
}

async function notifyCompatibleDonorsForRequest(
  supabase: SupabaseClient | null,
  requestRecord: BloodRequest
): Promise<InternalNotification[]> {
  const compatibleGroups = new Set(getCompatibleDonorsFor(requestRecord.bloodGroup));
  let candidates: Donor[] = memoryStore.donors;

  if (supabase) {
    const { data, error } = await supabase
      .from('donors')
      .select('*')
      .eq('availability_status', 'available')
      .eq('account_status', 'active');
    if (!error && Array.isArray(data)) {
      candidates = data.map((r) => applyDonorOverlay(mapDonorRow(r)));
    }
  }

  const matched = candidates.filter(
    (d) =>
      d.availabilityStatus === 'available' &&
      d.accountStatus === 'active' &&
      compatibleGroups.has(d.bloodGroup) &&
      d.id !== requestRecord.requesterDonorId
  );

  const created: InternalNotification[] = matched.slice(0, 100).map((d, idx) => ({
    id: `${makeId('notif')}-${idx}`,
    userId: d.id,
    type: 'emergency',
    title: `${requestRecord.urgency.toUpperCase()} ${requestRecord.bloodGroup} Blood Match`,
    message: `${requestRecord.unitsRequired} unit(s) needed at ${requestRecord.hospitalLocation} (${requestRecord.requiredTime}).`,
    timestamp: 'Just now',
    isRead: false,
    entityId: requestRecord.id,
  }));

  if (created.length === 0) return [];

  if (supabase) {
    const { error } = await supabase.from('notifications').insert(created.map((n) => toNotificationRow(n, true)));
    if (error) {
      await supabase.from('notifications').insert(created.map((n) => toNotificationRow(n, false)));
    }
  } else {
    memoryStore.notifications = [...created, ...memoryStore.notifications];
  }
  return created;
}

async function recordUserActivity(
  supabase: SupabaseClient | null,
  req: Request,
  user: { id: string; email: string; role: UserRole },
  eventType: UserActivityLog['eventType'],
  summary: string
) {
  const entry: UserActivityLog = {
    id: makeId('act'),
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
    id: makeId('aud'),
    actorId: actor.id,
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    targetTable,
    targetId,
    details,
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    const { error } = await supabase.from('admin_audit_logs').insert(toAdminAuditRow(entry, false));
    if (error) {
      const legacyRes = await supabase.from('admin_audit_logs').insert(toAdminAuditRow(entry, true));
      if (legacyRes.error) {
        memoryStore.adminAuditLogs = [entry, ...memoryStore.adminAuditLogs].slice(0, 500);
      }
    }
  } else {
    memoryStore.adminAuditLogs = [entry, ...memoryStore.adminAuditLogs].slice(0, 500);
  }
}

async function seedInitialDataIfEmpty(supabase: SupabaseClient): Promise<boolean> {
  const allowSeed =
    process.env.SEED_DEMO_DATA === 'true' ||
    (process.env.SEED_DEMO_DATA !== 'false' && process.env.NODE_ENV !== 'production');

  const { data: existingDonors, error } = await supabase.from('donors').select('id').limit(1);
  if (error) throw error;

  let writeBlocked = false;

  if (allowSeed) {
    if (!existingDonors || existingDonors.length === 0) {
      const { error: seedErr } = await supabase.from('donors').upsert(INITIAL_DONORS.map(toDonorRow));
      if (seedErr) {
        logSchemaWarningOnce('donors.seed', seedErr);
        writeBlocked = true;
      }
    }

    const seedTable = async (table: string, rows: any[]) => {
      const { data: ex } = await supabase.from(table).select('id').limit(1);
      if (!ex || ex.length === 0) {
        const { error: err } = await supabase.from(table).upsert(rows);
        if (err) {
          logSchemaWarningOnce(`${table}.seed`, err);
          if (isRlsOrPermissionError(err)) writeBlocked = true;
        }
      }
    };

    await seedTable('blood_requests', INITIAL_REQUESTS.map((r) => toRequestRow(r, false)));
    await seedTable('donation_records', INITIAL_DONATION_RECORDS.map((r) => toDonationRow(r, false)));
    await seedTable('certificates', INITIAL_CERTIFICATES.map(toCertificateRow));
    await seedTable('community_posts', INITIAL_POSTS.map(toPostRow));
    await seedTable('donation_camps', INITIAL_CAMPS.map(toCampRow));
    await seedTable('notifications', INITIAL_NOTIFICATIONS.map((n) => toNotificationRow(n, false)));
    await seedTable('notices', INITIAL_NOTICES.map((n) => toNoticeRow(n, false)));
  }

  const { data: existingSettings } = await supabase.from('site_settings').select('id').eq('id', 'global').limit(1);
  if (!existingSettings || existingSettings.length === 0) {
    const { error: setErr } = await supabase.from('site_settings').upsert(toSiteSettingsRow(DEFAULT_SITE_SETTINGS));
    if (setErr && isRlsOrPermissionError(setErr)) writeBlocked = true;
  }

  return !writeBlocked;
}

async function reconcileDonorCounts(supabase: SupabaseClient | null, donorId: string) {
  if (!donorId) return;
  if (supabase) {
    const [{ data: verifiedDonRows }, { data: certRows }] = await Promise.all([
      supabase.from('donation_records').select('id').eq('donor_id', donorId).eq('status', 'verified'),
      supabase.from('certificates').select('id').eq('donor_id', donorId),
    ]);
    const donationCount = Array.isArray(verifiedDonRows) ? verifiedDonRows.length : 0;
    const certificatesCount = Array.isArray(certRows) ? certRows.length : 0;
    const unlocked = SYSTEM_ACHIEVEMENTS.filter((a) => donationCount >= a.threshold);
    await supabase
      .from('donors')
      .update({
        donation_count: donationCount,
        certificates_count: certificatesCount,
        achievements: unlocked,
      })
      .eq('id', donorId);
  } else {
    const donationCount = memoryStore.donationRecords.filter(
      (d) => d.donorId === donorId && d.status === 'verified'
    ).length;
    const certificatesCount = memoryStore.certificates.filter((c) => c.donorId === donorId).length;
    const unlocked = SYSTEM_ACHIEVEMENTS.filter((a) => donationCount >= a.threshold);
    memoryStore.donors = memoryStore.donors.map((d) =>
      d.id === donorId
        ? { ...d, donationCount, certificatesCount, achievements: unlocked }
        : d
    );
  }
}

interface AuthedRequest extends Request {
  authUser?: AuthUser;
  donorRecord?: Donor;
  sessionToken?: string;
}

async function findDonorByAuthOrEmail(
  supabase: SupabaseClient,
  authUserId: string,
  email: string
): Promise<Donor | null> {
  if (authUserId) {
    const byAuth = await supabase.from('donors').select('*').eq('auth_user_id', authUserId).limit(1);
    if (!byAuth.error && byAuth.data && byAuth.data[0]) {
      return applyDonorOverlay(mapDonorRow(byAuth.data[0]));
    }
  }
  if (email) {
    const byEmail = await supabase
      .from('donors')
      .select('*')
      .ilike('email', escapeIlikeLiteral(email))
      .limit(1);
    if (!byEmail.error && byEmail.data && byEmail.data[0]) {
      return applyDonorOverlay(mapDonorRow(byEmail.data[0]));
    }
  }
  return null;
}

async function resolveSessionRaw(
  req: AuthedRequest
): Promise<{ authUser: AuthUser; donor: Donor; token: string } | null> {
  const token = extractToken(req);
  if (!token) return null;
  if (memoryStore.revokedTokenHashes.has(hashToken(token))) return null;

  const supabase = await getOperationalSupabase();

  if (supabase) {
    const localVerified = verifyLocalToken(token);
    if (localVerified) {
      let rawDonor = await findDonorByAuthOrEmail(supabase, localVerified.sub, localVerified.email.toLowerCase());
      if (rawDonor) {
        const enforcedRole = enforceRolePolicy(rawDonor.email, rawDonor.role);
        if (enforcedRole !== rawDonor.role) {
          rawDonor = { ...rawDonor, role: enforcedRole };
          await upsertDonorResilient(supabase, rawDonor);
        }
        return {
          token,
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
    let donor = await findDonorByAuthOrEmail(supabase, data.user.id, email);
    if (!donor) return null;
    if (donor.authUserId && donor.authUserId !== data.user.id) {
      return null;
    }

    const enforcedRole = enforceRolePolicy(email, donor.role, Boolean(data.user.email_confirmed_at));
    if (enforcedRole !== donor.role) {
      donor = { ...donor, role: enforcedRole, authUserId: data.user.id };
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
    return { authUser, donor, token };
  }

  const verified = verifyLocalToken(token);
  if (!verified) return null;
  const donorIdx = memoryStore.donors.findIndex(
    (d) => d.email.toLowerCase() === verified.email.toLowerCase() || d.authUserId === verified.sub
  );
  if (donorIdx === -1) return null;
  let donor = memoryStore.donors[donorIdx];
  const enforcedRole = enforceRolePolicy(donor.email, donor.role);
  if (enforcedRole !== donor.role) {
    donor = { ...donor, role: enforcedRole };
    memoryStore.donors[donorIdx] = donor;
  }
  const authUser: AuthUser = {
    id: donor.authUserId || donor.userId,
    email: donor.email,
    role: donor.role,
    donorId: donor.id,
    fullName: donor.fullName,
    accountStatus: donor.accountStatus,
  };
  return { authUser, donor, token };
}

async function resolveSession(
  req: AuthedRequest
): Promise<{ authUser: AuthUser; donor: Donor; token: string } | null> {
  const session = await resolveSessionRaw(req);
  if (!session || session.authUser.accountStatus === 'suspended') {
    return null;
  }
  return session;
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const session = await resolveSessionRaw(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  if (session.authUser.accountStatus === 'suspended') {
    return res.status(403).json({ error: 'This account has been suspended by the Super Admin.' });
  }
  req.authUser = session.authUser;
  req.donorRecord = session.donor;
  req.sessionToken = session.token;
  return next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser || !isStaffRole(req.authUser.role)) {
    return res.status(403).json({ error: 'Authorized staff access required.' });
  }
  return next();
}

function requireExecutive(req: AuthedRequest, res: Response, next: NextFunction) {
  if (!req.authUser || !isExecutiveRole(req.authUser.role)) {
    return res.status(403).json({
      error: 'President, General Secretary, or Super Admin authority is required for this action.',
    });
  }
  return next();
}

function requireSuperAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (
    !req.authUser ||
    req.authUser.role !== 'super_admin' ||
    !isDesignatedSuperAdminEmail(req.authUser.email)
  ) {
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
  const borderRadius = Number.isFinite(radiusRaw)
    ? Math.min(28, Math.max(4, Math.round(radiusRaw)))
    : DEFAULT_SITE_SETTINGS.borderRadius;

  return {
    id: 'global',
    themeMode:
      body.themeMode === 'dark'
        ? 'dark'
        : body.themeMode === 'light'
        ? 'light'
        : DEFAULT_SITE_SETTINGS.themeMode,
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

function computeStatsSummary(
  donorsList: Donor[],
  requestsList: BloodRequest[],
  donationsList: DonationRecord[]
): StatsSummary {
  const activeDonors = donorsList.filter((d) => d.accountStatus !== 'suspended');
  const totalDonors = activeDonors.length;
  const verifiedDonors = activeDonors.filter((d) => d.isVerifiedDonor).length;
  const availableDonors = activeDonors.filter((d) => d.availabilityStatus === 'available').length;

  const verifiedRecordsCount = donationsList.filter((d) => d.status === 'verified').length;
  const pendingRecordsCount = donationsList.filter((d) => d.status === 'pending').length;
  const donorAggDonations = activeDonors.reduce((acc, d) => acc + Math.max(0, d.donationCount), 0);
  const totalVerifiedDonations = Math.max(verifiedRecordsCount, donorAggDonations);
  const totalDonations = totalVerifiedDonations + pendingRecordsCount;
  const totalUnitsDonated = totalVerifiedDonations;

  const totalRequests = requestsList.length;
  const fulfilledRequests = requestsList.filter((r) => r.status === 'fulfilled').length;
  const openRequests = requestsList.filter(
    (r) => r.status === 'pending' || r.status === 'verified' || r.status === 'active' || r.status === 'partially_fulfilled'
  ).length;
  const fulfillmentRate =
    totalRequests > 0 ? Math.round((fulfilledRequests / totalRequests) * 1000) / 10 : 0;

  const bloodGroupDistribution = BLOOD_GROUPS.map((group) => {
    const groupDonors = activeDonors.filter((d) => d.bloodGroup === group);
    const count = groupDonors.length;
    const availableCount = groupDonors.filter((d) => d.availabilityStatus === 'available').length;
    const pct = totalDonors > 0 ? Math.round((count / totalDonors) * 100) : 0;
    return { group, count, pct, availableCount };
  });

  return {
    totalDonors,
    verifiedDonors,
    availableDonors,
    totalDonations,
    totalVerifiedDonations,
    totalUnitsDonated,
    totalRequests,
    fulfilledRequests,
    openRequests,
    fulfillmentRate,
    bloodGroupDistribution,
  };
}

function filterNotificationsForViewer(
  list: InternalNotification[],
  viewer: AuthUser | null,
  readIds: Set<string>
): InternalNotification[] {
  const isStaff = isStaffRole(viewer?.role);
  return list
    .filter((n) => {
      if (n.userId === 'all') return true;
      if (!viewer) return false;
      if (n.userId === viewer.donorId || n.userId === viewer.id) return true;
      if (isStaff && n.userId === 'admins') return true;
      return false;
    })
    .map((n) => (n.userId === 'all' ? { ...n, isRead: readIds.has(n.id) || n.isRead } : n));
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Security headers configured cleanly for AI Studio preview iframe compatibility
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      xFrameOptions: false,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  // Real-time WebSocket change broadcast for all successful mutating API requests
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const method = req.method.toUpperCase();
    if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
      res.on('finish', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          const cleanPath = req.originalUrl.split('?')[0];
          const scope = classifyRealtimeScope(cleanPath);
          if (scope) {
            broadcastRealtimeEvent({
              type: 'sync:changed',
              scope,
              path: cleanPath,
              method,
            });
          }
        }
      });
    }
    next();
  });

  // Same-origin / CSRF protection for state-changing API requests
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      return next();
    }

    const secFetchSite = cleanString(req.headers['sec-fetch-site'], 40).toLowerCase();
    if (secFetchSite === 'cross-site') {
      return res.status(403).json({ error: 'Cross-site state-changing requests are not permitted.' });
    }

    const requestHost = normalizeHostHeader(
      String(req.headers['x-forwarded-host'] || req.headers.host || '')
    );
    const originHeader = cleanString(req.headers.origin, 300);
    if (originHeader) {
      if (!urlMatchesRequestHost(originHeader, requestHost)) {
        return res.status(403).json({ error: 'Cross-origin request rejected.' });
      }
      return next();
    }

    const refererHeader = cleanString(req.headers.referer, 500);
    if (refererHeader) {
      if (!urlMatchesRequestHost(refererHeader, requestHost)) {
        return res.status(403).json({ error: 'Cross-origin referer rejected.' });
      }
      return next();
    }

    const hasBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
    const hasSessionCookie = Boolean(parseCookies(req)[SESSION_COOKIE_NAME]);
    const isAuthCredentialEntry =
      req.path === '/auth/login' || req.path === '/auth/signup' || req.path === '/auth/forgot-password';
    if (!hasBearer && hasSessionCookie && !isAuthCredentialEntry) {
      return res.status(403).json({ error: 'Same-origin verification header required.' });
    }

    return next();
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 35,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication attempts. Please wait a few minutes.' },
  });

  const publicActionLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many submissions in a short window. Please wait a moment.' },
  });

  const REQUIRED_STORAGE_BUCKETS: Array<{
    id: string;
    public: boolean;
    fileSizeLimit: number;
    allowedMimeTypes: string[];
  }> = [
    {
      id: 'donor-avatars',
      public: true,
      fileSizeLimit: 5 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    },
    {
      id: 'donor-covers',
      public: true,
      fileSizeLimit: 8 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    },
    {
      id: 'community-media',
      public: true,
      fileSizeLimit: 8 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    },
    {
      id: 'donation-proofs',
      public: false,
      fileSizeLimit: 8 * 1024 * 1024,
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    },
  ];

  let cachedBucketsCheck: {
    checkedAt: number;
    ready: boolean;
    existing: string[];
    missing: string[];
    error: string | null;
  } | null = null;

  async function ensureStorageBuckets(supabase: SupabaseClient) {
    const now = Date.now();
    if (cachedBucketsCheck && cachedBucketsCheck.ready && now - cachedBucketsCheck.checkedAt < 60_000) {
      return cachedBucketsCheck;
    }
    try {
      const { data: listData, error: listErr } = await supabase.storage.listBuckets();
      if (listErr) {
        const result = {
          checkedAt: now,
          ready: false,
          existing: [],
          missing: REQUIRED_STORAGE_BUCKETS.map((b) => b.id),
          error: String(listErr.message || 'Unable to list storage buckets'),
        };
        cachedBucketsCheck = result;
        return result;
      }

      const existingIds = new Set((listData ?? []).map((b) => b.id));
      let lastError: string | null = null;

      for (const spec of REQUIRED_STORAGE_BUCKETS) {
        if (!existingIds.has(spec.id)) {
          const { error: createErr } = await supabase.storage.createBucket(spec.id, {
            public: spec.public,
            fileSizeLimit: spec.fileSizeLimit,
            allowedMimeTypes: spec.allowedMimeTypes,
          });
          if (!createErr || String(createErr.message || '').toLowerCase().includes('already exists')) {
            existingIds.add(spec.id);
          } else {
            lastError = String(createErr.message || `Failed to create bucket ${spec.id}`);
          }
        }
      }

      const expected = REQUIRED_STORAGE_BUCKETS.map((b) => b.id);
      const existing = expected.filter((id) => existingIds.has(id));
      const missing = expected.filter((id) => !existingIds.has(id));
      const result = {
        checkedAt: now,
        ready: missing.length === 0,
        existing,
        missing,
        error: lastError,
      };
      cachedBucketsCheck = result;
      return result;
    } catch (err: any) {
      const result = {
        checkedAt: now,
        ready: false,
        existing: [],
        missing: REQUIRED_STORAGE_BUCKETS.map((b) => b.id),
        error: String(err?.message || 'Storage probe failed'),
      };
      cachedBucketsCheck = result;
      return result;
    }
  }

  function detectVerifiedMimeType(buffer: Buffer, allowPdf: boolean): { mimeType: string; ext: string } | null {
    if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return { mimeType: 'image/jpeg', ext: 'jpg' };
    }
    if (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return { mimeType: 'image/png', ext: 'png' };
    }
    if (
      buffer.length >= 6 &&
      buffer.subarray(0, 4).toString('ascii') === 'GIF8' &&
      (buffer[4] === 0x37 || buffer[4] === 0x39) &&
      buffer[5] === 0x61
    ) {
      return { mimeType: 'image/gif', ext: 'gif' };
    }
    if (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return { mimeType: 'image/webp', ext: 'webp' };
    }
    if (allowPdf && buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
      return { mimeType: 'application/pdf', ext: 'pdf' };
    }
    return null;
  }

  // Ensure Supabase Storage buckets lazily in the background if configured
  const initSupabase = getSupabaseAdmin();
  if (initSupabase) {
    ensureStorageBuckets(initSupabase).catch(() => {});
  }

  // =========================================================
  // HEALTH, MEDIA UPLOAD & ANALYTICS ENDPOINTS
  // =========================================================
  app.get('/api/health', async (_req: Request, res: Response) => {
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return res.json({
        ok: true,
        storageMode: 'preview',
        dbConnected: false,
        dbWritable: false,
        normalizedTablesReady: false,
        storageBuckets: {
          ready: false,
          expected: REQUIRED_STORAGE_BUCKETS.map((b) => b.id),
          existing: [],
          missing: REQUIRED_STORAGE_BUCKETS.map((b) => b.id),
        },
        timestamp: new Date().toISOString(),
      });
    }

    const [donorProbe, campRegProbe, settingsProbe, authProbe, bucketStatus] = await Promise.all([
      supabase.from('donors').select('id').limit(1),
      supabase.from('camp_registrations').select('camp_id').limit(1),
      supabase.from('site_settings').select('id').limit(1),
      supabase.auth.admin.listUsers({ page: 1, perPage: 1 }).catch((err: any) => ({ data: null, error: err })),
      ensureStorageBuckets(supabase),
    ]);
    cachedDbReadyState = { ok: !donorProbe.error, checkedAt: Date.now() };
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
    const hasAnonOnlyKey = isLikelyAnonSupabaseKey(serviceRoleKey);
    let keyRole = 'unknown';
    if (serviceRoleKey.startsWith('sb_secret_')) keyRole = 'sb_secret';
    else if (serviceRoleKey.startsWith('sb_publishable_')) keyRole = 'sb_publishable';
    else {
      const parts = serviceRoleKey.split('.');
      if (parts.length === 3) {
        try {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
          keyRole = String(payload?.role || 'jwt_no_role');
        } catch {
          keyRole = 'invalid_jwt';
        }
      }
    }
    const dbErrorCode = donorProbe.error ? String((donorProbe.error as any).code || '') : null;
    const dbErrorMessage = donorProbe.error ? String(donorProbe.error.message || 'Unknown database error') : null;
    const missingSchema = Boolean(donorProbe.error && isMissingRelationError(donorProbe.error));
    const permissionDenied = Boolean(donorProbe.error && isRlsOrPermissionError(donorProbe.error));
    const isProd = process.env.NODE_ENV === 'production';

    return res.json({
      ok: !donorProbe.error && !authProbe.error && bucketStatus.ready,
      storageMode: 'supabase',
      dbConnected: !donorProbe.error,
      dbWritable: !rlsWarningLogged && !hasAnonOnlyKey && !donorProbe.error,
      normalizedTablesReady: !campRegProbe.error,
      settingsReadable: !settingsProbe.error,
      authConnected: !authProbe.error,
      hasAnonOnlyKey,
      keyRole,
      missingSchema,
      permissionDenied,
      storageBuckets: {
        ready: bucketStatus.ready,
        expected: REQUIRED_STORAGE_BUCKETS.map((b) => b.id),
        existing: bucketStatus.existing,
        missing: bucketStatus.missing,
        ...(isProd ? {} : { error: bucketStatus.error }),
      },
      ...(isProd
        ? {}
        : {
            dbErrorCode,
            dbErrorMessage,
            settingsError: settingsProbe.error ? String(settingsProbe.error.message) : null,
            authErrorMessage: authProbe.error
              ? String((authProbe.error as any).message || 'Auth check failed')
              : null,
          }),
      timestamp: new Date().toISOString(),
    });
  });

  app.post(
    '/api/uploads/image',
    express.json({ limit: '11mb' }),
    requireAuth,
    publicActionLimiter,
    async (req: AuthedRequest, res: Response) => {
      const purpose = cleanString(req.body?.purpose, 40);
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';

      const bucketMap: Record<string, { bucket: string; maxBytes: number; isPrivate: boolean; allowPdf: boolean }> = {
        avatar: { bucket: 'donor-avatars', maxBytes: 5 * 1024 * 1024, isPrivate: false, allowPdf: false },
        cover: { bucket: 'donor-covers', maxBytes: 8 * 1024 * 1024, isPrivate: false, allowPdf: false },
        community: { bucket: 'community-media', maxBytes: 8 * 1024 * 1024, isPrivate: false, allowPdf: false },
        cms: { bucket: 'community-media', maxBytes: 8 * 1024 * 1024, isPrivate: false, allowPdf: false },
        certificate: { bucket: 'community-media', maxBytes: 8 * 1024 * 1024, isPrivate: false, allowPdf: false },
        donation_proof: { bucket: 'donation-proofs', maxBytes: 8 * 1024 * 1024, isPrivate: true, allowPdf: true },
      };

      const target = bucketMap[purpose];
      if (!target) {
        return res.status(400).json({ error: 'Invalid upload purpose.' });
      }
      if (purpose === 'cms' && req.authUser?.role !== 'super_admin') {
        return res.status(403).json({ error: 'Only the Super Admin can upload website CMS media.' });
      }
      if (purpose === 'certificate' && !isExecutiveRole(req.authUser?.role)) {
        return res.status(403).json({ error: 'Only executive officers or Super Admin can upload certificate assets.' });
      }

      const match = /^data:([a-zA-Z0-9.+/-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
      if (!match) {
        return res.status(400).json({ error: 'Invalid base64 image payload.' });
      }

      const buffer = Buffer.from(match[2], 'base64');
      if (buffer.length === 0 || buffer.length > target.maxBytes) {
        return res.status(400).json({ error: `File size exceeds ${Math.round(target.maxBytes / (1024 * 1024))} MB limit.` });
      }

      const detected = detectVerifiedMimeType(buffer, target.allowPdf);
      if (!detected) {
        return res.status(400).json({
          error: target.allowPdf
            ? 'Unsupported file content. Allowed formats: JPG, PNG, WebP, or PDF.'
            : 'Unsupported image content. Allowed formats: JPG, PNG, WebP, or GIF.',
        });
      }

      const donorId = req.authUser!.donorId;
      const folderOwner = req.authUser!.id || donorId;
      const fileId = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
      const objectPath = `${folderOwner}/${fileId}`;

      const adminClient = getSupabaseAdmin();
      if (adminClient) {
        await ensureStorageBuckets(adminClient);
        const { error: uploadErr } = await adminClient.storage
          .from(target.bucket)
          .upload(objectPath, buffer, {
            contentType: detected.mimeType,
            upsert: false,
            cacheControl: target.isPrivate ? '300' : '31536000',
          });

        if (!uploadErr) {
          if (target.isPrivate) {
            return res.status(201).json({
              url: `/api/uploads/proof?path=${encodeURIComponent(objectPath)}`,
              bucket: target.bucket,
              path: objectPath,
              storage: 'supabase',
            });
          }
          const { data: pubData } = adminClient.storage.from(target.bucket).getPublicUrl(objectPath);
          return res.status(201).json({
            url: pubData.publicUrl,
            bucket: target.bucket,
            path: objectPath,
            storage: 'supabase',
          });
        }
        console.warn('[Supabase Storage upload fallback]', uploadErr.message);
      }

      // Preview / fallback binary store (+ durable disk save for public CMS media)
      if (memoryStore.uploadedFiles.size > 200) {
        const firstKey = memoryStore.uploadedFiles.keys().next().value;
        if (firstKey) memoryStore.uploadedFiles.delete(firstKey);
      }
      memoryStore.uploadedFiles.set(fileId, {
        buffer,
        mimeType: detected.mimeType,
        ownerDonorId: donorId,
        isPrivate: target.isPrivate,
      });
      if (!target.isPrivate && (purpose === 'cms' || purpose === 'certificate')) {
        persistCmsUploadToDisk(fileId, buffer);
      }

      return res.status(201).json({
        url: target.isPrivate
          ? `/api/uploads/proof?path=${encodeURIComponent(`preview/${fileId}`)}`
          : `/api/uploads/preview/${encodeURIComponent(fileId)}`,
        bucket: target.bucket,
        path: fileId,
        storage: 'preview',
      });
    }
  );

  app.get('/api/uploads/preview/:id', (req: Request, res: Response) => {
    const fileId = cleanString(req.params.id, 120);
    const entry = memoryStore.uploadedFiles.get(fileId);
    if (entry && !entry.isPrivate) {
      res.setHeader('Content-Type', entry.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(entry.buffer);
    }
    const diskEntry = readCmsUploadFromDisk(fileId);
    if (diskEntry) {
      res.setHeader('Content-Type', diskEntry.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.send(diskEntry.buffer);
    }
    return res.status(404).json({ error: 'Uploaded media not found.' });
  });

  app.get('/api/uploads/proof', requireAuth, async (req: AuthedRequest, res: Response) => {
    const rawPath = cleanString(req.query.path, 240);
    if (!rawPath || rawPath.includes('..') || rawPath.startsWith('/')) {
      return res.status(400).json({ error: 'Invalid proof path.' });
    }
    const isStaff = isStaffRole(req.authUser!.role);

    if (rawPath.startsWith('preview/')) {
      const fileId = rawPath.slice('preview/'.length);
      const entry = memoryStore.uploadedFiles.get(fileId);
      if (!entry) return res.status(404).json({ error: 'Proof file not found.' });
      if (!isStaff && entry.ownerDonorId !== req.authUser!.donorId) {
        return res.status(403).json({ error: 'Access denied for this proof file.' });
      }
      res.setHeader('Content-Type', entry.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.send(entry.buffer);
    }

    const ownerPrefix = rawPath.split('/')[0];
    if (!isStaff && ownerPrefix !== req.authUser!.id && ownerPrefix !== req.authUser!.donorId) {
      return res.status(403).json({ error: 'Access denied for this proof file.' });
    }

    const adminClient = getSupabaseAdmin();
    if (!adminClient) {
      return res.status(404).json({ error: 'Proof storage unavailable.' });
    }
    const downloaded = await adminClient.storage.from('donation-proofs').download(rawPath);
    if (!downloaded.error && downloaded.data) {
      const arrayBuf = await downloaded.data.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const ext = rawPath.split('.').pop()?.toLowerCase();
      const fallbackMime =
        ext === 'pdf'
          ? 'application/pdf'
          : ext === 'png'
          ? 'image/png'
          : ext === 'webp'
          ? 'image/webp'
          : 'image/jpeg';
      res.setHeader('Content-Type', downloaded.data.type || fallbackMime);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'private, max-age=120');
      return res.send(buffer);
    }

    const { data, error } = await adminClient.storage.from('donation-proofs').createSignedUrl(rawPath, 180);
    if (error || !data?.signedUrl) {
      return res.status(404).json({ error: 'Proof file not found.' });
    }
    return res.redirect(data.signedUrl);
  });

  app.get('/api/stats/summary', async (_req: Request, res: Response) => {
    const supabase = await getOperationalSupabase();
    if (!supabase) {
      return res.json(
        computeStatsSummary(memoryStore.donors, memoryStore.requests, memoryStore.donationRecords)
      );
    }

    const [donorsRes, requestsRes, donationsRes] = await Promise.all([
      supabase.from('donors').select('*'),
      supabase.from('blood_requests').select('*'),
      supabase.from('donation_records').select('*'),
    ]);

    if (donorsRes.error || requestsRes.error || donationsRes.error) {
      return res.json(
        computeStatsSummary(memoryStore.donors, memoryStore.requests, memoryStore.donationRecords)
      );
    }

    const dbDonors = (donorsRes.data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
    const dbRequests = (requestsRes.data ?? []).map(mapRequestRow);
    const dbDonations = (donationsRes.data ?? []).map(mapDonationRow);
    return res.json(computeStatsSummary(dbDonors, dbRequests, dbDonations));
  });

  app.get('/api/leaderboard', async (req: AuthedRequest, res: Response) => {
    const timeframe =
      req.query.timeframe === 'month' || req.query.timeframe === 'year' ? req.query.timeframe : 'all';
    const session = await resolveSession(req);
    const viewer = session?.authUser ?? null;
    const supabase = await getOperationalSupabase();

    let donorsList: Donor[] = memoryStore.donors;
    let donationsList: DonationRecord[] = memoryStore.donationRecords;
    let requestsList: BloodRequest[] = memoryStore.requests;

    if (supabase) {
      const [donorsRes, donationsRes, requestsRes] = await Promise.all([
        supabase.from('donors').select('*').order('donation_count', { ascending: false }),
        supabase.from('donation_records').select('*').eq('status', 'verified'),
        supabase.from('blood_requests').select('*'),
      ]);
      if (!donorsRes.error && !donationsRes.error && !requestsRes.error) {
        donorsList = (donorsRes.data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
        donationsList = (donationsRes.data ?? []).map(mapDonationRow);
        requestsList = (requestsRes.data ?? []).map(mapRequestRow);
      }
    }

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();

    const periodCountByDonor = new Map<string, number>();
    if (timeframe !== 'all') {
      for (const rec of donationsList) {
        if (rec.status !== 'verified') continue;
        const dt = new Date(rec.date);
        if (Number.isNaN(dt.getTime())) continue;
        if (timeframe === 'year' && dt.getFullYear() === curYear) {
          periodCountByDonor.set(rec.donorId, (periodCountByDonor.get(rec.donorId) ?? 0) + 1);
        } else if (timeframe === 'month' && dt.getFullYear() === curYear && dt.getMonth() === curMonth) {
          periodCountByDonor.set(rec.donorId, (periodCountByDonor.get(rec.donorId) ?? 0) + 1);
        }
      }
    }

    const sanitizedDonors = donorsList
      .map((d) => sanitizeDonorForViewer(d, viewer))
      .filter((d): d is Donor => Boolean(d))
      .map((d) => ({
        ...d,
        periodDonationCount:
          timeframe === 'all' ? d.donationCount : periodCountByDonor.get(d.id) ?? 0,
      }))
      .sort((a, b) => b.periodDonationCount - a.periodDonationCount || b.donationCount - a.donationCount);

    return res.json({
      timeframe,
      donors: sanitizedDonors,
      stats: computeStatsSummary(donorsList, requestsList, donationsList),
    });
  });

  app.get('/api/certificates/:id/verify', async (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ verified: false, error: 'Certificate ID is required.' });

    const supabase = await getOperationalSupabase();
    let cert: Certificate | null = null;

    if (supabase) {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .ilike('id', escapeIlikeLiteral(id))
        .limit(1);
      if (error) return res.status(500).json({ verified: false, error: 'Failed to query certificate archive.' });
      if (data && data[0]) cert = mapCertificateRow(data[0]);
    } else {
      cert = memoryStore.certificates.find((c) => c.id.toLowerCase() === id.toLowerCase()) ?? null;
    }

    if (!cert) {
      return res.status(404).json({
        verified: false,
        error: `No matching certificate found in the SZMC archive for ID "${id}".`,
      });
    }

    return res.json({
      verified: true,
      certificate: cert,
      institution: 'Sondhani — Shaheed Ziaur Rahman Medical College (SZMC), Bogura',
    });
  });

  // =========================================================
  // AUTHENTICATION ENDPOINTS (Supabase Auth + Local Fallback)
  // =========================================================
  app.post('/api/auth/signup', authLimiter, async (req: Request, res: Response) => {
    const body = req.body ?? {};
    const email = cleanString(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const fullName = cleanString(body.fullName, 120) || 'New Sondhani Donor';
    const bloodGroup = VALID_BLOOD_GROUPS.has(body.bloodGroup) ? (body.bloodGroup as BloodGroup) : 'O+';
    const batch = cleanString(body.batch, 80) || 'SZMC MBBS';
    const districtArea = cleanString(body.districtArea, 120) || 'SZMC Campus, Bogura';
    const phoneNumber = cleanString(body.phoneNumber, 30);
    const rememberMe = body.rememberMe !== false;

    if (!email || !email.includes('@') || password.length < 6) {
      return res.status(400).json({ error: 'Valid email and password (minimum 6 characters) are required.' });
    }

    const supabase = await getOperationalSupabase();
    const authClient = getSupabaseAuthClient();

    if (supabase && authClient) {
      const existingDonorByEmail = await findDonorByAuthOrEmail(supabase, '', email);
      if (existingDonorByEmail) {
        return res.status(409).json({
          error: 'An account or registered donor profile with this email already exists. Please sign in.',
        });
      }

      const assignedRole: UserRole = isDesignatedSuperAdminEmail(email) ? 'super_admin' : 'donor';

      try {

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
        } else {
          const signUpMsg = (signUpErr?.message || '').toLowerCase();
          const adminMsg = (adminCreateErr?.message || '').toLowerCase();
          const combinedMsg = `${adminMsg} ${signUpMsg}`;

          if (
            combinedMsg.includes('already registered') ||
            combinedMsg.includes('already exists') ||
            combinedMsg.includes('email_exists') ||
            combinedMsg.includes('already been registered')
          ) {
            return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
          }

          if (combinedMsg.includes('rate limit') || combinedMsg.includes('too many')) {
            return res.status(429).json({ error: 'Signup rate limit exceeded. Please wait a moment and try again.' });
          }

          const signupsDisabledInPreview =
            process.env.NODE_ENV !== 'production' &&
            (signUpMsg.includes('signups not allowed') ||
              signUpMsg.includes('email signups are disabled') ||
              (adminMsg.includes('not allowed') && !signUpErr));

          if (signupsDisabledInPreview) {
            if (memoryStore.credentials.has(email)) {
              return res.status(409).json({ error: 'An account with this email already exists.' });
            }
            authUserId = makeId('local-usr');
            const { salt, hash } = hashPassword(password);
            const donorId = makeId('donor');
            memoryStore.credentials.set(email, { donorId, email, salt, passwordHash: hash });
            accessToken = signLocalToken({
              sub: authUserId,
              email,
              exp: Date.now() + getSessionTtlMs(rememberMe),
            });
          } else {
            return res.status(400).json({
              error: signUpErr?.message || adminCreateErr?.message || 'Unable to register account.',
            });
          }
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
        id: existingCred?.donorId || makeId('donor'),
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
        isVerifiedDonor: assignedRole === 'super_admin',
        joinedDate: new Date().toISOString().slice(0, 10),
      };

      const upsertRes = await upsertDonorResilient(supabase, newDonor);
      if (upsertRes.error) {
        return res.status(500).json({
          error:
            'Account created in Auth, but donor profile persistence failed. Please verify database permissions/schema.',
        });
      }
      await recordUserActivity(
        supabase,
        req,
        { id: authUserId, email, role: assignedRole },
        'signup',
        `Registered account as ${assignedRole}`
      );

      setSessionCookie(req, res, accessToken, rememberMe);
      const authUser: AuthUser = {
        id: authUserId,
        email,
        role: assignedRole,
        donorId: newDonor.id,
        fullName: newDonor.fullName,
        accountStatus: 'active',
      };

      return res.status(201).json({ accessToken, user: authUser, donor: newDonor, rememberMe });
      } catch (err) {
        console.error('Signup error:', err);
        return res.status(500).json({ error: 'Unable to complete signup. Please try again.' });
      }
    }

    // Local preview store signup
    if (
      memoryStore.credentials.has(email) ||
      memoryStore.donors.some((d) => d.email.toLowerCase() === email)
    ) {
      return res.status(409).json({ error: 'An account or donor profile with this email already exists.' });
    }

    const assignedRole: UserRole = isDesignatedSuperAdminEmail(email) ? 'super_admin' : 'donor';

    const authId = makeId('local-usr');
    const donorId = makeId('donor');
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
      isVerifiedDonor: assignedRole === 'super_admin',
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    memoryStore.donors = [newDonor, ...memoryStore.donors];

    const accessToken = signLocalToken({
      sub: authId,
      email,
      exp: Date.now() + getSessionTtlMs(rememberMe),
    });

    await recordUserActivity(
      null,
      req,
      { id: authId, email, role: assignedRole },
      'signup',
      `Registered account as ${assignedRole}`
    );

    setSessionCookie(req, res, accessToken, rememberMe);
    const authUser: AuthUser = {
      id: authId,
      email,
      role: assignedRole,
      donorId: newDonor.id,
      fullName: newDonor.fullName,
      accountStatus: 'active',
    };

    return res.status(201).json({ accessToken, user: authUser, donor: newDonor, rememberMe });
  });

  app.post('/api/auth/login', authLimiter, async (req: Request, res: Response) => {
    const email = cleanString(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = req.body?.rememberMe !== false;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const supabase = await getOperationalSupabase();
    const authClient = getSupabaseAuthClient();

    if (supabase && authClient) {
      const localCred = memoryStore.credentials.get(email);
      if (localCred && verifyPassword(password, localCred.salt, localCred.passwordHash)) {
        const rawDonor = await findDonorByAuthOrEmail(supabase, '', email);
        if (rawDonor) {
          if (rawDonor.accountStatus === 'suspended') {
            return res.status(403).json({ error: 'Your account has been suspended by the Super Admin.' });
          }
          const nowIso = new Date().toISOString();
          const nextRole: UserRole = enforceRolePolicy(email, rawDonor.role);
          const updatedLocalDonor = { ...rawDonor, role: nextRole, lastSeenAt: nowIso };
          memoryStore.donorMetaOverlay.set(rawDonor.id, {
            authUserId: rawDonor.authUserId ?? rawDonor.userId,
            role: nextRole,
            accountStatus: rawDonor.accountStatus,
            lastSeenAt: nowIso,
          });
          await supabase
            .from('donors')
            .update({ role: nextRole, last_seen_at: nowIso })
            .eq('id', rawDonor.id);
          const authId = rawDonor.authUserId || rawDonor.userId;
          const accessToken = signLocalToken({ sub: authId, email, exp: Date.now() + getSessionTtlMs(rememberMe) });
          await recordUserActivity(supabase, req, { id: authId, email, role: nextRole }, 'login', `Signed in (${nextRole})`);
          setSessionCookie(req, res, accessToken, rememberMe);
          return res.json({
            accessToken,
            rememberMe,
            user: {
              id: authId,
              email,
              role: nextRole,
              donorId: rawDonor.id,
              fullName: rawDonor.fullName,
              accountStatus: rawDonor.accountStatus,
            },
            donor: updatedLocalDonor,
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
      if (!signInData.user.email_confirmed_at) {
        return res.status(403).json({ error: 'Please confirm your email address before signing in.' });
      }

      let donor = await findDonorByAuthOrEmail(supabase, signInData.user.id, email);
      if (donor && donor.authUserId && donor.authUserId !== signInData.user.id) {
        return res.status(403).json({
          error: 'This donor profile is already linked to another authentication account.',
        });
      }
      if (
        donor &&
        !donor.authUserId &&
        isStaffRole(donor.role) &&
        !isDesignatedSuperAdminEmail(email)
      ) {
        donor = null;
      }

      if (!donor) {
        const assignedRole: UserRole = isDesignatedSuperAdminEmail(email) ? 'super_admin' : 'donor';
        donor = {
          id: makeId('donor'),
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
          isVerifiedDonor: assignedRole === 'super_admin',
          joinedDate: new Date().toISOString().slice(0, 10),
        };
        const upsertRes = await upsertDonorResilient(supabase, donor);
        if (upsertRes.error) {
          return res.status(500).json({ error: 'Signed in, but failed to initialize donor profile in database.' });
        }
      } else {
        if (donor.accountStatus === 'suspended') {
          return res.status(403).json({ error: 'Your account has been suspended by the Super Admin.' });
        }
        const nextRole: UserRole = enforceRolePolicy(email, donor.role);
        donor = {
          ...donor,
          authUserId: signInData.user.id,
          role: nextRole,
          lastSeenAt: new Date().toISOString(),
        };
        memoryStore.donorMetaOverlay.set(donor.id, {
          authUserId: signInData.user.id,
          role: nextRole,
          accountStatus: donor.accountStatus,
          lastSeenAt: donor.lastSeenAt,
        });
        const { error: metaUpdErr } = await supabase
          .from('donors')
          .update({ auth_user_id: signInData.user.id, role: nextRole, last_seen_at: donor.lastSeenAt })
          .eq('id', donor.id);
        if (metaUpdErr) {
          if (isRlsOrPermissionError(metaUpdErr)) {
            logSchemaWarningOnce('donors.login_update', metaUpdErr);
          } else {
            await supabase.from('donors').update({ role: nextRole }).eq('id', donor.id);
          }
        }
      }

      await recordUserActivity(
        supabase,
        req,
        { id: signInData.user.id, email, role: donor.role },
        'login',
        `Signed in (${donor.role})`
      );

      setSessionCookie(req, res, signInData.session.access_token, rememberMe);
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
        rememberMe,
        user: authUser,
        donor,
      });
    }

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
    const enforcedRole = enforceRolePolicy(email, donor.role);
    const updatedDonor = { ...donor, role: enforcedRole, lastSeenAt: now };
    memoryStore.donors[donorIdx] = updatedDonor;
    const authId = updatedDonor.authUserId || updatedDonor.userId;
    const accessToken = signLocalToken({
      sub: authId,
      email,
      exp: Date.now() + getSessionTtlMs(rememberMe),
    });

    await recordUserActivity(
      null,
      req,
      { id: authId, email, role: updatedDonor.role },
      'login',
      `Signed in (${updatedDonor.role})`
    );

    setSessionCookie(req, res, accessToken, rememberMe);
    const authUser: AuthUser = {
      id: authId,
      email,
      role: updatedDonor.role,
      donorId: updatedDonor.id,
      fullName: updatedDonor.fullName,
      accountStatus: updatedDonor.accountStatus,
    };

    return res.json({ accessToken, rememberMe, user: authUser, donor: updatedDonor });
  });

  function resolvePublicAppOrigin(req: Request): string | null {
    const envUrl = process.env.APP_URL?.trim();
    if (envUrl) {
      try {
        const parsed = new URL(envUrl);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.origin;
        }
      } catch {
        // fallback to request host below
      }
    }
    const rawHost = normalizeHostHeader(String(req.headers['x-forwarded-host'] || req.headers.host || ''));
    if (!rawHost || !/^[a-z0-9.-]+(?::\d+)?$/i.test(rawHost)) {
      return null;
    }
    const protoHeader = cleanString(req.headers['x-forwarded-proto'], 16).toLowerCase();
    const proto = protoHeader === 'https' || req.secure ? 'https' : 'http';
    return `${proto}://${rawHost}`;
  }

  app.post('/api/auth/forgot-password', authLimiter, async (req: Request, res: Response) => {
    const email = cleanString(req.body?.email, 120).toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    const authClient = getSupabaseAuthClient();
    if (authClient) {
      const origin = resolvePublicAppOrigin(req);
      const redirectTo = origin ? `${origin}/?auth=recovery` : undefined;
      await authClient.auth
        .resetPasswordForEmail(email, redirectTo ? { redirectTo } : undefined)
        .catch(() => {});
    }
    return res.json({
      ok: true,
      message: 'If an account matches that email, password reset instructions have been sent.',
    });
  });

  app.post('/api/auth/reset-password', authLimiter, async (req: Request, res: Response) => {
    const accessToken = typeof req.body?.accessToken === 'string' ? req.body.accessToken.trim() : '';
    const tokenHash = typeof req.body?.tokenHash === 'string' ? req.body.tokenHash.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!accessToken && !tokenHash) {
      return res.status(400).json({ error: 'Recovery token is missing or expired. Request a new password reset link.' });
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      return res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
    }

    const supabase = await getOperationalSupabase();
    const authClient = getSupabaseAuthClient();
    if (!supabase || !authClient) {
      return res.status(503).json({
        error: 'Password recovery requires a live Supabase Auth database connection.',
      });
    }

    let verifiedUser: { id: string; email?: string | null } | null = null;
    if (accessToken) {
      const { data, error } = await supabase.auth.getUser(accessToken);
      if (!error && data?.user) {
        verifiedUser = { id: data.user.id, email: data.user.email };
      }
    } else if (tokenHash) {
      const { data, error } = await authClient.auth.verifyOtp({
        token_hash: tokenHash,
        type: 'recovery',
      });
      if (!error && data?.user) {
        verifiedUser = { id: data.user.id, email: data.user.email };
      }
    }

    if (!verifiedUser?.id || !verifiedUser.email) {
      return res.status(401).json({
        error: 'Password reset link is invalid or has expired. Please request a fresh reset email.',
      });
    }

    const { error: updateErr } = await supabase.auth.admin.updateUserById(verifiedUser.id, {
      password: newPassword,
      email_confirm: true,
    });
    if (updateErr) {
      return res.status(500).json({ error: 'Failed to update password. Please try again.' });
    }

    const email = verifiedUser.email.toLowerCase();
    const donor = await findDonorByAuthOrEmail(supabase, verifiedUser.id, email);
    await recordUserActivity(
      supabase,
      req,
      { id: verifiedUser.id, email, role: donor?.role || 'donor' },
      'profile_update',
      'Completed password reset via recovery link'
    );

    const { data: signInData } = await authClient.auth.signInWithPassword({
      email,
      password: newPassword,
    });

    if (signInData?.session?.access_token && donor && donor.accountStatus !== 'suspended') {
      setSessionCookie(req, res, signInData.session.access_token);
      const authUser: AuthUser = {
        id: verifiedUser.id,
        email,
        role: donor.role,
        donorId: donor.id,
        fullName: donor.fullName,
        accountStatus: donor.accountStatus,
      };
      return res.json({
        ok: true,
        accessToken: signInData.session.access_token,
        user: authUser,
        donor,
      });
    }

    return res.json({
      ok: true,
      message: 'Your password has been updated. Please sign in with your new password.',
    });
  });

  function getOAuthProviderCredentials(provider: OAuthProvider) {
    if (provider === 'google') {
      const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || '';
      return {
        clientId,
        clientSecret,
        configured: Boolean(clientId && clientSecret),
        label: 'Google',
      };
    }
    const clientId = process.env.FACEBOOK_CLIENT_ID?.trim() || '';
    const clientSecret = process.env.FACEBOOK_CLIENT_SECRET?.trim() || '';
    return {
      clientId,
      clientSecret,
      configured: Boolean(clientId && clientSecret),
      label: 'Facebook',
    };
  }

  async function findOrProvisionOAuthDonor(
    req: Request,
    params: {
      provider: OAuthProvider;
      providerUserId: string;
      email: string;
      emailVerified: boolean;
      fullName: string;
      avatarUrl: string;
    }
  ): Promise<{ ok: true; donor: Donor; authUser: AuthUser; sessionToken: string } | { ok: false; status: number; error: string }> {
    const supabase = await getOperationalSupabase();
    const oauthAuthId = `oauth:${params.provider}:${params.providerUserId}`;
    const normalizedEmail = params.email.toLowerCase();
    const nowIso = new Date().toISOString();
    const providerLabel = params.provider === 'google' ? 'Google' : 'Facebook';

    if (supabase) {
      let donor = await findDonorByAuthOrEmail(supabase, oauthAuthId, normalizedEmail);
      if (donor) {
        if (donor.accountStatus === 'suspended') {
          return { ok: false, status: 403, error: 'Your account has been suspended by the Super Admin.' };
        }
        const isExistingUnlinkedPrivileged =
          !donor.authUserId &&
          isStaffRole(donor.role) &&
          !isDesignatedSuperAdminEmail(normalizedEmail);
        if (isExistingUnlinkedPrivileged && !params.emailVerified) {
          donor = null;
        }
      }

      if (!donor) {
        const assignedRole: UserRole = enforceRolePolicy(normalizedEmail, 'donor', params.emailVerified);
        donor = {
          id: makeId('donor'),
          userId: oauthAuthId,
          authUserId: oauthAuthId,
          role: assignedRole,
          accountStatus: 'active',
          lastSeenAt: nowIso,
          fullName: params.fullName || normalizedEmail.split('@')[0] || 'New Sondhani Donor',
          bloodGroup: 'O+',
          batch: 'SZMC',
          districtArea: 'SZMC Campus, Bogura',
          avatarUrl: params.avatarUrl || DEFAULT_AVATAR_URL,
          availabilityStatus: 'available',
          estimatedNextEligibility: 'Ready',
          donationCount: 0,
          certificatesCount: 0,
          privacyLevel: 'public',
          contactPreference: 'allow_request',
          phoneNumber: '',
          email: normalizedEmail,
          achievements: [],
          isVerifiedDonor: assignedRole === 'super_admin',
          joinedDate: nowIso.slice(0, 10),
        };
        const upsertRes = await upsertDonorResilient(supabase, donor);
        if (upsertRes.error) {
          return { ok: false, status: 500, error: 'Failed to create donor profile in database.' };
        }
        await recordUserActivity(
          supabase,
          req,
          { id: oauthAuthId, email: donor.email, role: donor.role },
          'signup',
          `Registered via ${providerLabel} (${donor.role})`
        );
      } else {
        const effectiveAuthId = donor.authUserId || oauthAuthId;
        const nextRole: UserRole = enforceRolePolicy(normalizedEmail, donor.role, params.emailVerified);
        donor = {
          ...donor,
          authUserId: effectiveAuthId,
          role: nextRole,
          avatarUrl: donor.avatarUrl || params.avatarUrl || DEFAULT_AVATAR_URL,
          lastSeenAt: nowIso,
        };
        await upsertDonorResilient(supabase, donor);
        await recordUserActivity(
          supabase,
          req,
          { id: effectiveAuthId, email: donor.email, role: donor.role },
          'login',
          `Signed in via ${providerLabel} (${donor.role})`
        );
      }

      const finalAuthId = donor.authUserId || donor.userId;
      const sessionToken = signLocalToken({
        sub: finalAuthId,
        email: donor.email,
        exp: Date.now() + SESSION_TTL_REMEMBERED_MS,
      });
      const authUser: AuthUser = {
        id: finalAuthId,
        email: donor.email,
        role: donor.role,
        donorId: donor.id,
        fullName: donor.fullName,
        accountStatus: donor.accountStatus,
      };
      return { ok: true, donor, authUser, sessionToken };
    }

    // Preview in-memory fallback store
    let donorIdx = memoryStore.donors.findIndex(
      (d) =>
        d.authUserId === oauthAuthId ||
        (normalizedEmail && d.email.toLowerCase() === normalizedEmail)
    );
    let donor: Donor;

    if (donorIdx !== -1) {
      const existing = memoryStore.donors[donorIdx];
      if (existing.accountStatus === 'suspended') {
        return { ok: false, status: 403, error: 'Your account has been suspended by the Super Admin.' };
      }
      const nextRole: UserRole = enforceRolePolicy(normalizedEmail, existing.role, params.emailVerified);
      donor = {
        ...existing,
        authUserId: existing.authUserId || oauthAuthId,
        role: nextRole,
        avatarUrl: existing.avatarUrl || params.avatarUrl || DEFAULT_AVATAR_URL,
        lastSeenAt: nowIso,
      };
      memoryStore.donors[donorIdx] = donor;
      await recordUserActivity(
        null,
        req,
        { id: donor.authUserId || donor.userId, email: donor.email, role: donor.role },
        'login',
        `Signed in via ${providerLabel} (${donor.role})`
      );
    } else {
      const assignedRole: UserRole = enforceRolePolicy(normalizedEmail, 'donor', params.emailVerified);
      donor = {
        id: makeId('donor'),
        userId: oauthAuthId,
        authUserId: oauthAuthId,
        role: assignedRole,
        accountStatus: 'active',
        lastSeenAt: nowIso,
        fullName: params.fullName || normalizedEmail.split('@')[0] || 'New Sondhani Donor',
        bloodGroup: 'O+',
        batch: 'SZMC',
        districtArea: 'SZMC Campus, Bogura',
        avatarUrl: params.avatarUrl || DEFAULT_AVATAR_URL,
        availabilityStatus: 'available',
        estimatedNextEligibility: 'Ready',
        donationCount: 0,
        certificatesCount: 0,
        privacyLevel: 'public',
        contactPreference: 'allow_request',
        phoneNumber: '',
        email: normalizedEmail,
        achievements: [],
        isVerifiedDonor: assignedRole === 'super_admin',
        joinedDate: nowIso.slice(0, 10),
      };
      memoryStore.donors = [donor, ...memoryStore.donors];
      await recordUserActivity(
        null,
        req,
        { id: oauthAuthId, email: donor.email, role: donor.role },
        'signup',
        `Registered via ${providerLabel} (${donor.role})`
      );
    }

    const finalAuthId = donor.authUserId || donor.userId;
    const sessionToken = signLocalToken({
      sub: finalAuthId,
      email: donor.email,
      exp: Date.now() + SESSION_TTL_REMEMBERED_MS,
    });
    const authUser: AuthUser = {
      id: finalAuthId,
      email: donor.email,
      role: donor.role,
      donorId: donor.id,
      fullName: donor.fullName,
      accountStatus: donor.accountStatus,
    };
    return { ok: true, donor, authUser, sessionToken };
  }

  app.get('/api/auth/providers', (req: Request, res: Response) => {
    const googleCreds = getOAuthProviderCredentials('google');
    const facebookCreds = getOAuthProviderCredentials('facebook');
    return res.json({
      google: googleCreds.configured,
      facebook: facebookCreds.configured,
      redirectUri: getRedirectUri('/auth/callback', req),
    });
  });

  app.get('/api/auth/url', authLimiter, (req: Request, res: Response) => {
    const providerRaw = cleanString(req.query.provider, 20).toLowerCase();
    if (providerRaw !== 'google' && providerRaw !== 'facebook') {
      return res.status(400).json({ error: 'Unsupported OAuth provider requested.' });
    }
    const provider: OAuthProvider = providerRaw;
    const mode = req.query.mode === 'signup' ? 'signup' : 'login';
    const creds = getOAuthProviderCredentials(provider);
    const redirectUri = getRedirectUri('/auth/callback', req);

    if (!creds.configured) {
      return res.status(400).json({
        error: `${creds.label} sign-in is not configured yet. Add ${
          provider === 'google'
            ? 'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET'
            : 'FACEBOOK_CLIENT_ID and FACEBOOK_CLIENT_SECRET'
        } in Secrets and register ${redirectUri}.`,
        missingCredentials: true,
        provider,
        redirectUri,
      });
    }

    const { state, nonce, codeChallenge } = createOAuthState(provider, mode);
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    res.cookie(OAUTH_STATE_COOKIE_NAME, nonce, {
      httpOnly: true,
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
      path: '/auth/callback',
      maxAge: 10 * 60 * 1000,
    });

    if (provider === 'google') {
      const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
      authUrl.searchParams.set('client_id', creds.clientId);
      authUrl.searchParams.set('redirect_uri', redirectUri);
      authUrl.searchParams.set('response_type', 'code');
      authUrl.searchParams.set('scope', 'openid email profile');
      authUrl.searchParams.set('state', state);
      authUrl.searchParams.set('code_challenge', codeChallenge);
      authUrl.searchParams.set('code_challenge_method', 'S256');
      authUrl.searchParams.set('prompt', 'select_account');
      return res.json({ url: authUrl.toString() });
    }

    const fbAuthUrl = new URL('https://www.facebook.com/v20.0/dialog/oauth');
    fbAuthUrl.searchParams.set('client_id', creds.clientId);
    fbAuthUrl.searchParams.set('redirect_uri', redirectUri);
    fbAuthUrl.searchParams.set('response_type', 'code');
    fbAuthUrl.searchParams.set('scope', 'email,public_profile');
    fbAuthUrl.searchParams.set('state', state);
    return res.json({ url: fbAuthUrl.toString() });
  });

  app.get(['/auth/callback', '/auth/callback/'], authLimiter, async (req: Request, res: Response) => {
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    res.clearCookie(OAUTH_STATE_COOKIE_NAME, {
      httpOnly: true,
      sameSite: isHttps ? 'none' : 'lax',
      secure: isHttps,
      path: '/auth/callback',
    });

    const providerErr = cleanString(req.query.error_description || req.query.error, 200);
    if (providerErr) {
      return res
        .status(400)
        .type('html')
        .send(renderOAuthCallbackHtml(false, 'Sign-in was cancelled or denied by the provider.'));
    }

    const code = cleanString(req.query.code, 2000);
    const incomingState = cleanString(req.query.state, 200);
    const stateCookieNonce = parseCookies(req)[OAUTH_STATE_COOKIE_NAME];

    const pending = consumeOAuthState(incomingState, stateCookieNonce);
    if (!pending || !code) {
      return res
        .status(400)
        .type('html')
        .send(renderOAuthCallbackHtml(false, 'Invalid or expired authentication state. Please try again.'));
    }

    const creds = getOAuthProviderCredentials(pending.provider);
    if (!creds.configured) {
      return res
        .status(400)
        .type('html')
        .send(renderOAuthCallbackHtml(false, `${creds.label} OAuth credentials are not configured.`));
    }

    const redirectUri = getRedirectUri('/auth/callback', req);

    try {
      let providerUserId = '';
      let email = '';
      let emailVerified = false;
      let fullName = '';
      let avatarUrl = '';

      if (pending.provider === 'google') {
        const tokenBody = new URLSearchParams({
          grant_type: 'authorization_code',
          client_id: creds.clientId,
          client_secret: creds.clientSecret,
          code,
          redirect_uri: redirectUri,
          code_verifier: pending.codeVerifier,
        });
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: tokenBody.toString(),
          signal: AbortSignal.timeout(12_000),
        });
        const tokenJson = (await tokenRes.json().catch(() => ({}))) as Record<string, any>;
        if (!tokenRes.ok || typeof tokenJson.access_token !== 'string') {
          return res
            .status(400)
            .type('html')
            .send(renderOAuthCallbackHtml(false, 'Google token exchange failed. Please verify OAuth settings.'));
        }

        const profileRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
          headers: { Authorization: `Bearer ${tokenJson.access_token}` },
          signal: AbortSignal.timeout(12_000),
        });
        const profile = (await profileRes.json().catch(() => ({}))) as Record<string, any>;
        if (!profileRes.ok || !profile.sub || !profile.email) {
          return res
            .status(400)
            .type('html')
            .send(renderOAuthCallbackHtml(false, 'Unable to read Google account profile.'));
        }
        if (profile.email_verified === false) {
          return res
            .status(400)
            .type('html')
            .send(renderOAuthCallbackHtml(false, 'Please verify your Google email address first.'));
        }

        providerUserId = cleanString(String(profile.sub), 120);
        email = cleanString(String(profile.email), 120).toLowerCase();
        emailVerified = profile.email_verified !== false;
        fullName = cleanString(profile.name, 120) || email.split('@')[0];
        avatarUrl = sanitizeImageUrl(typeof profile.picture === 'string' ? profile.picture : '');
      } else {
        const fbTokenBody = new URLSearchParams({
          client_id: creds.clientId,
          client_secret: creds.clientSecret,
          redirect_uri: redirectUri,
          code,
        });
        const tokenRes = await fetch('https://graph.facebook.com/v20.0/oauth/access_token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: fbTokenBody.toString(),
          signal: AbortSignal.timeout(12_000),
        });
        const tokenJson = (await tokenRes.json().catch(() => ({}))) as Record<string, any>;
        if (!tokenRes.ok || typeof tokenJson.access_token !== 'string') {
          return res
            .status(400)
            .type('html')
            .send(renderOAuthCallbackHtml(false, 'Facebook token exchange failed. Please verify OAuth settings.'));
        }

        const profileRes = await fetch(
          'https://graph.facebook.com/v20.0/me?fields=id,name,email,picture.type(large)',
          {
            headers: { Authorization: `Bearer ${tokenJson.access_token}` },
            signal: AbortSignal.timeout(12_000),
          }
        );
        const profile = (await profileRes.json().catch(() => ({}))) as Record<string, any>;
        if (!profileRes.ok || !profile.id) {
          return res
            .status(400)
            .type('html')
            .send(renderOAuthCallbackHtml(false, 'Unable to read Facebook account profile.'));
        }

        providerUserId = cleanString(String(profile.id), 120);
        const rawFbEmail = cleanString(profile.email, 120).toLowerCase();
        emailVerified = Boolean(rawFbEmail && rawFbEmail.includes('@'));
        email = emailVerified ? rawFbEmail : `fb_${providerUserId}@facebook.sondhani.local`;
        fullName = cleanString(profile.name, 120) || 'Sondhani Donor';
        avatarUrl = sanitizeImageUrl(
          typeof profile.picture?.data?.url === 'string' ? profile.picture.data.url : ''
        );
      }

      if (!providerUserId || !email) {
        return res
          .status(400)
          .type('html')
          .send(renderOAuthCallbackHtml(false, 'Provider returned incomplete profile details.'));
      }

      const provisioned = await findOrProvisionOAuthDonor(req, {
        provider: pending.provider,
        providerUserId,
        email,
        emailVerified,
        fullName,
        avatarUrl,
      });

      if ('error' in provisioned) {
        return res
          .status(provisioned.status)
          .type('html')
          .send(renderOAuthCallbackHtml(false, provisioned.error));
      }

      setSessionCookie(req, res, provisioned.sessionToken);
      return res.status(200).type('html').send(renderOAuthCallbackHtml(true));
    } catch {
      return res
        .status(500)
        .type('html')
        .send(renderOAuthCallbackHtml(false, 'Unexpected authentication error. Please try again.'));
    }
  });

  app.get('/api/auth/status', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    return res.json({ connected: Boolean(session) });
  });

  app.get('/api/auth/oauth/session', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSessionRaw(req);
    if (!session) {
      return res.status(401).json({ error: 'No active session found. Please complete sign-in.' });
    }
    if (session.authUser.accountStatus === 'suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by the Super Admin.' });
    }
    return res.json({
      connected: true,
      accessToken: session.token,
      user: session.authUser,
      donor: session.donor,
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
    return res.json({ user: req.authUser, donor: req.donorRecord });
  });

  app.post('/api/auth/logout', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSessionRaw(req);
    const token = extractToken(req);
    if (token) {
      if (memoryStore.revokedTokenHashes.size > 5000) {
        memoryStore.revokedTokenHashes.clear();
      }
      memoryStore.revokedTokenHashes.add(hashToken(token));
    }
    clearSessionCookie(req, res);
    const supabase = await getOperationalSupabase();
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
  // BOOTSTRAP ENDPOINT (Sanitized Public + Scoped Session)
  // =========================================================
  app.get('/api/bootstrap', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const viewer = session?.authUser ?? null;
    const supabase = await getOperationalSupabase();

    const buildPreviewPayload = () => {
      const donorId = viewer?.donorId;
      const readSet = donorId ? memoryStore.notificationReads.get(donorId) ?? new Set<string>() : new Set<string>();
      const visibleDonors = memoryStore.donors
        .map((d) => sanitizeDonorForViewer(d, viewer))
        .filter((d): d is Donor => Boolean(d));
      const isAdminOrSuper = isStaffRole(viewer?.role);
      const visibleDonorIds = new Set(visibleDonors.map((d) => d.id));
      const rawVisibleDonations = isAdminOrSuper
        ? memoryStore.donationRecords
        : viewer
        ? memoryStore.donationRecords.filter((d) => d.donorId === viewer.donorId || d.status === 'verified')
        : [];
      const visibleDonations = rawVisibleDonations.map((d) =>
        isAdminOrSuper || d.donorId === viewer?.donorId ? d : { ...d, proofUrl: undefined }
      );
      const visibleCertificates = isAdminOrSuper
        ? memoryStore.certificates
        : memoryStore.certificates.filter((c) => visibleDonorIds.has(c.donorId));
      const visibleNotices = isAdminOrSuper
        ? memoryStore.notices
        : memoryStore.notices.filter((n) => n.isActive);
      const visibleSiteSettings = isAdminOrSuper
        ? memoryStore.siteSettings
        : { ...memoryStore.siteSettings, updatedBy: undefined };

      const legacyLikedIds = new Set<string>();
      if (donorId) {
        memoryStore.posts.forEach((p) => {
          if (memoryStore.postLikes.get(p.id)?.has(donorId)) legacyLikedIds.add(p.id);
        });
      }
      const enrichedPosts = enrichAndFilterPostsForViewer(
        memoryStore.posts,
        memoryStore.donors,
        viewer,
        memoryStore.donorFollows,
        memoryStore.postBookmarks,
        memoryStore.donorBlocks,
        memoryStore.postReactions,
        legacyLikedIds
      );
      const communitySocial = buildCommunitySocialFromMaps(
        viewer,
        memoryStore.donorFollows,
        memoryStore.postBookmarks,
        memoryStore.donorBlocks,
        memoryStore.communityReports
      );

      return {
        persisted: true,
        storageMode: 'preview',
        bootstrapNeedsSuperAdmin: false,
        sessionUser: viewer,
        sessionDonor: session?.donor ?? null,
        donors: visibleDonors,
        requests: memoryStore.requests.map((r) => {
          const hasPledged = donorId ? memoryStore.requestPledges.get(r.id)?.has(donorId) ?? false : false;
          return {
            ...sanitizeRequestForViewer(r, viewer, hasPledged),
            hasPledged,
          };
        }),
        donationRecords: visibleDonations,
        certificates: visibleCertificates,
        posts: enrichedPosts,
        communitySocial,
        camps: memoryStore.camps.map((c) => ({
          ...c,
          isRegistered: donorId ? memoryStore.campRegistrations.get(c.id)?.has(donorId) ?? false : false,
        })),
        notifications: filterNotificationsForViewer(memoryStore.notifications, viewer, readSet),
        notices: visibleNotices,
        siteSettings: visibleSiteSettings,
        siteContent: memoryStore.siteContent
          ? isAdminOrSuper
            ? memoryStore.siteContent
            : { ...memoryStore.siteContent, updatedBy: undefined }
          : null,
        statsSummary: computeStatsSummary(
          memoryStore.donors,
          memoryStore.requests,
          memoryStore.donationRecords
        ),
      };
    };

    if (!supabase) {
      return res.json(buildPreviewPayload());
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
        cachedDbReadyState = { ok: false, checkedAt: Date.now() };
        console.error('Supabase bootstrap query error:', firstError.message);
        return res.json(buildPreviewPayload());
      }

      const dbDonors = (donorsRes.data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
      const dbRequests = (requestsRes.data ?? []).map(mapRequestRow);
      const dbDonations = (donationsRes.data ?? []).map(mapDonationRow);
      const dbCerts = (certsRes.data ?? []).map(mapCertificateRow);
      let dbPosts = (postsRes.data ?? []).map(mapPostRow);
      let dbCamps = (campsRes.data ?? []).map(mapCampRow);
      const dbNotifs = (notifsRes.data ?? []).map(mapNotificationRow);

      // Load per-user relational state gracefully if normalized tables exist
      const donorId = viewer?.donorId;
      const likedPostIds = new Set<string>();
      const registeredCampIds = new Set<string>();
      const pledgedRequestIds = new Set<string>();
      const readNotifIds = new Set<string>();

      if (donorId) {
        const [likesRes, campRegRes, pledgeRes, readRes] = await Promise.all([
          supabase.from('post_likes').select('post_id').eq('donor_id', donorId),
          supabase.from('camp_registrations').select('camp_id').eq('donor_id', donorId),
          supabase.from('request_pledges').select('request_id').eq('donor_id', donorId),
          supabase.from('notification_reads').select('notification_id').eq('donor_id', donorId),
        ]);

        if (!likesRes.error && Array.isArray(likesRes.data)) {
          likesRes.data.forEach((x) => likedPostIds.add(String(x.post_id)));
        } else {
          dbPosts.forEach((p) => {
            if (memoryStore.postLikes.get(p.id)?.has(donorId)) likedPostIds.add(p.id);
          });
        }

        if (!campRegRes.error && Array.isArray(campRegRes.data)) {
          campRegRes.data.forEach((x) => registeredCampIds.add(String(x.camp_id)));
        } else {
          dbCamps.forEach((c) => {
            if (memoryStore.campRegistrations.get(c.id)?.has(donorId)) registeredCampIds.add(c.id);
          });
        }

        if (!pledgeRes.error && Array.isArray(pledgeRes.data)) {
          pledgeRes.data.forEach((x) => pledgedRequestIds.add(String(x.request_id)));
        } else {
          dbRequests.forEach((r) => {
            if (memoryStore.requestPledges.get(r.id)?.has(donorId)) pledgedRequestIds.add(r.id);
          });
        }

        if (!readRes.error && Array.isArray(readRes.data)) {
          readRes.data.forEach((x) => readNotifIds.add(String(x.notification_id)));
        } else {
          const memReads = memoryStore.notificationReads.get(donorId);
          memReads?.forEach((nid) => readNotifIds.add(nid));
        }
      }

      // Load community social graph & interaction tables gracefully (falling back to memoryStore if optional tables aren't migrated yet)
      const isAdminOrSuper = isStaffRole(viewer?.role);
      const [followsRes, bookmarksRes, blocksRes, reactionsRes, reportsRes] = await Promise.all([
        supabase.from('donor_follows').select('follower_id, following_id'),
        supabase.from('post_bookmarks').select('post_id, donor_id'),
        donorId
          ? supabase
              .from('donor_blocks')
              .select('blocker_id, blocked_id')
              .or(`blocker_id.eq.${donorId},blocked_id.eq.${donorId}`)
          : Promise.resolve({ data: [], error: null }),
        donorId
          ? supabase.from('post_reactions').select('post_id, donor_id, reaction_type').eq('donor_id', donorId)
          : Promise.resolve({ data: [], error: null }),
        isAdminOrSuper
          ? supabase.from('community_reports').select('*').order('created_at', { ascending: false }).limit(100)
          : Promise.resolve({ data: [], error: null }),
      ]);

      const followsMap = new Map<string, Set<string>>();
      if (!followsRes.error && Array.isArray(followsRes.data)) {
        for (const row of followsRes.data) {
          const fId = String(row.follower_id);
          const tId = String(row.following_id);
          const set = followsMap.get(fId) ?? new Set<string>();
          set.add(tId);
          followsMap.set(fId, set);
        }
      } else {
        for (const [k, v] of memoryStore.donorFollows.entries()) followsMap.set(k, new Set(v));
      }

      const bookmarksMap = new Map<string, Set<string>>();
      if (!bookmarksRes.error && Array.isArray(bookmarksRes.data)) {
        for (const row of bookmarksRes.data) {
          const dId = String(row.donor_id);
          const pId = String(row.post_id);
          const set = bookmarksMap.get(dId) ?? new Set<string>();
          set.add(pId);
          bookmarksMap.set(dId, set);
        }
      } else {
        for (const [k, v] of memoryStore.postBookmarks.entries()) bookmarksMap.set(k, new Set(v));
      }

      const blocksMap = new Map<string, Set<string>>();
      if (!blocksRes.error && Array.isArray(blocksRes.data)) {
        for (const row of blocksRes.data as Array<Record<string, any>>) {
          const bId = String(row.blocker_id);
          const tId = String(row.blocked_id);
          const set = blocksMap.get(bId) ?? new Set<string>();
          set.add(tId);
          blocksMap.set(bId, set);
        }
      } else {
        for (const [k, v] of memoryStore.donorBlocks.entries()) blocksMap.set(k, new Set(v));
      }

      const reactionsByPost = new Map<string, Map<string, ReactionType>>();
      if (!reactionsRes.error && Array.isArray(reactionsRes.data)) {
        for (const row of reactionsRes.data as Array<Record<string, any>>) {
          const pId = String(row.post_id);
          const dId = String(row.donor_id);
          const rType = VALID_REACTION_TYPES.has(row.reaction_type) ? (row.reaction_type as ReactionType) : 'like';
          const m = reactionsByPost.get(pId) ?? new Map<string, ReactionType>();
          m.set(dId, rType);
          reactionsByPost.set(pId, m);
        }
      } else {
        for (const [k, v] of memoryStore.postReactions.entries()) reactionsByPost.set(k, new Map(v));
      }

      const dbReports: CommunityReport[] =
        !reportsRes.error && Array.isArray(reportsRes.data)
          ? (reportsRes.data as Array<Record<string, any>>).map((r) => ({
              id: String(r.id),
              postId: String(r.post_id),
              commentId: r.comment_id ? String(r.comment_id) : undefined,
              reporterDonorId: String(r.reporter_donor_id),
              reporterName: String(r.reporter_name),
              targetDonorId: String(r.target_donor_id),
              targetName: String(r.target_name),
              reason: (VALID_REPORT_REASONS.has(r.reason) ? r.reason : 'other') as ReportReason,
              details: r.details ? String(r.details) : undefined,
              status: (r.status === 'resolved' || r.status === 'dismissed' ? r.status : 'open') as
                | 'open'
                | 'resolved'
                | 'dismissed',
              postExcerpt: r.post_excerpt ? String(r.post_excerpt) : undefined,
              createdAt: String(r.created_at ?? new Date().toISOString()),
              resolvedBy: r.resolved_by ? String(r.resolved_by) : undefined,
              resolvedAt: r.resolved_at ? String(r.resolved_at) : undefined,
            }))
          : memoryStore.communityReports;

      dbPosts = enrichAndFilterPostsForViewer(
        dbPosts,
        dbDonors,
        viewer,
        followsMap,
        bookmarksMap,
        blocksMap,
        reactionsByPost,
        likedPostIds
      );
      const communitySocial = buildCommunitySocialFromMaps(
        viewer,
        followsMap,
        bookmarksMap,
        blocksMap,
        dbReports
      );
      dbCamps = dbCamps.map((c) => ({ ...c, isRegistered: registeredCampIds.has(c.id) }));

      const rawVisibleDonations = isAdminOrSuper
        ? dbDonations
        : viewer
        ? dbDonations.filter((d) => d.donorId === viewer.donorId || d.status === 'verified')
        : [];
      const visibleDonations = rawVisibleDonations.map((d) =>
        isAdminOrSuper || d.donorId === viewer?.donorId ? d : { ...d, proofUrl: undefined }
      );

      const visibleDonors = dbDonors
        .map((d) => sanitizeDonorForViewer(d, viewer))
        .filter((d): d is Donor => Boolean(d));
      const visibleDonorIds = new Set(visibleDonors.map((d) => d.id));
      const visibleCertificates = isAdminOrSuper
        ? dbCerts
        : dbCerts.filter((c) => visibleDonorIds.has(c.donorId));
      const allNotices = noticesRes.error ? memoryStore.notices : (noticesRes.data ?? []).map(mapNoticeRow);
      const visibleNotices = isAdminOrSuper ? allNotices : allNotices.filter((n) => n.isActive);
      const rawSettings =
        !settingsRes.error && settingsRes.data && settingsRes.data[0]
          ? mapSiteSettingsRow(settingsRes.data[0])
          : memoryStore.siteSettings;
      const visibleSiteSettings = isAdminOrSuper ? rawSettings : { ...rawSettings, updatedBy: undefined };

      return res.json({
        persisted: true,
        storageMode: 'supabase',
        bootstrapNeedsSuperAdmin: false,
        sessionUser: viewer,
        sessionDonor: session?.donor ?? null,
        donors: visibleDonors,
        requests: dbRequests.map((r) => {
          const hasPledged = pledgedRequestIds.has(r.id);
          return {
            ...sanitizeRequestForViewer(r, viewer, hasPledged),
            hasPledged,
          };
        }),
        donationRecords: visibleDonations,
        certificates: visibleCertificates,
        posts: dbPosts,
        communitySocial,
        camps: dbCamps,
        notifications: filterNotificationsForViewer(dbNotifs, viewer, readNotifIds),
        notices: visibleNotices,
        siteSettings: visibleSiteSettings,
        siteContent: memoryStore.siteContent
          ? isAdminOrSuper
            ? memoryStore.siteContent
            : { ...memoryStore.siteContent, updatedBy: undefined }
          : null,
        statsSummary: computeStatsSummary(dbDonors, dbRequests, dbDonations),
      });
    } catch (err) {
      console.error('Supabase bootstrap failed:', err);
      return res.json(buildPreviewPayload());
    }
  });

  // =========================================================
  // PUBLIC & DONOR INTERACTION ROUTES
  // =========================================================
  app.post('/api/requests', publicActionLimiter, async (req: AuthedRequest, res: Response) => {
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

    if (
      !requesterName ||
      !contactPhone ||
      !VALID_BLOOD_GROUPS.has(bloodGroup) ||
      !Number.isInteger(unitsRequired) ||
      unitsRequired < 1 ||
      unitsRequired > 20 ||
      !hospitalLocation ||
      !isValidIsoCalendarDate(requiredDate) ||
      !requiredTime ||
      !VALID_URGENCIES.has(urgency)
    ) {
      return res.status(400).json({ error: 'Invalid blood request payload. Check required fields, YYYY-MM-DD date, and units (1-20).' });
    }

    const isStaff = isStaffRole(session?.authUser.role);
    const initialStatus: RequestStatus = isStaff ? 'verified' : 'pending';

    const requestRecord: BloodRequest = {
      id: makeId('req'),
      requesterName,
      requesterDonorId: session?.authUser.donorId,
      contactPhone,
      bloodGroup,
      unitsRequired,
      hospitalLocation,
      requiredDate,
      requiredTime,
      urgency,
      additionalInfo,
      status: initialStatus,
      verifiedBy: isStaff ? `${session!.authUser.fullName} (Desk)` : undefined,
      createdAt: new Date().toISOString(),
      responsesCount: 0,
      hasPledged: false,
    };

    const supabase = await getOperationalSupabase();
    const saveRes = await insertRequestResilient(supabase, requestRecord);
    if (saveRes.error) {
      return res.status(500).json({ error: 'Failed to save blood request.' });
    }

    // Notify Admins for triage, and notify compatible donors if already verified/critical
    const adminNotif: InternalNotification = {
      id: makeId('notif-adm'),
      userId: 'admins',
      type: 'emergency',
      title: `New ${urgency.toUpperCase()} ${bloodGroup} Request`,
      message: `${unitsRequired} unit(s) at ${hospitalLocation} (${requesterName}). Status: ${initialStatus}.`,
      timestamp: 'Just now',
      isRead: false,
      entityId: requestRecord.id,
    };
    await insertNotificationResilient(supabase, adminNotif);

    let donorNotifs: InternalNotification[] = [];
    if (initialStatus === 'verified') {
      donorNotifs = await notifyCompatibleDonorsForRequest(supabase, requestRecord);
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

    const viewerNotif =
      donorNotifs.find((n) => n.userId === session?.authUser.donorId) ||
      (isStaff ? adminNotif : null);

    return res.status(201).json({
      request: sanitizeRequestForViewer(requestRecord, session?.authUser ?? null, false),
      notification: viewerNotif,
      notifiedDonorsCount: donorNotifs.length,
    });
  });

  app.post('/api/requests/:id/pledge', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing request ID.' });

    const donorId = req.authUser!.donorId;
    const supabase = await getOperationalSupabase();
    let updatedCount = 1;
    let targetRequest: BloodRequest | null = null;

    if (supabase) {
      const { data: existing, error: fetchErr } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('id', id)
        .single();
      if (fetchErr || !existing) return res.status(404).json({ error: 'Blood request not found.' });
      targetRequest = mapRequestRow(existing);
      if (
        targetRequest.status === 'fulfilled' ||
        targetRequest.status === 'rejected' ||
        targetRequest.status === 'expired'
      ) {
        return res.status(400).json({ error: 'This blood request is already closed.' });
      }

      // Deduplicate pledge per donor
      const { error: pledgeInsertErr } = await supabase
        .from('request_pledges')
        .insert({ request_id: id, donor_id: donorId });

      if (pledgeInsertErr) {
        if (pledgeInsertErr.code === '23505') {
          return res.status(409).json({
            error: 'You have already pledged to respond to this request.',
            responsesCount: targetRequest.responsesCount,
            hasPledged: true,
          });
        }
        if (isMissingRelationError(pledgeInsertErr)) {
          const set = memoryStore.requestPledges.get(id) ?? new Set<string>();
          if (set.has(donorId)) {
            return res.status(409).json({
              error: 'You have already pledged to respond to this request.',
              responsesCount: targetRequest.responsesCount,
              hasPledged: true,
            });
          }
          set.add(donorId);
          memoryStore.requestPledges.set(id, set);
        } else {
          return res.status(500).json({ error: 'Failed to record emergency pledge.' });
        }
      }

      updatedCount = targetRequest.responsesCount + 1;
      const { error: updErr } = await supabase
        .from('blood_requests')
        .update({ responses_count: updatedCount })
        .eq('id', id);
      if (updErr) return res.status(500).json({ error: 'Failed to update pledge count.' });
    } else {
      const idx = memoryStore.requests.findIndex((r) => r.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Blood request not found.' });
      const currentReq = memoryStore.requests[idx];
      if (
        currentReq.status === 'fulfilled' ||
        currentReq.status === 'rejected' ||
        currentReq.status === 'expired'
      ) {
        return res.status(400).json({ error: 'This blood request is already closed.' });
      }
      const set = memoryStore.requestPledges.get(id) ?? new Set<string>();
      if (set.has(donorId)) {
        return res.status(409).json({
          error: 'You have already pledged to respond to this request.',
          responsesCount: currentReq.responsesCount,
          hasPledged: true,
        });
      }
      set.add(donorId);
      memoryStore.requestPledges.set(id, set);
      updatedCount = currentReq.responsesCount + 1;
      memoryStore.requests[idx] = { ...currentReq, responsesCount: updatedCount };
      targetRequest = memoryStore.requests[idx];
    }

    if (targetRequest?.requesterDonorId && targetRequest.requesterDonorId !== donorId) {
      await insertNotificationResilient(supabase, {
        id: makeId('notif-pld'),
        userId: targetRequest.requesterDonorId,
        type: 'emergency',
        title: `Donor Responded (${req.donorRecord!.bloodGroup})`,
        message: `${req.donorRecord!.fullName} pledged to help with your ${targetRequest.bloodGroup} blood request at ${targetRequest.hospitalLocation}.`,
        timestamp: 'Just now',
        isRead: false,
        entityId: id,
      });
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'emergency_pledge',
      `Pledged to respond to blood request ${id}`
    );

    const pledgedRequestView = targetRequest
      ? sanitizeRequestForViewer(
          { ...targetRequest, responsesCount: updatedCount, hasPledged: true },
          req.authUser!,
          true
        )
      : undefined;

    return res.json({
      ok: true,
      responsesCount: updatedCount,
      hasPledged: true,
      request: pledgedRequestView,
    });
  });

  app.delete('/api/requests/:id/pledge', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing request ID.' });

    const donorId = req.authUser!.donorId;
    const supabase = await getOperationalSupabase();
    let updatedCount = 0;
    let targetRequest: BloodRequest | null = null;

    if (supabase) {
      const { data: existing, error: fetchErr } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('id', id)
        .single();
      if (fetchErr || !existing) return res.status(404).json({ error: 'Blood request not found.' });
      targetRequest = mapRequestRow(existing);
      if (
        targetRequest.status === 'fulfilled' ||
        targetRequest.status === 'rejected' ||
        targetRequest.status === 'expired'
      ) {
        return res.status(400).json({ error: 'This blood request is already closed.' });
      }

      const { data: existingPledge, error: checkErr } = await supabase
        .from('request_pledges')
        .select('request_id')
        .eq('request_id', id)
        .eq('donor_id', donorId)
        .maybeSingle();

      if (!checkErr) {
        if (!existingPledge) {
          return res.json({
            ok: true,
            responsesCount: targetRequest.responsesCount,
            hasPledged: false,
            request: sanitizeRequestForViewer({ ...targetRequest, hasPledged: false }, req.authUser!, false),
          });
        }
        const { error: delErr } = await supabase
          .from('request_pledges')
          .delete()
          .eq('request_id', id)
          .eq('donor_id', donorId);
        if (delErr) return res.status(500).json({ error: 'Failed to withdraw emergency pledge.' });
      } else if (isMissingRelationError(checkErr)) {
        const set = memoryStore.requestPledges.get(id);
        if (!set || !set.has(donorId)) {
          return res.json({
            ok: true,
            responsesCount: targetRequest.responsesCount,
            hasPledged: false,
            request: sanitizeRequestForViewer({ ...targetRequest, hasPledged: false }, req.authUser!, false),
          });
        }
        set.delete(donorId);
      } else {
        return res.status(500).json({ error: 'Failed to withdraw emergency pledge.' });
      }

      updatedCount = Math.max(0, targetRequest.responsesCount - 1);
      const { error: updErr } = await supabase
        .from('blood_requests')
        .update({ responses_count: updatedCount })
        .eq('id', id);
      if (updErr) return res.status(500).json({ error: 'Failed to update pledge count.' });
    } else {
      const idx = memoryStore.requests.findIndex((r) => r.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Blood request not found.' });
      const currentReq = memoryStore.requests[idx];
      if (
        currentReq.status === 'fulfilled' ||
        currentReq.status === 'rejected' ||
        currentReq.status === 'expired'
      ) {
        return res.status(400).json({ error: 'This blood request is already closed.' });
      }
      const set = memoryStore.requestPledges.get(id);
      if (!set || !set.has(donorId)) {
        return res.json({
          ok: true,
          responsesCount: currentReq.responsesCount,
          hasPledged: false,
          request: sanitizeRequestForViewer({ ...currentReq, hasPledged: false }, req.authUser!, false),
        });
      }
      set.delete(donorId);
      updatedCount = Math.max(0, currentReq.responsesCount - 1);
      memoryStore.requests[idx] = { ...currentReq, responsesCount: updatedCount };
      targetRequest = memoryStore.requests[idx];
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'emergency_pledge',
      `Withdrew pledge for blood request ${id}`
    );

    const withdrawnRequestView = targetRequest
      ? sanitizeRequestForViewer(
          { ...targetRequest, responsesCount: updatedCount, hasPledged: false },
          req.authUser!,
          false
        )
      : undefined;

    return res.json({
      ok: true,
      responsesCount: updatedCount,
      hasPledged: false,
      request: withdrawnRequestView,
    });
  });

  app.get('/api/requests/:id/responders', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing request ID.' });

    const viewer = req.authUser!;
    const isPrivileged = isStaffRole(viewer.role);
    const supabase = await getOperationalSupabase();

    let targetRequest: BloodRequest | null = null;
    let responderIds: string[] = [];
    let allDonors: Donor[] = [];

    if (supabase) {
      const { data: reqRow, error: reqErr } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('id', id)
        .single();
      if (reqErr || !reqRow) return res.status(404).json({ error: 'Blood request not found.' });
      targetRequest = mapRequestRow(reqRow);

      const isOwner = Boolean(
        targetRequest.requesterDonorId && targetRequest.requesterDonorId === viewer.donorId
      );
      if (!isPrivileged && !isOwner) {
        return res.status(403).json({
          error: 'Only the request attendant or Sondhani Duty Desk can view pledged responders.',
        });
      }

      const { data: pledgeRows, error: pledgeErr } = await supabase
        .from('request_pledges')
        .select('donor_id')
        .eq('request_id', id);

      if (!pledgeErr && Array.isArray(pledgeRows)) {
        responderIds = pledgeRows.map((p) => String(p.donor_id));
      } else if (isMissingRelationError(pledgeErr)) {
        responderIds = Array.from(memoryStore.requestPledges.get(id) ?? []);
      }

      if (responderIds.length > 0) {
        const { data: donorRows } = await supabase
          .from('donors')
          .select('*')
          .in('id', responderIds);
        if (Array.isArray(donorRows)) {
          allDonors = donorRows.map((r) => applyDonorOverlay(mapDonorRow(r)));
        }
      }
    } else {
      targetRequest = memoryStore.requests.find((r) => r.id === id) ?? null;
      if (!targetRequest) return res.status(404).json({ error: 'Blood request not found.' });
      const isOwner = Boolean(
        targetRequest.requesterDonorId && targetRequest.requesterDonorId === viewer.donorId
      );
      if (!isPrivileged && !isOwner) {
        return res.status(403).json({
          error: 'Only the request attendant or Sondhani Duty Desk can view pledged responders.',
        });
      }
      responderIds = Array.from(memoryStore.requestPledges.get(id) ?? []);
      allDonors = memoryStore.donors.filter((d) => responderIds.includes(d.id));
    }

    const responders = allDonors.map((d) => {
      const isHiddenDonor = !isPrivileged && d.privacyLevel === 'private';
      return {
        id: d.id,
        fullName: isHiddenDonor ? 'Verified SZMC Donor' : d.fullName,
        bloodGroup: d.bloodGroup,
        batch: d.batch,
        districtArea:
          !isPrivileged && d.privacyLevel === 'limited'
            ? 'SZMC / Bogura Region'
            : isHiddenDonor
            ? 'Private Profile'
            : d.districtArea,
        phoneNumber:
          isPrivileged
            ? d.phoneNumber
            : d.contactPreference === 'hide_contact' || d.privacyLevel === 'private'
            ? 'Protected (Coordinate via Admin Desk)'
            : d.phoneNumber,
        isVerifiedDonor: d.isVerifiedDonor,
      };
    });

    return res.json({ responders });
  });

  app.post('/api/donors/:id/contact-request', publicActionLimiter, async (req: AuthedRequest, res: Response) => {
    const targetDonorId = cleanString(req.params.id, 80);
    const requesterName = cleanString(req.body?.requesterName, 120);
    const requesterPhone = cleanString(req.body?.requesterPhone, 30);
    const reason = cleanString(req.body?.reason, 300);

    if (!targetDonorId || !requesterName || !requesterPhone || !reason) {
      return res.status(400).json({ error: 'Target donor, your name, phone number, and reason are required.' });
    }

    const session = await resolveSession(req);
    const supabase = await getOperationalSupabase();

    let targetDonor: Donor | null = null;
    if (supabase) {
      const { data } = await supabase.from('donors').select('*').eq('id', targetDonorId).limit(1);
      if (data && data[0]) targetDonor = applyDonorOverlay(mapDonorRow(data[0]));
    } else {
      targetDonor = memoryStore.donors.find((d) => d.id === targetDonorId) ?? null;
    }

    const isStaff = isStaffRole(session?.authUser.role);
    const isSelf = session?.authUser.donorId === targetDonor?.id;
    if (
      !targetDonor ||
      targetDonor.accountStatus === 'suspended' ||
      (targetDonor.privacyLevel === 'private' && !isStaff && !isSelf)
    ) {
      return res.status(404).json({ error: 'Donor not found.' });
    }

    const requestId = `creq-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    if (supabase) {
      const { error } = await supabase.from('donor_contact_requests').insert({
        id: requestId,
        target_donor_id: targetDonorId,
        requester_donor_id: session?.authUser.donorId ?? null,
        requester_name: requesterName,
        requester_phone: requesterPhone,
        reason,
      });
      if (error && !isMissingRelationError(error)) {
        return res.status(500).json({ error: 'Failed to dispatch contact request.' });
      }
      if (error && isMissingRelationError(error)) {
        memoryStore.contactRequests.unshift({
          id: requestId,
          targetDonorId,
          requesterDonorId: session?.authUser.donorId,
          requesterName,
          requesterPhone,
          reason,
          createdAt: new Date().toISOString(),
        });
      }
    } else {
      memoryStore.contactRequests.unshift({
        id: requestId,
        targetDonorId,
        requesterDonorId: session?.authUser.donorId,
        requesterName,
        requesterPhone,
        reason,
        createdAt: new Date().toISOString(),
      });
    }

    await insertNotificationResilient(supabase, {
      id: makeId('notif-ctc'),
      userId: targetDonor.id,
      type: 'emergency',
      title: `New Donor Contact Request`,
      message: `${requesterName} (${requesterPhone}) requested to contact you regarding: ${reason}`,
      timestamp: 'Just now',
      isRead: false,
    });

    if (session) {
      await recordUserActivity(
        supabase,
        req,
        { id: session.authUser.id, email: session.authUser.email, role: session.authUser.role },
        'blood_request',
        `Sent contact request to donor ${targetDonor.id}`
      );
    }

    const recipientLabel =
      targetDonor.privacyLevel === 'limited' || targetDonor.contactPreference === 'hide_contact'
        ? 'The requested donor'
        : targetDonor.fullName;

    return res.status(201).json({
      ok: true,
      requestId,
      message: `${recipientLabel} has been notified via the Sondhani SZMC alert system.`,
    });
  });

  app.post('/api/donations', requireAuth, publicActionLimiter, async (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const donorId = req.authUser!.donorId;
    const donor = req.donorRecord!;
    const date = cleanString(body.date, 30);
    const location = cleanString(body.location, 180);
    const bloodGroup = (VALID_BLOOD_GROUPS.has(body.bloodGroup) ? body.bloodGroup : donor.bloodGroup) as BloodGroup;
    const verificationNotes = cleanString(body.verificationNotes, 400) || undefined;
    const proofUrl = sanitizeImageUrl(body.proofUrl);
    const maxAllowedDate = addDaysIso(new Date().toISOString().slice(0, 10), 1);

    if (!isValidIsoCalendarDate(date) || date > maxAllowedDate || !location || !VALID_BLOOD_GROUPS.has(bloodGroup)) {
      return res.status(400).json({ error: 'Valid donation date (YYYY-MM-DD, not in the future), location, and blood group are required.' });
    }

    const supabase = await getOperationalSupabase();
    let nextNumber = donor.donationCount + 1;

    if (supabase) {
      const { data: existingRows } = await supabase
        .from('donation_records')
        .select('donation_number, status')
        .eq('donor_id', donorId)
        .neq('status', 'rejected');
      if (Array.isArray(existingRows) && existingRows.length > 0) {
        const maxNum = existingRows.reduce((m, r) => Math.max(m, Number(r.donation_number || 0)), donor.donationCount);
        nextNumber = maxNum + 1;
      }
    } else {
      const maxNum = memoryStore.donationRecords
        .filter((d) => d.donorId === donorId && d.status !== 'rejected')
        .reduce((m, r) => Math.max(m, r.donationNumber), donor.donationCount);
      nextNumber = maxNum + 1;
    }

    const record: DonationRecord = {
      id: makeId('don'),
      donorId,
      donationNumber: nextNumber,
      date,
      location,
      bloodGroup,
      status: 'pending',
      verificationNotes,
      proofUrl,
    };

    const notif: InternalNotification = {
      id: makeId('notif'),
      userId: donorId,
      title: 'Donation Submission Received',
      message: `Donation #${nextNumber} submitted. It will be verified by an authorized Admin shortly.`,
      timestamp: 'Just now',
      type: 'donation_verified',
      isRead: false,
      entityId: record.id,
    };

    const adminNotif: InternalNotification = {
      id: makeId('notif-adm'),
      userId: 'admins',
      type: 'system',
      title: `Pending Donation Verification (#${nextNumber})`,
      message: `${donor.fullName} (${bloodGroup}) logged a donation at ${location} awaiting approval.`,
      timestamp: 'Just now',
      isRead: false,
      entityId: record.id,
    };

    if (supabase) {
      const { error } = await insertDonationResilient(supabase, record);
      if (error) return res.status(500).json({ error: 'Failed to save donation record.' });
      await insertNotificationResilient(supabase, notif);
      await insertNotificationResilient(supabase, adminNotif);
    } else {
      memoryStore.donationRecords = [record, ...memoryStore.donationRecords];
      memoryStore.notifications = [adminNotif, notif, ...memoryStore.notifications];
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'donation_submit',
      `Submitted Donation #${nextNumber} (${bloodGroup}) at ${location}`
    );

    return res.status(201).json({ record, notification: notif });
  });

  app.patch('/api/donors/:id/status', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const status = req.body?.status as AvailabilityStatus;
    if (!id || !VALID_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid availability status.' });
    }

    const isOwner = req.authUser?.donorId === id;
    const isAdmin = isStaffRole(req.authUser?.role);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only update your own availability status.' });
    }

    const supabase = await getOperationalSupabase();
    const updatePatch =
      status === 'available'
        ? { availability_status: status, estimated_next_eligibility: 'Ready' }
        : { availability_status: status };
    if (supabase) {
      const { data, error } = await supabase
        .from('donors')
        .update(updatePatch)
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to update donor status.' });
      if (!data) return res.status(404).json({ error: 'Donor not found.' });
    } else {
      const idx = memoryStore.donors.findIndex((d) => d.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Donor not found.' });
      memoryStore.donors[idx] = {
        ...memoryStore.donors[idx],
        availabilityStatus: status,
        ...(status === 'available' ? { estimatedNextEligibility: 'Ready' } : {}),
      };
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'profile_update',
      `Updated availability status to ${status}`
    );

    return res.json({ ok: true });
  });

  app.post('/api/donors/onboard', requireAuth, async (req: AuthedRequest, res: Response) => {
    const body = req.body as Partial<Donor> | undefined;
    const targetId = req.authUser!.donorId;
    const existing = req.donorRecord!;

    // Security: NEVER allow client to self-assign donationCount, achievements, certificatesCount, or role
    const safeDonor: Donor = {
      ...existing,
      fullName: cleanString(body?.fullName, 120) || existing.fullName,
      bloodGroup: VALID_BLOOD_GROUPS.has(body?.bloodGroup as BloodGroup)
        ? (body?.bloodGroup as BloodGroup)
        : existing.bloodGroup,
      batch: cleanString(body?.batch, 80) || existing.batch,
      districtArea: cleanString(body?.districtArea, 120) || existing.districtArea,
      avatarUrl: sanitizeImageUrl(body?.avatarUrl) || existing.avatarUrl || DEFAULT_AVATAR_URL,
      phoneNumber: body?.phoneNumber !== undefined ? cleanString(body.phoneNumber, 30) : existing.phoneNumber,
      bio: body?.bio !== undefined ? cleanString(body.bio, 500) : existing.bio,
      availabilityStatus: VALID_STATUSES.has(body?.availabilityStatus as AvailabilityStatus)
        ? (body?.availabilityStatus as AvailabilityStatus)
        : existing.availabilityStatus,
      id: targetId,
      role: existing.role,
      accountStatus: existing.accountStatus,
      donationCount: existing.donationCount,
      certificatesCount: existing.certificatesCount,
      isVerifiedDonor: existing.isVerifiedDonor,
    };

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const upsertRes = await upsertDonorResilient(supabase, safeDonor);
      if (upsertRes.error) return res.status(500).json({ error: 'Failed to save donor profile.' });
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

  app.patch('/api/donors/me', requireAuth, async (req: AuthedRequest, res: Response) => {
    const body = req.body as Partial<Donor> | undefined;
    const targetId = req.authUser!.donorId;
    const existing = req.donorRecord!;

    const safeDonor: Donor = {
      ...existing,
      fullName: body?.fullName !== undefined ? cleanString(body.fullName, 120) || existing.fullName : existing.fullName,
      batch: body?.batch !== undefined ? cleanString(body.batch, 80) || existing.batch : existing.batch,
      districtArea:
        body?.districtArea !== undefined
          ? cleanString(body.districtArea, 120) || existing.districtArea
          : existing.districtArea,
      phoneNumber: body?.phoneNumber !== undefined ? cleanString(body.phoneNumber, 30) : existing.phoneNumber,
      bio: body?.bio !== undefined ? cleanString(body.bio, 500) || undefined : existing.bio,
      avatarUrl:
        body?.avatarUrl !== undefined
          ? sanitizeImageUrl(body.avatarUrl) || existing.avatarUrl
          : existing.avatarUrl,
      coverUrl:
        body?.coverUrl !== undefined
          ? sanitizeImageUrl(body.coverUrl) || existing.coverUrl
          : existing.coverUrl,
      availabilityStatus:
        body?.availabilityStatus && VALID_STATUSES.has(body.availabilityStatus)
          ? body.availabilityStatus
          : existing.availabilityStatus,
      privacyLevel:
        body?.privacyLevel && VALID_PRIVACIES.has(body.privacyLevel)
          ? body.privacyLevel
          : existing.privacyLevel,
      contactPreference:
        body?.contactPreference && VALID_CONTACT_PREFS.has(body.contactPreference)
          ? body.contactPreference
          : existing.contactPreference,
      isVerifiedDonor: existing.isVerifiedDonor,
    };

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const upsertRes = await upsertDonorResilient(supabase, safeDonor);
      if (upsertRes.error) return res.status(500).json({ error: 'Failed to update profile.' });
    } else {
      memoryStore.donors = memoryStore.donors.map((d) => (d.id === targetId ? safeDonor : d));
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'profile_update',
      'Updated personal donor profile & privacy settings'
    );

    return res.json({ donor: safeDonor });
  });

  async function getAllDonorsSnapshot(supabase: SupabaseClient | null): Promise<Donor[]> {
    if (!supabase) return memoryStore.donors;
    const { data, error } = await supabase.from('donors').select('*');
    if (error || !Array.isArray(data)) return memoryStore.donors;
    return data.map((r) => applyDonorOverlay(mapDonorRow(r)));
  }

  async function sendCommunityNotif(
    supabase: SupabaseClient | null,
    targetDonorId: string,
    title: string,
    message: string,
    entityId?: string,
    type: InternalNotification['type'] = 'community'
  ) {
    if (!targetDonorId) return;
    const notif: InternalNotification = {
      id: makeId('notif-com'),
      userId: targetDonorId,
      type,
      title: title.slice(0, 140),
      message: message.slice(0, 320),
      timestamp: 'Just now',
      isRead: false,
      entityId,
    };
    await insertNotificationResilient(supabase, notif);
  }

  app.post('/api/posts', requireAuth, async (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const content = cleanString(body.content, 1500);
    if (!content) return res.status(400).json({ error: 'Post content is required.' });

    const donor = req.donorRecord!;
    const isExecutive = isExecutiveRole(req.authUser!.role);
    const requestedType = VALID_POST_TYPES.has(body.postType) ? (body.postType as CommunityPostType) : 'story';
    if (requestedType === 'video_story') {
      return res.status(403).json({ error: 'Use the Admin Donor Stories manager to publish video stories.' });
    }
    if (requestedType === 'announcement' && !isExecutive) {
      return res.status(403).json({ error: 'Only President, Secretary, or Super Admin can publish official announcements.' });
    }
    const visibility: PostVisibility = VALID_POST_VISIBILITIES.has(body.visibility)
      ? (body.visibility as PostVisibility)
      : 'community';

    const supabase = await getOperationalSupabase();
    const allDonors = await getAllDonorsSnapshot(supabase);
    const mentionedDonors = parseMentionedDonors(content, allDonors, donor.id);

    const post: CommunityPost = {
      id: makeId('post'),
      authorId: donor.id,
      authorName: donor.fullName,
      authorBatch: donor.batch,
      authorBloodGroup: donor.bloodGroup,
      authorAvatar: donor.avatarUrl || DEFAULT_AVATAR_URL,
      authorRole: donor.role,
      authorVerified: donor.isVerifiedDonor,
      authorDonationCount: donor.donationCount,
      postType: requestedType,
      visibility: requestedType === 'announcement' ? 'community' : visibility,
      isPinned: Boolean(isExecutive && body.isPinned),
      content,
      imageUrl: sanitizeImageUrl(body.imageUrl),
      donationNumber:
        (requestedType === 'story' || requestedType === 'achievement') && donor.donationCount > 0
          ? donor.donationCount
          : undefined,
      achievementTitle:
        requestedType === 'achievement' && donor.achievements.length > 0
          ? donor.achievements[donor.achievements.length - 1].name
          : undefined,
      mentions: mentionedDonors.map((d) => d.id),
      likesCount: 0,
      hasLiked: false,
      reactions: emptyReactionCounts(),
      userReaction: null,
      isBookmarked: false,
      bookmarksCount: 0,
      comments: [],
      timestamp: 'Just now',
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('community_posts').insert(toPostRow(post));
      if (error) {
        const legacyRes = await supabase.from('community_posts').insert(toLegacyPostRow(post));
        if (legacyRes.error) return res.status(500).json({ error: 'Failed to publish post.' });
      }
    } else {
      memoryStore.posts = [post, ...memoryStore.posts];
    }

    for (const mentioned of mentionedDonors) {
      await sendCommunityNotif(
        supabase,
        mentioned.id,
        `${donor.fullName} mentioned you`,
        `"${content.slice(0, 120)}${content.length > 120 ? '…' : ''}"`,
        post.id
      );
    }

    return res.status(201).json({ post });
  });

  app.delete('/api/posts/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing post ID.' });

    const supabase = await getOperationalSupabase();
    const canModeratePosts = isExecutiveRole(req.authUser!.role);

    if (supabase) {
      const { data: postRow } = await supabase
        .from('community_posts')
        .select('author_id, post_type')
        .eq('id', id)
        .single();
      if (!postRow) return res.status(404).json({ error: 'Post not found.' });
      if (postRow.post_type === 'video_story' && !canModeratePosts) {
        return res.status(403).json({ error: 'Only Executive Admins or Super Admin can delete Donor Video Stories.' });
      }
      if (postRow.author_id !== req.authUser!.donorId && !canModeratePosts) {
        return res.status(403).json({ error: 'Only the author or President/Secretary/Super Admin can delete this post.' });
      }
      const { error } = await supabase.from('community_posts').delete().eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to delete post.' });
    } else {
      const existing = memoryStore.posts.find((p) => p.id === id);
      if (!existing) return res.status(404).json({ error: 'Post not found.' });
      if (existing.postType === 'video_story' && !canModeratePosts) {
        return res.status(403).json({ error: 'Only Executive Admins or Super Admin can delete Donor Video Stories.' });
      }
      if (existing.authorId !== req.authUser!.donorId && !canModeratePosts) {
        return res.status(403).json({ error: 'Only the author or President/Secretary/Super Admin can delete this post.' });
      }
      memoryStore.posts = memoryStore.posts.filter((p) => p.id !== id);
    }

    if (canModeratePosts) {
      await recordAdminAudit(supabase, req.authUser!, 'delete_community_post', 'community_posts', id, {});
    }

    memoryStore.postLikes.delete(id);
    memoryStore.postReactions.delete(id);
    for (const bSet of memoryStore.postBookmarks.values()) bSet.delete(id);

    return res.json({ ok: true });
  });

  // Public Sondhani Originals video stories list (executives also receive drafts)
  app.get('/api/video-stories', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const authUser = session?.authUser ?? null;
    const isExecutive = Boolean(authUser && isExecutiveRole(authUser.role));
    const viewerDonorId = authUser?.donorId;
    const supabase = await getOperationalSupabase();

    let stories: CommunityPost[] = [];
    if (supabase) {
      let query = supabase
        .from('community_posts')
        .select('*')
        .eq('post_type', 'video_story')
        .order('is_featured_story', { ascending: false })
        .order('created_at', { ascending: false });
      if (!isExecutive) {
        query = query.eq('is_published', true);
      }
      const { data, error } = await query;
      if (error) {
        return res.status(500).json({ error: 'Failed to load video stories.' });
      }
      stories = (data ?? []).map(mapPostRow);
      if (viewerDonorId && stories.length > 0) {
        const ids = stories.map((s) => s.id);
        const { data: rxRows } = await supabase
          .from('post_reactions')
          .select('post_id, donor_id, reaction_type')
          .in('post_id', ids);
        const byPost = new Map<string, { counts: Record<ReactionType, number>; viewer: ReactionType | null }>();
        for (const r of rxRows ?? []) {
          const pid = String(r.post_id);
          const rt = VALID_REACTION_TYPES.has(r.reaction_type) ? (r.reaction_type as ReactionType) : 'like';
          let entry = byPost.get(pid);
          if (!entry) {
            entry = { counts: emptyReactionCounts(), viewer: null };
            byPost.set(pid, entry);
          }
          entry.counts[rt] = (entry.counts[rt] ?? 0) + 1;
          if (String(r.donor_id) === viewerDonorId) entry.viewer = rt;
        }
        stories = stories.map((s) => {
          const entry = byPost.get(s.id);
          if (!entry) return s;
          const total = Object.values(entry.counts).reduce((a, b) => a + b, 0);
          return {
            ...s,
            reactions: entry.counts,
            likesCount: total || s.likesCount,
            userReaction: entry.viewer,
            hasLiked: Boolean(entry.viewer),
          };
        });
      }
    } else {
      stories = memoryStore.posts
        .filter((p) => p.postType === 'video_story' && (isExecutive || p.isPublished !== false))
        .map((p) => {
          const rxMap = memoryStore.postReactions.get(p.id);
          const viewerReaction = viewerDonorId && rxMap ? rxMap.get(viewerDonorId) ?? null : null;
          return {
            ...p,
            userReaction: viewerReaction,
            hasLiked: Boolean(viewerReaction),
          };
        });
    }

    return res.json({ stories });
  });

  // Rate-limited, cooldown-deduped view counter for Donor Video Stories
  app.post('/api/video-stories/:id/view', publicActionLimiter, async (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing story ID.' });

    const clientKey = `${id}:${req.ip || 'unknown'}:${cleanString(String(req.headers['x-session-id'] ?? ''), 64) || 'anon'}`;
    const now = Date.now();
    // Prune expired entries occasionally to keep memory bounded
    if (videoStoryViewCooldowns.size > 5000) {
      for (const [k, ts] of videoStoryViewCooldowns.entries()) {
        if (now - ts > VIDEO_VIEW_COOLDOWN_MS) videoStoryViewCooldowns.delete(k);
      }
    }
    const lastViewedAt = videoStoryViewCooldowns.get(clientKey) ?? 0;
    const isCooldown = now - lastViewedAt < VIDEO_VIEW_COOLDOWN_MS;

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { data: row, error } = await supabase
        .from('community_posts')
        .select('id, post_type, is_published, views_count')
        .eq('id', id)
        .single();
      if (error || !row || row.post_type !== 'video_story' || row.is_published === false) {
        return res.status(404).json({ error: 'Video story not found.' });
      }
      const currentViews = Math.max(0, Number(row.views_count ?? 0));
      if (isCooldown) {
        return res.json({ id, viewsCount: currentViews, incremented: false });
      }
      const nextViews = currentViews + 1;
      const { error: updErr } = await supabase
        .from('community_posts')
        .update({ views_count: nextViews })
        .eq('id', id);
      if (updErr) {
        return res.json({ id, viewsCount: currentViews, incremented: false });
      }
      videoStoryViewCooldowns.set(clientKey, now);
      return res.json({ id, viewsCount: nextViews, incremented: true });
    }

    const idx = memoryStore.posts.findIndex(
      (p) => p.id === id && p.postType === 'video_story' && p.isPublished !== false
    );
    if (idx === -1) {
      return res.status(404).json({ error: 'Video story not found.' });
    }
    const currentViews = Math.max(0, Number(memoryStore.posts[idx].viewsCount ?? 0));
    if (isCooldown) {
      return res.json({ id, viewsCount: currentViews, incremented: false });
    }
    const nextViews = currentViews + 1;
    memoryStore.posts[idx] = { ...memoryStore.posts[idx], viewsCount: nextViews };
    videoStoryViewCooldowns.set(clientKey, now);
    return res.json({ id, viewsCount: nextViews, incremented: true });
  });

  // Admin-only Sondhani Originals YouTube Video Stories (link-only storage, zero video binaries)
  app.post('/api/video-stories', requireAuth, async (req: AuthedRequest, res: Response) => {
    if (!isExecutiveRole(req.authUser!.role)) {
      return res.status(403).json({ error: 'Only Executive Admins or Super Admin can publish Donor Video Stories.' });
    }

    const body = req.body ?? {};
    const parsedVideo = parseYouTubeUrl(String(body.videoUrl ?? ''));
    if (!parsedVideo) {
      return res.status(400).json({ error: 'Please provide a valid YouTube video URL (youtube.com or youtu.be).' });
    }

    const videoTitle = cleanString(body.videoTitle, 140);
    if (!videoTitle) {
      return res.status(400).json({ error: 'Video title is required.' });
    }

    const videoDonorName = cleanString(body.videoDonorName, 100);
    if (!videoDonorName) {
      return res.status(400).json({ error: 'Featured donor name is required.' });
    }

    const rawDuration = cleanString(body.videoDuration, 12);
    if (rawDuration && !isValidVideoDuration(rawDuration)) {
      return res.status(400).json({ error: 'Duration must use MM:SS or H:MM:SS format (e.g., 12:34).' });
    }

    if (body.imageUrl && !sanitizeCmsImageUrl(body.imageUrl)) {
      return res.status(400).json({ error: 'Custom thumbnail must be an HTTPS URL or uploaded image.' });
    }
    if (body.featuredPortraitUrl && !sanitizeCmsImageUrl(body.featuredPortraitUrl)) {
      return res.status(400).json({ error: 'Featured portrait must be an HTTPS URL or uploaded image.' });
    }

    const videoDonorBatch = cleanString(body.videoDonorBatch, 40) || 'SZMC Donor';
    const rawCategory = cleanString(body.videoCategory, 60);
    const videoCategory = VALID_VIDEO_CATEGORIES.has(rawCategory)
      ? rawCategory
      : rawCategory
      ? normalizeVideoCategory(rawCategory)
      : VIDEO_STORY_CATEGORIES[0];
    const videoSeriesLabel = cleanString(body.videoSeriesLabel, 60) || undefined;
    const description =
      cleanString(body.content, 1200) ||
      `Watch ${videoDonorName} (${videoDonorBatch}) share their story on Sondhani Originals.`;
    const customThumbnail = body.imageUrl ? sanitizeCmsImageUrl(body.imageUrl) : undefined;
    const overlayLine1 = cleanString(body.overlayLine1, 48) || undefined;
    const overlayLine2 = cleanString(body.overlayLine2, 48) || undefined;
    const rawAccent = cleanString(body.overlayAccent, 16).toLowerCase();
    const overlayAccent: VideoOverlayAccent = VALID_VIDEO_OVERLAY_ACCENTS.has(rawAccent)
      ? (rawAccent as VideoOverlayAccent)
      : 'red';
    const showOverlayText = body.showOverlayText !== false;
    const featuredDonorId = cleanString(body.featuredDonorId, 80) || undefined;
    const featuredQuote = cleanString(body.featuredQuote, 260) || undefined;
    const featuredPortraitUrl = body.featuredPortraitUrl ? sanitizeCmsImageUrl(body.featuredPortraitUrl) : undefined;
    const featuredDonationLabel = cleanString(body.featuredDonationLabel, 24) || undefined;
    const featuredCtaLabel = cleanString(body.featuredCtaLabel, 40) || undefined;
    const isFeaturedStory = Boolean(body.isFeaturedStory);
    const isPublished = body.isPublished !== false;
    const showInFeed = body.showInFeed !== false;

    const donor = req.donorRecord!;
    const supabase = await getOperationalSupabase();

    const post: CommunityPost = {
      id: makeId('vstory'),
      authorId: donor.id,
      authorName: donor.fullName,
      authorBatch: donor.batch,
      authorBloodGroup: donor.bloodGroup,
      authorAvatar: donor.avatarUrl || DEFAULT_AVATAR_URL,
      authorRole: donor.role,
      authorVerified: donor.isVerifiedDonor,
      authorDonationCount: donor.donationCount,
      postType: 'video_story',
      visibility: 'community',
      isPinned: false,
      content: description,
      imageUrl: customThumbnail,
      mentions: [],
      likesCount: 0,
      hasLiked: false,
      reactions: emptyReactionCounts(),
      userReaction: null,
      isBookmarked: false,
      bookmarksCount: 0,
      comments: [],
      timestamp: 'Just now',
      createdAt: new Date().toISOString(),
      videoUrl: parsedVideo.canonicalUrl,
      videoId: parsedVideo.videoId,
      videoTitle,
      videoCategory,
      videoDonorName,
      videoDonorBatch,
      videoDuration: rawDuration || undefined,
      videoSeriesLabel,
      viewsCount: 0,
      overlayLine1,
      overlayLine2,
      overlayAccent,
      showOverlayText,
      featuredDonorId,
      featuredQuote,
      featuredPortraitUrl,
      featuredDonationLabel,
      featuredCtaLabel,
      isFeaturedStory,
      isPublished,
      showInFeed,
    };

    if (supabase) {
      let previousFeaturedIds: string[] = [];
      if (isFeaturedStory) {
        const { data: prevRows } = await supabase
          .from('community_posts')
          .select('id')
          .eq('post_type', 'video_story')
          .eq('is_featured_story', true);
        previousFeaturedIds = (prevRows ?? []).map((r) => String(r.id));
        if (previousFeaturedIds.length > 0) {
          await supabase
            .from('community_posts')
            .update({ is_featured_story: false })
            .in('id', previousFeaturedIds);
        }
      }
      const { error } = await supabase.from('community_posts').insert(toPostRow(post));
      if (error) {
        if (previousFeaturedIds.length > 0) {
          await supabase
            .from('community_posts')
            .update({ is_featured_story: true })
            .in('id', previousFeaturedIds);
        }
        return res.status(500).json({ error: 'Failed to save video story. Ensure latest schema.sql columns exist.' });
      }
    } else {
      if (isFeaturedStory) {
        memoryStore.posts = memoryStore.posts.map((p) =>
          p.postType === 'video_story' ? { ...p, isFeaturedStory: false } : p
        );
      }
      memoryStore.posts = [post, ...memoryStore.posts];
    }

    await recordAdminAudit(supabase, req.authUser!, 'create_video_story', 'community_posts', post.id, {
      videoId: parsedVideo.videoId,
      isPublished,
      isFeaturedStory,
      showInFeed,
    });

    return res.status(201).json({ story: post });
  });

  app.patch('/api/video-stories/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    if (!isExecutiveRole(req.authUser!.role)) {
      return res.status(403).json({ error: 'Only Executive Admins or Super Admin can modify Donor Video Stories.' });
    }

    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing story ID.' });

    const body = req.body ?? {};
    const supabase = await getOperationalSupabase();

    let existing: CommunityPost | undefined;
    if (supabase) {
      const { data, error } = await supabase.from('community_posts').select('*').eq('id', id).single();
      if (error || !data || data.post_type !== 'video_story') {
        return res.status(404).json({ error: 'Video story not found.' });
      }
      existing = mapPostRow(data);
    } else {
      existing = memoryStore.posts.find((p) => p.id === id && p.postType === 'video_story');
      if (!existing) return res.status(404).json({ error: 'Video story not found.' });
    }

    let videoUrl = existing.videoUrl;
    let videoId = existing.videoId;
    if (body.videoUrl !== undefined) {
      const parsedVideo = parseYouTubeUrl(String(body.videoUrl ?? ''));
      if (!parsedVideo) {
        return res.status(400).json({ error: 'Please provide a valid YouTube video URL (youtube.com or youtu.be).' });
      }
      videoUrl = parsedVideo.canonicalUrl;
      videoId = parsedVideo.videoId;
    }

    if (body.videoDuration !== undefined && body.videoDuration !== null && body.videoDuration !== '') {
      const candidateDuration = cleanString(body.videoDuration, 12);
      if (!isValidVideoDuration(candidateDuration)) {
        return res.status(400).json({ error: 'Duration must use MM:SS or H:MM:SS format (e.g., 12:34).' });
      }
    }

    if (body.imageUrl !== undefined && body.imageUrl !== null && body.imageUrl !== '') {
      if (!sanitizeCmsImageUrl(body.imageUrl)) {
        return res.status(400).json({ error: 'Custom thumbnail must be an HTTPS URL or uploaded image.' });
      }
    }

    if (
      body.featuredPortraitUrl !== undefined &&
      body.featuredPortraitUrl !== null &&
      body.featuredPortraitUrl !== ''
    ) {
      if (!sanitizeCmsImageUrl(body.featuredPortraitUrl)) {
        return res.status(400).json({ error: 'Featured portrait must be an HTTPS URL or uploaded image.' });
      }
    }

    const resolveOptionalString = (
      incoming: unknown,
      current: string | undefined,
      maxLen: number
    ): string | undefined => {
      if (incoming === undefined) return current;
      if (incoming === null || incoming === '') return undefined;
      return cleanString(String(incoming), maxLen) || undefined;
    };

    const nextTitle =
      body.videoTitle !== undefined ? cleanString(body.videoTitle, 140) || existing.videoTitle : existing.videoTitle;
    const nextDonorName =
      body.videoDonorName !== undefined
        ? cleanString(body.videoDonorName, 100) || existing.videoDonorName
        : existing.videoDonorName;
    const nextDonorBatch =
      body.videoDonorBatch !== undefined
        ? cleanString(body.videoDonorBatch, 40) || existing.videoDonorBatch
        : existing.videoDonorBatch;
    const rawCat = body.videoCategory !== undefined ? cleanString(body.videoCategory, 60) : existing.videoCategory;
    const nextCategory =
      rawCat && VALID_VIDEO_CATEGORIES.has(rawCat)
        ? rawCat
        : rawCat
        ? normalizeVideoCategory(rawCat)
        : existing.videoCategory || VIDEO_STORY_CATEGORIES[0];
    const nextContent =
      body.content === null || body.content === ''
        ? ''
        : body.content !== undefined
        ? cleanString(body.content, 1200)
        : existing.content;
    const nextImageUrl =
      body.imageUrl === null || body.imageUrl === ''
        ? undefined
        : body.imageUrl !== undefined
        ? sanitizeCmsImageUrl(body.imageUrl)
        : existing.imageUrl;
    const nextDuration = resolveOptionalString(body.videoDuration, existing.videoDuration, 12);
    const nextSeriesLabel = resolveOptionalString(body.videoSeriesLabel, existing.videoSeriesLabel, 60);
    const nextOverlayLine1 = resolveOptionalString(body.overlayLine1, existing.overlayLine1, 48);
    const nextOverlayLine2 = resolveOptionalString(body.overlayLine2, existing.overlayLine2, 48);
    const nextOverlayAccent: VideoOverlayAccent | undefined =
      body.overlayAccent === null || body.overlayAccent === ''
        ? undefined
        : body.overlayAccent !== undefined
        ? VALID_VIDEO_OVERLAY_ACCENTS.has(String(body.overlayAccent).toLowerCase())
          ? (String(body.overlayAccent).toLowerCase() as VideoOverlayAccent)
          : existing.overlayAccent
        : existing.overlayAccent;
    const nextShowOverlayText =
      body.showOverlayText !== undefined ? Boolean(body.showOverlayText) : existing.showOverlayText !== false;
    const nextFeaturedDonorId = resolveOptionalString(body.featuredDonorId, existing.featuredDonorId, 80);
    const nextFeaturedQuote = resolveOptionalString(body.featuredQuote, existing.featuredQuote, 260);
    const nextFeaturedPortraitUrl =
      body.featuredPortraitUrl === null || body.featuredPortraitUrl === ''
        ? undefined
        : body.featuredPortraitUrl !== undefined
        ? sanitizeCmsImageUrl(body.featuredPortraitUrl)
        : existing.featuredPortraitUrl;
    const nextFeaturedDonationLabel = resolveOptionalString(
      body.featuredDonationLabel,
      existing.featuredDonationLabel,
      24
    );
    const nextFeaturedCtaLabel = resolveOptionalString(body.featuredCtaLabel, existing.featuredCtaLabel, 40);
    const nextFeatured =
      body.isFeaturedStory !== undefined ? Boolean(body.isFeaturedStory) : Boolean(existing.isFeaturedStory);
    const nextPublished =
      body.isPublished !== undefined ? Boolean(body.isPublished) : existing.isPublished !== false;
    const nextShowInFeed =
      body.showInFeed !== undefined ? Boolean(body.showInFeed) : existing.showInFeed !== false;

    const updated: CommunityPost = {
      ...existing,
      videoUrl,
      videoId,
      videoTitle: nextTitle,
      videoDonorName: nextDonorName,
      videoDonorBatch: nextDonorBatch,
      videoCategory: nextCategory,
      videoDuration: nextDuration,
      videoSeriesLabel: nextSeriesLabel,
      content: nextContent,
      imageUrl: nextImageUrl,
      overlayLine1: nextOverlayLine1,
      overlayLine2: nextOverlayLine2,
      overlayAccent: nextOverlayAccent,
      showOverlayText: nextShowOverlayText,
      featuredDonorId: nextFeaturedDonorId,
      featuredQuote: nextFeaturedQuote,
      featuredPortraitUrl: nextFeaturedPortraitUrl,
      featuredDonationLabel: nextFeaturedDonationLabel,
      featuredCtaLabel: nextFeaturedCtaLabel,
      isFeaturedStory: nextFeatured,
      isPublished: nextPublished,
      showInFeed: nextShowInFeed,
    };

    if (supabase) {
      let previousFeaturedIds: string[] = [];
      if (nextFeatured) {
        const { data: prevRows } = await supabase
          .from('community_posts')
          .select('id')
          .eq('post_type', 'video_story')
          .eq('is_featured_story', true)
          .neq('id', id);
        previousFeaturedIds = (prevRows ?? []).map((r) => String(r.id));
        if (previousFeaturedIds.length > 0) {
          await supabase
            .from('community_posts')
            .update({ is_featured_story: false })
            .in('id', previousFeaturedIds);
        }
      }
      const { error } = await supabase
        .from('community_posts')
        .update({
          video_url: updated.videoUrl ?? null,
          video_id: updated.videoId ?? null,
          video_title: updated.videoTitle ?? null,
          video_category: updated.videoCategory ?? null,
          video_donor_name: updated.videoDonorName ?? null,
          video_donor_batch: updated.videoDonorBatch ?? null,
          video_duration: updated.videoDuration ?? null,
          video_series_label: updated.videoSeriesLabel ?? null,
          content: updated.content,
          image_url: updated.imageUrl ?? null,
          overlay_line_1: updated.overlayLine1 ?? null,
          overlay_line_2: updated.overlayLine2 ?? null,
          overlay_accent: updated.overlayAccent ?? null,
          show_overlay_text: updated.showOverlayText !== false,
          featured_donor_id: updated.featuredDonorId ?? null,
          featured_quote: updated.featuredQuote ?? null,
          featured_portrait_url: updated.featuredPortraitUrl ?? null,
          featured_donation_label: updated.featuredDonationLabel ?? null,
          featured_cta_label: updated.featuredCtaLabel ?? null,
          is_featured_story: Boolean(updated.isFeaturedStory),
          is_published: updated.isPublished !== false,
          show_in_feed: updated.showInFeed !== false,
        })
        .eq('id', id);
      if (error) {
        if (previousFeaturedIds.length > 0) {
          await supabase
            .from('community_posts')
            .update({ is_featured_story: true })
            .in('id', previousFeaturedIds);
        }
        return res.status(500).json({ error: 'Failed to update video story.' });
      }
    } else {
      memoryStore.posts = memoryStore.posts.map((p) => {
        if (p.id === id) return updated;
        if (nextFeatured && p.postType === 'video_story') return { ...p, isFeaturedStory: false };
        return p;
      });
    }

    await recordAdminAudit(supabase, req.authUser!, 'update_video_story', 'community_posts', id, {
      isPublished: nextPublished,
      isFeaturedStory: nextFeatured,
      showInFeed: nextShowInFeed,
    });

    return res.json({ story: updated });
  });

  app.delete('/api/video-stories/:id', requireAuth, async (req: AuthedRequest, res: Response) => {
    if (!isExecutiveRole(req.authUser!.role)) {
      return res.status(403).json({ error: 'Only Executive Admins or Super Admin can delete Donor Video Stories.' });
    }

    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing story ID.' });

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { data: row } = await supabase
        .from('community_posts')
        .select('id, post_type')
        .eq('id', id)
        .single();
      if (!row || row.post_type !== 'video_story') {
        return res.status(404).json({ error: 'Video story not found.' });
      }
      const { error } = await supabase.from('community_posts').delete().eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to delete video story.' });
    } else {
      const existing = memoryStore.posts.find((p) => p.id === id && p.postType === 'video_story');
      if (!existing) return res.status(404).json({ error: 'Video story not found.' });
      memoryStore.posts = memoryStore.posts.filter((p) => p.id !== id);
    }

    await recordAdminAudit(supabase, req.authUser!, 'delete_video_story', 'community_posts', id, {});
    memoryStore.postLikes.delete(id);
    memoryStore.postReactions.delete(id);
    for (const bSet of memoryStore.postBookmarks.values()) bSet.delete(id);

    return res.json({ ok: true });
  });

  async function handlePostReaction(req: AuthedRequest, res: Response, forcedReaction?: ReactionType) {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing post ID.' });
    const donor = req.donorRecord!;
    const donorId = donor.id;
    const requestedType: ReactionType = forcedReaction
      ? forcedReaction
      : VALID_REACTION_TYPES.has(req.body?.reactionType)
      ? (req.body.reactionType as ReactionType)
      : 'like';

    const supabase = await getOperationalSupabase();
    let userReaction: ReactionType | null = null;
    let reactions: Record<ReactionType, number> = emptyReactionCounts();
    let likesCount = 0;
    let postAuthorId = '';
    let isNewReaction = false;

    const applyReactionDelta = (
      currentReactions: Record<ReactionType, number>,
      prevReaction: ReactionType | null,
      nextRequested: ReactionType
    ) => {
      const next = { ...currentReactions };
      let resolved: ReactionType | null = null;
      if (prevReaction === nextRequested) {
        next[prevReaction] = Math.max(0, (next[prevReaction] ?? 0) - 1);
        resolved = null;
      } else {
        if (prevReaction) {
          next[prevReaction] = Math.max(0, (next[prevReaction] ?? 0) - 1);
        }
        next[nextRequested] = (next[nextRequested] ?? 0) + 1;
        resolved = nextRequested;
      }
      const total = next.like + next.salute + next.inspire + next.support;
      return { next, resolved, total };
    };

    if (supabase) {
      const { data: postRow, error: postErr } = await supabase
        .from('community_posts')
        .select('author_id, likes_count, reactions')
        .eq('id', id)
        .single();
      if (postErr || !postRow) {
        const fallbackRow = await supabase
          .from('community_posts')
          .select('author_id, likes_count')
          .eq('id', id)
          .single();
        if (fallbackRow.error || !fallbackRow.data) {
          return res.status(404).json({ error: 'Post not found.' });
        }
        postAuthorId = String(fallbackRow.data.author_id);
        reactions = normalizeReactionCounts(null, Number(fallbackRow.data.likes_count ?? 0));
      } else {
        postAuthorId = String(postRow.author_id);
        reactions = normalizeReactionCounts(postRow.reactions, Number(postRow.likes_count ?? 0));
      }

      let prevReaction: ReactionType | null = null;
      const { data: existingReact, error: reactErr } = await supabase
        .from('post_reactions')
        .select('reaction_type')
        .eq('post_id', id)
        .eq('donor_id', donorId)
        .maybeSingle();

      if (!reactErr) {
        prevReaction =
          existingReact && VALID_REACTION_TYPES.has(existingReact.reaction_type)
            ? (existingReact.reaction_type as ReactionType)
            : null;
        const applied = applyReactionDelta(reactions, prevReaction, requestedType);
        reactions = applied.next;
        userReaction = applied.resolved;
        likesCount = applied.total;
        isNewReaction = Boolean(userReaction && !prevReaction);

        if (userReaction === null) {
          await supabase.from('post_reactions').delete().eq('post_id', id).eq('donor_id', donorId);
          await supabase.from('post_likes').delete().eq('post_id', id).eq('donor_id', donorId).then(() => {});
        } else {
          await supabase
            .from('post_reactions')
            .upsert({ post_id: id, donor_id: donorId, reaction_type: userReaction }, { onConflict: 'post_id,donor_id' });
          await supabase
            .from('post_likes')
            .upsert({ post_id: id, donor_id: donorId }, { onConflict: 'post_id,donor_id' })
            .then(() => {});
        }
      } else {
        const postMap = memoryStore.postReactions.get(id) ?? new Map<string, ReactionType>();
        prevReaction = postMap.get(donorId) ?? (memoryStore.postLikes.get(id)?.has(donorId) ? 'like' : null);
        const applied = applyReactionDelta(reactions, prevReaction, requestedType);
        reactions = applied.next;
        userReaction = applied.resolved;
        likesCount = applied.total;
        isNewReaction = Boolean(userReaction && !prevReaction);

        if (userReaction === null) {
          postMap.delete(donorId);
          memoryStore.postLikes.get(id)?.delete(donorId);
        } else {
          postMap.set(donorId, userReaction);
          const lSet = memoryStore.postLikes.get(id) ?? new Set<string>();
          lSet.add(donorId);
          memoryStore.postLikes.set(id, lSet);
        }
        memoryStore.postReactions.set(id, postMap);
      }

      const updRes = await supabase
        .from('community_posts')
        .update({ likes_count: likesCount, reactions })
        .eq('id', id);
      if (updRes.error) {
        await supabase.from('community_posts').update({ likes_count: likesCount }).eq('id', id);
      }
    } else {
      const idx = memoryStore.posts.findIndex((p) => p.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Post not found.' });
      const post = memoryStore.posts[idx];
      postAuthorId = post.authorId;
      const postMap = memoryStore.postReactions.get(id) ?? new Map<string, ReactionType>();
      const prevReaction = postMap.get(donorId) ?? (memoryStore.postLikes.get(id)?.has(donorId) ? 'like' : null);
      const currentCounts = normalizeReactionCounts(post.reactions, post.likesCount);
      const applied = applyReactionDelta(currentCounts, prevReaction, requestedType);
      reactions = applied.next;
      userReaction = applied.resolved;
      likesCount = applied.total;
      isNewReaction = Boolean(userReaction && !prevReaction);

      if (userReaction === null) {
        postMap.delete(donorId);
        memoryStore.postLikes.get(id)?.delete(donorId);
      } else {
        postMap.set(donorId, userReaction);
        const lSet = memoryStore.postLikes.get(id) ?? new Set<string>();
        lSet.add(donorId);
        memoryStore.postLikes.set(id, lSet);
      }
      memoryStore.postReactions.set(id, postMap);
      memoryStore.posts[idx] = {
        ...post,
        hasLiked: Boolean(userReaction),
        userReaction,
        reactions,
        likesCount,
      };
    }

    if (isNewReaction && postAuthorId && postAuthorId !== donorId) {
      const reactionLabels: Record<ReactionType, string> = {
        like: 'appreciated',
        salute: 'saluted',
        inspire: 'was inspired by',
        support: 'supported',
      };
      await sendCommunityNotif(
        supabase,
        postAuthorId,
        `${donor.fullName} reacted to your post`,
        `${donor.fullName} (${donor.bloodGroup}) ${reactionLabels[userReaction!]} your community post.`,
        id
      );
    }

    return res.json({
      ok: true,
      hasLiked: Boolean(userReaction),
      userReaction,
      reactions,
      likesCount,
    });
  }

  app.post('/api/posts/:id/like', requireAuth, async (req: AuthedRequest, res: Response) => {
    return handlePostReaction(req, res, 'like');
  });

  app.post('/api/posts/:id/react', requireAuth, async (req: AuthedRequest, res: Response) => {
    return handlePostReaction(req, res);
  });

  app.post('/api/posts/:id/bookmark', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing post ID.' });
    const donorId = req.authUser!.donorId;
    const supabase = await getOperationalSupabase();

    let isBookmarked = false;
    if (supabase) {
      const { data: postRow } = await supabase.from('community_posts').select('id').eq('id', id).maybeSingle();
      if (!postRow) return res.status(404).json({ error: 'Post not found.' });

      const { data: existing, error: selErr } = await supabase
        .from('post_bookmarks')
        .select('post_id')
        .eq('post_id', id)
        .eq('donor_id', donorId)
        .maybeSingle();

      if (!selErr) {
        if (existing) {
          await supabase.from('post_bookmarks').delete().eq('post_id', id).eq('donor_id', donorId);
          isBookmarked = false;
        } else {
          await supabase.from('post_bookmarks').insert({ post_id: id, donor_id: donorId });
          isBookmarked = true;
        }
      } else {
        const set = memoryStore.postBookmarks.get(donorId) ?? new Set<string>();
        if (set.has(id)) {
          set.delete(id);
          isBookmarked = false;
        } else {
          set.add(id);
          isBookmarked = true;
        }
        memoryStore.postBookmarks.set(donorId, set);
      }
    } else {
      if (!memoryStore.posts.some((p) => p.id === id)) {
        return res.status(404).json({ error: 'Post not found.' });
      }
      const set = memoryStore.postBookmarks.get(donorId) ?? new Set<string>();
      if (set.has(id)) {
        set.delete(id);
        isBookmarked = false;
      } else {
        set.add(id);
        isBookmarked = true;
      }
      memoryStore.postBookmarks.set(donorId, set);
    }

    return res.json({ ok: true, isBookmarked });
  });

  app.post('/api/posts/:id/pin', requireAuth, async (req: AuthedRequest, res: Response) => {
    const canPin = isExecutiveRole(req.authUser!.role);
    if (!canPin) {
      return res.status(403).json({ error: 'Only President, Secretary, or Super Admin can pin posts.' });
    }
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing post ID.' });
    const supabase = await getOperationalSupabase();
    let isPinned = false;

    if (supabase) {
      const { data: postRow, error } = await supabase
        .from('community_posts')
        .select('is_pinned')
        .eq('id', id)
        .single();
      if (error || !postRow) return res.status(404).json({ error: 'Post not found.' });
      isPinned = !Boolean(postRow.is_pinned);
      const { error: updErr } = await supabase
        .from('community_posts')
        .update({ is_pinned: isPinned })
        .eq('id', id);
      if (updErr) return res.status(500).json({ error: 'Failed to update pin status.' });
    } else {
      const idx = memoryStore.posts.findIndex((p) => p.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Post not found.' });
      isPinned = !Boolean(memoryStore.posts[idx].isPinned);
      memoryStore.posts[idx] = { ...memoryStore.posts[idx], isPinned };
    }

    return res.json({ ok: true, isPinned });
  });

  app.post('/api/posts/:id/comments', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const text = cleanString(req.body?.text, 600);
    const parentId = cleanString(req.body?.parentId, 80) || undefined;
    if (!id || !text) return res.status(400).json({ error: 'Post ID and comment text are required.' });

    const donor = req.donorRecord!;
    const supabase = await getOperationalSupabase();
    const allDonors = await getAllDonorsSnapshot(supabase);
    const mentionedDonors = parseMentionedDonors(text, allDonors, donor.id);

    const comment: CommunityComment = {
      id: makeId('c'),
      authorId: donor.id,
      authorName: donor.fullName,
      authorAvatar: donor.avatarUrl || DEFAULT_AVATAR_URL,
      authorBatch: donor.batch,
      authorBloodGroup: donor.bloodGroup,
      authorVerified: donor.isVerifiedDonor,
      content: text,
      parentId,
      mentions: mentionedDonors.map((d) => d.id),
      timestamp: 'Just now',
    };

    let updatedComments: CommunityComment[] = [comment];
    let postAuthorId = '';
    let parentCommentAuthorId: string | undefined;

    if (supabase) {
      const { data: postRow, error: postErr } = await supabase
        .from('community_posts')
        .select('author_id, comments')
        .eq('id', id)
        .single();
      if (postErr || !postRow) return res.status(404).json({ error: 'Post not found.' });
      postAuthorId = String(postRow.author_id);

      const existingComments: CommunityComment[] = Array.isArray(postRow.comments) ? postRow.comments : [];
      if (parentId) {
        const parent = existingComments.find((c) => c.id === parentId);
        if (!parent) return res.status(400).json({ error: 'Parent comment not found.' });
        parentCommentAuthorId = parent.authorId;
        comment.parentId = parent.parentId ? parent.parentId : parent.id;
      }

      await supabase
        .from('post_comments')
        .insert({
          id: comment.id,
          post_id: id,
          author_id: donor.id,
          author_name: donor.fullName,
          author_avatar: comment.authorAvatar,
          content: text,
        })
        .then(() => {});

      updatedComments = [...existingComments, comment];
      const { error: updErr } = await supabase
        .from('community_posts')
        .update({ comments: updatedComments })
        .eq('id', id);
      if (updErr) return res.status(500).json({ error: 'Failed to add comment.' });
    } else {
      const idx = memoryStore.posts.findIndex((p) => p.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Post not found.' });
      const existingPost = memoryStore.posts[idx];
      postAuthorId = existingPost.authorId;
      if (parentId) {
        const parent = existingPost.comments.find((c) => c.id === parentId);
        if (!parent) return res.status(400).json({ error: 'Parent comment not found.' });
        parentCommentAuthorId = parent.authorId;
        comment.parentId = parent.parentId ? parent.parentId : parent.id;
      }
      updatedComments = [...existingPost.comments, comment];
      memoryStore.posts[idx] = { ...existingPost, comments: updatedComments };
    }

    const notifiedIds = new Set<string>([donor.id]);
    if (parentCommentAuthorId && !notifiedIds.has(parentCommentAuthorId)) {
      notifiedIds.add(parentCommentAuthorId);
      await sendCommunityNotif(
        supabase,
        parentCommentAuthorId,
        `${donor.fullName} replied to your comment`,
        `"${text.slice(0, 120)}${text.length > 120 ? '…' : ''}"`,
        id
      );
    }
    if (postAuthorId && !notifiedIds.has(postAuthorId)) {
      notifiedIds.add(postAuthorId);
      await sendCommunityNotif(
        supabase,
        postAuthorId,
        `${donor.fullName} commented on your post`,
        `"${text.slice(0, 120)}${text.length > 120 ? '…' : ''}"`,
        id
      );
    }
    for (const mentioned of mentionedDonors) {
      if (notifiedIds.has(mentioned.id)) continue;
      notifiedIds.add(mentioned.id);
      await sendCommunityNotif(
        supabase,
        mentioned.id,
        `${donor.fullName} mentioned you in a comment`,
        `"${text.slice(0, 120)}${text.length > 120 ? '…' : ''}"`,
        id
      );
    }

    return res.status(201).json({ ok: true, comment, comments: updatedComments });
  });

  app.delete('/api/posts/:postId/comments/:commentId', requireAuth, async (req: AuthedRequest, res: Response) => {
    const postId = cleanString(req.params.postId, 80);
    const commentId = cleanString(req.params.commentId, 80);
    if (!postId || !commentId) return res.status(400).json({ error: 'Post ID and comment ID are required.' });

    const viewerId = req.authUser!.donorId;
    const isStaff = isExecutiveRole(req.authUser!.role);
    const supabase = await getOperationalSupabase();
    let updatedComments: CommunityComment[] = [];

    if (supabase) {
      const { data: postRow, error } = await supabase
        .from('community_posts')
        .select('author_id, comments')
        .eq('id', postId)
        .single();
      if (error || !postRow) return res.status(404).json({ error: 'Post not found.' });
      const comments: CommunityComment[] = Array.isArray(postRow.comments) ? postRow.comments : [];
      const target = comments.find((c) => c.id === commentId);
      if (!target) return res.status(404).json({ error: 'Comment not found.' });
      if (target.authorId !== viewerId && postRow.author_id !== viewerId && !isStaff) {
        return res.status(403).json({ error: 'You cannot delete this comment.' });
      }
      updatedComments = comments.filter((c) => c.id !== commentId && c.parentId !== commentId);
      const { error: updErr } = await supabase
        .from('community_posts')
        .update({ comments: updatedComments })
        .eq('id', postId);
      if (updErr) return res.status(500).json({ error: 'Failed to delete comment.' });
      await supabase.from('post_comments').delete().eq('id', commentId).then(() => {});
    } else {
      const idx = memoryStore.posts.findIndex((p) => p.id === postId);
      if (idx === -1) return res.status(404).json({ error: 'Post not found.' });
      const post = memoryStore.posts[idx];
      const target = post.comments.find((c) => c.id === commentId);
      if (!target) return res.status(404).json({ error: 'Comment not found.' });
      if (target.authorId !== viewerId && post.authorId !== viewerId && !isStaff) {
        return res.status(403).json({ error: 'You cannot delete this comment.' });
      }
      updatedComments = post.comments.filter((c) => c.id !== commentId && c.parentId !== commentId);
      memoryStore.posts[idx] = { ...post, comments: updatedComments };
    }

    return res.json({ ok: true, comments: updatedComments });
  });

  app.post('/api/community/follow/:donorId', requireAuth, async (req: AuthedRequest, res: Response) => {
    const targetDonorId = cleanString(req.params.donorId, 80);
    const viewer = req.donorRecord!;
    if (!targetDonorId) return res.status(400).json({ error: 'Target donor ID is required.' });
    if (targetDonorId === viewer.id) {
      return res.status(400).json({ error: 'You cannot follow yourself.' });
    }

    const supabase = await getOperationalSupabase();
    const allDonors = await getAllDonorsSnapshot(supabase);
    const targetDonor = allDonors.find((d) => d.id === targetDonorId);
    if (!targetDonor || targetDonor.accountStatus === 'suspended' || targetDonor.privacyLevel === 'private') {
      return res.status(404).json({ error: 'Member not found.' });
    }

    let isFollowing = false;
    if (supabase) {
      const { data: blockRow } = await supabase
        .from('donor_blocks')
        .select('blocker_id')
        .or(`and(blocker_id.eq.${viewer.id},blocked_id.eq.${targetDonorId}),and(blocker_id.eq.${targetDonorId},blocked_id.eq.${viewer.id})`)
        .limit(1);
      if (Array.isArray(blockRow) && blockRow.length > 0) {
        return res.status(403).json({ error: 'Unable to follow this member due to block settings.' });
      }

      const { data: existing, error: selErr } = await supabase
        .from('donor_follows')
        .select('follower_id')
        .eq('follower_id', viewer.id)
        .eq('following_id', targetDonorId)
        .maybeSingle();

      if (!selErr) {
        if (existing) {
          await supabase
            .from('donor_follows')
            .delete()
            .eq('follower_id', viewer.id)
            .eq('following_id', targetDonorId);
          isFollowing = false;
        } else {
          await supabase.from('donor_follows').insert({ follower_id: viewer.id, following_id: targetDonorId });
          isFollowing = true;
        }
      } else {
        const set = memoryStore.donorFollows.get(viewer.id) ?? new Set<string>();
        if (set.has(targetDonorId)) {
          set.delete(targetDonorId);
          isFollowing = false;
        } else {
          set.add(targetDonorId);
          isFollowing = true;
        }
        memoryStore.donorFollows.set(viewer.id, set);
      }
    } else {
      if (isBlockedBetween(viewer.id, targetDonorId, memoryStore.donorBlocks)) {
        return res.status(403).json({ error: 'Unable to follow this member due to block settings.' });
      }
      const set = memoryStore.donorFollows.get(viewer.id) ?? new Set<string>();
      if (set.has(targetDonorId)) {
        set.delete(targetDonorId);
        isFollowing = false;
      } else {
        set.add(targetDonorId);
        isFollowing = true;
      }
      memoryStore.donorFollows.set(viewer.id, set);
    }

    if (isFollowing) {
      await sendCommunityNotif(
        supabase,
        targetDonorId,
        `${viewer.fullName} started following you`,
        `${viewer.fullName} (${viewer.batch} · ${viewer.bloodGroup}) connected with you in Sondhani Community.`,
        viewer.id
      );
    }

    return res.json({ ok: true, isFollowing, targetDonorId });
  });

  app.post('/api/community/block/:donorId', requireAuth, async (req: AuthedRequest, res: Response) => {
    const targetDonorId = cleanString(req.params.donorId, 80);
    const viewer = req.donorRecord!;
    if (!targetDonorId) return res.status(400).json({ error: 'Target donor ID is required.' });
    if (targetDonorId === viewer.id) {
      return res.status(400).json({ error: 'You cannot block yourself.' });
    }

    const supabase = await getOperationalSupabase();
    let isBlocked = false;

    if (supabase) {
      const { data: existing, error: selErr } = await supabase
        .from('donor_blocks')
        .select('blocker_id')
        .eq('blocker_id', viewer.id)
        .eq('blocked_id', targetDonorId)
        .maybeSingle();

      if (!selErr) {
        if (existing) {
          await supabase
            .from('donor_blocks')
            .delete()
            .eq('blocker_id', viewer.id)
            .eq('blocked_id', targetDonorId);
          isBlocked = false;
        } else {
          await supabase.from('donor_blocks').insert({ blocker_id: viewer.id, blocked_id: targetDonorId });
          await supabase
            .from('donor_follows')
            .delete()
            .or(`and(follower_id.eq.${viewer.id},following_id.eq.${targetDonorId}),and(follower_id.eq.${targetDonorId},following_id.eq.${viewer.id})`)
            .then(() => {});
          isBlocked = true;
        }
      } else {
        const set = memoryStore.donorBlocks.get(viewer.id) ?? new Set<string>();
        if (set.has(targetDonorId)) {
          set.delete(targetDonorId);
          isBlocked = false;
        } else {
          set.add(targetDonorId);
          memoryStore.donorFollows.get(viewer.id)?.delete(targetDonorId);
          memoryStore.donorFollows.get(targetDonorId)?.delete(viewer.id);
          isBlocked = true;
        }
        memoryStore.donorBlocks.set(viewer.id, set);
      }
    } else {
      const set = memoryStore.donorBlocks.get(viewer.id) ?? new Set<string>();
      if (set.has(targetDonorId)) {
        set.delete(targetDonorId);
        isBlocked = false;
      } else {
        set.add(targetDonorId);
        memoryStore.donorFollows.get(viewer.id)?.delete(targetDonorId);
        memoryStore.donorFollows.get(targetDonorId)?.delete(viewer.id);
        isBlocked = true;
      }
      memoryStore.donorBlocks.set(viewer.id, set);
    }

    return res.json({ ok: true, isBlocked, targetDonorId });
  });

  app.post('/api/community/report', requireAuth, publicActionLimiter, async (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const postId = cleanString(body.postId, 80);
    const commentId = cleanString(body.commentId, 80) || undefined;
    const reason = VALID_REPORT_REASONS.has(body.reason) ? (body.reason as ReportReason) : null;
    const details = cleanString(body.details, 500) || undefined;
    if (!postId || !reason) {
      return res.status(400).json({ error: 'Valid post ID and report reason are required.' });
    }

    const reporter = req.donorRecord!;
    const supabase = await getOperationalSupabase();
    let targetDonorId = '';
    let targetName = 'Member';
    let postExcerpt = '';

    if (supabase) {
      const { data: postRow } = await supabase
        .from('community_posts')
        .select('author_id, author_name, content')
        .eq('id', postId)
        .single();
      if (!postRow) return res.status(404).json({ error: 'Post not found.' });
      targetDonorId = String(postRow.author_id);
      targetName = String(postRow.author_name);
      postExcerpt = String(postRow.content ?? '').slice(0, 140);
    } else {
      const post = memoryStore.posts.find((p) => p.id === postId);
      if (!post) return res.status(404).json({ error: 'Post not found.' });
      targetDonorId = post.authorId;
      targetName = post.authorName;
      postExcerpt = post.content.slice(0, 140);
    }

    const report: CommunityReport = {
      id: makeId('rep'),
      postId,
      commentId,
      reporterDonorId: reporter.id,
      reporterName: reporter.fullName,
      targetDonorId,
      targetName,
      reason,
      details,
      status: 'open',
      postExcerpt,
      createdAt: new Date().toISOString(),
    };

    if (supabase) {
      const { error } = await supabase.from('community_reports').insert({
        id: report.id,
        post_id: report.postId,
        comment_id: report.commentId ?? null,
        reporter_donor_id: report.reporterDonorId,
        reporter_name: report.reporterName,
        target_donor_id: report.targetDonorId,
        target_name: report.targetName,
        reason: report.reason,
        details: report.details ?? null,
        status: report.status,
        post_excerpt: report.postExcerpt ?? null,
      });
      if (error) {
        memoryStore.communityReports = [report, ...memoryStore.communityReports].slice(0, 200);
      }
    } else {
      memoryStore.communityReports = [report, ...memoryStore.communityReports].slice(0, 200);
    }

    await sendCommunityNotif(
      supabase,
      'admins',
      'Community Safety Report Submitted',
      `${reporter.fullName} flagged a post by ${targetName} (${reason.replace(/_/g, ' ')}).`,
      postId,
      'system'
    );

    return res.status(201).json({ ok: true, reportId: report.id });
  });

  app.post('/api/community/reports/:id/resolve', requireAuth, async (req: AuthedRequest, res: Response) => {
    const canModerate = isExecutiveRole(req.authUser!.role);
    if (!canModerate) {
      return res.status(403).json({ error: 'Only President, Secretary, or Super Admin can moderate community reports.' });
    }
    const id = cleanString(req.params.id, 80);
    const action = cleanString(req.body?.action, 30);
    if (!id || !VALID_REPORT_ACTIONS.has(action)) {
      return res.status(400).json({ error: 'Valid report ID and moderation action are required.' });
    }

    const nextStatus: 'resolved' | 'dismissed' = action === 'dismiss' ? 'dismissed' : 'resolved';
    const resolvedAt = new Date().toISOString();
    const resolvedBy = req.authUser!.fullName;
    const supabase = await getOperationalSupabase();
    let targetPostId: string | undefined;

    if (supabase) {
      const { data: repRow, error } = await supabase
        .from('community_reports')
        .select('post_id')
        .eq('id', id)
        .single();
      if (!error && repRow) {
        targetPostId = String(repRow.post_id);
        await supabase
          .from('community_reports')
          .update({ status: nextStatus, resolved_by: resolvedBy, resolved_at: resolvedAt })
          .eq('id', id);
      } else {
        const memRep = memoryStore.communityReports.find((r) => r.id === id);
        if (!memRep) return res.status(404).json({ error: 'Report not found.' });
        targetPostId = memRep.postId;
        memoryStore.communityReports = memoryStore.communityReports.map((r) =>
          r.id === id ? { ...r, status: nextStatus, resolvedBy, resolvedAt } : r
        );
      }
      if (action === 'remove_post' && targetPostId) {
        await supabase.from('community_posts').delete().eq('id', targetPostId);
      }
    } else {
      const memRep = memoryStore.communityReports.find((r) => r.id === id);
      if (!memRep) return res.status(404).json({ error: 'Report not found.' });
      targetPostId = memRep.postId;
      memoryStore.communityReports = memoryStore.communityReports.map((r) =>
        r.id === id ? { ...r, status: nextStatus, resolvedBy, resolvedAt } : r
      );
      if (action === 'remove_post' && targetPostId) {
        memoryStore.posts = memoryStore.posts.filter((p) => p.id !== targetPostId);
      }
    }

    await recordAdminAudit(
      supabase,
      req.authUser!,
      `community_report_${action}`,
      'community_reports',
      id,
      { postId: targetPostId, action }
    );

    return res.json({ ok: true, status: nextStatus, removedPostId: action === 'remove_post' ? targetPostId : undefined });
  });

  app.post('/api/camps/:id/toggle-register', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing camp ID.' });
    const donorId = req.authUser!.donorId;

    const supabase = await getOperationalSupabase();
    let isRegistered = false;
    let registeredDonorsCount = 0;

    if (supabase) {
      const { data: campRow, error: campErr } = await supabase
        .from('donation_camps')
        .select('registered_donors_count, name, status')
        .eq('id', id)
        .single();
      if (campErr || !campRow) return res.status(404).json({ error: 'Camp not found.' });
      if (campRow.status === 'completed') {
        return res.status(400).json({ error: 'Registration is closed for completed donation camps.' });
      }

      const { data: existingReg, error: regErr } = await supabase
        .from('camp_registrations')
        .select('camp_id')
        .eq('camp_id', id)
        .eq('donor_id', donorId)
        .maybeSingle();

      if (!regErr) {
        if (existingReg) {
          const { error: delRegErr } = await supabase
            .from('camp_registrations')
            .delete()
            .eq('camp_id', id)
            .eq('donor_id', donorId);
          if (delRegErr) return res.status(500).json({ error: 'Failed to withdraw camp registration.' });
          isRegistered = false;
          registeredDonorsCount = Math.max(0, Number(campRow.registered_donors_count ?? 0) - 1);
        } else {
          const { error: insRegErr } = await supabase
            .from('camp_registrations')
            .insert({ camp_id: id, donor_id: donorId });
          if (insRegErr && insRegErr.code !== '23505') {
            return res.status(500).json({ error: 'Failed to register for camp.' });
          }
          isRegistered = true;
          registeredDonorsCount = Number(campRow.registered_donors_count ?? 0) + 1;
        }
      } else if (isMissingRelationError(regErr)) {
        const set = memoryStore.campRegistrations.get(id) ?? new Set<string>();
        if (set.has(donorId)) {
          set.delete(donorId);
          isRegistered = false;
          registeredDonorsCount = Math.max(0, Number(campRow.registered_donors_count ?? 0) - 1);
        } else {
          set.add(donorId);
          isRegistered = true;
          registeredDonorsCount = Number(campRow.registered_donors_count ?? 0) + 1;
        }
        memoryStore.campRegistrations.set(id, set);
      } else {
        return res.status(500).json({ error: 'Failed to update camp registration.' });
      }

      const { error: updErr } = await supabase
        .from('donation_camps')
        .update({ registered_donors_count: registeredDonorsCount })
        .eq('id', id);
      if (updErr) return res.status(500).json({ error: 'Failed to update camp registration.' });
    } else {
      const idx = memoryStore.camps.findIndex((c) => c.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Camp not found.' });
      if (memoryStore.camps[idx].status === 'completed') {
        return res.status(400).json({ error: 'Registration is closed for completed donation camps.' });
      }
      const set = memoryStore.campRegistrations.get(id) ?? new Set<string>();
      if (set.has(donorId)) {
        set.delete(donorId);
        isRegistered = false;
        registeredDonorsCount = Math.max(0, memoryStore.camps[idx].registeredDonorsCount - 1);
      } else {
        set.add(donorId);
        isRegistered = true;
        registeredDonorsCount = memoryStore.camps[idx].registeredDonorsCount + 1;
      }
      memoryStore.campRegistrations.set(id, set);
      memoryStore.camps[idx] = { ...memoryStore.camps[idx], isRegistered, registeredDonorsCount };
    }

    await recordUserActivity(
      supabase,
      req,
      { id: req.authUser!.id, email: req.authUser!.email, role: req.authUser!.role },
      'camp_register',
      `${isRegistered ? 'Registered for' : 'Withdrew from'} donation camp ${id}`
    );

    return res.json({ ok: true, isRegistered, registeredDonorsCount });
  });

  app.patch('/api/notifications/read-all', requireAuth, async (req: AuthedRequest, res: Response) => {
    const donorId = req.authUser!.donorId;
    const authId = req.authUser!.id;
    const supabase = await getOperationalSupabase();

    if (supabase) {
      const { error: markErr } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .in('user_id', [donorId, authId]);
      if (markErr) return res.status(500).json({ error: 'Failed to mark notifications as read.' });

      const { data: globalNotifs } = await supabase.from('notifications').select('id').eq('user_id', 'all');
      if (Array.isArray(globalNotifs) && globalNotifs.length > 0) {
        const readRows = globalNotifs.map((g) => ({ notification_id: String(g.id), donor_id: donorId }));
        const { error: readErr } = await supabase.from('notification_reads').upsert(readRows);
        if (readErr && isMissingRelationError(readErr)) {
          const set = memoryStore.notificationReads.get(donorId) ?? new Set<string>();
          globalNotifs.forEach((g) => set.add(String(g.id)));
          memoryStore.notificationReads.set(donorId, set);
        }
      }
    } else {
      const set = memoryStore.notificationReads.get(donorId) ?? new Set<string>();
      memoryStore.notifications = memoryStore.notifications.map((n) => {
        if (n.userId === 'all') {
          set.add(n.id);
          return n;
        }
        if (n.userId === donorId || n.userId === authId) {
          return { ...n, isRead: true };
        }
        return n;
      });
      memoryStore.notificationReads.set(donorId, set);
    }

    return res.json({ ok: true });
  });

  app.patch('/api/notifications/:id/read', requireAuth, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing notification ID.' });
    const donorId = req.authUser!.donorId;
    const authId = req.authUser!.id;
    const isAdminOrSuper = isStaffRole(req.authUser!.role);

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { data: target, error: fetchErr } = await supabase
        .from('notifications')
        .select('user_id')
        .eq('id', id)
        .maybeSingle();
      if (fetchErr) return res.status(500).json({ error: 'Failed to inspect notification.' });
      if (!target) return res.status(404).json({ error: 'Notification not found.' });
      if (target.user_id === 'all') {
        const { error: readErr } = await supabase
          .from('notification_reads')
          .upsert({ notification_id: id, donor_id: donorId });
        if (readErr) {
          if (isMissingRelationError(readErr)) {
            const set = memoryStore.notificationReads.get(donorId) ?? new Set<string>();
            set.add(id);
            memoryStore.notificationReads.set(donorId, set);
          } else {
            return res.status(500).json({ error: 'Failed to mark notification as read.' });
          }
        }
      } else if (
        target.user_id === donorId ||
        target.user_id === authId ||
        (isAdminOrSuper && target.user_id === 'admins')
      ) {
        const { error: updErr } = await supabase
          .from('notifications')
          .update({ is_read: true })
          .eq('id', id);
        if (updErr) return res.status(500).json({ error: 'Failed to mark notification as read.' });
      } else {
        return res.status(403).json({ error: 'Cannot mark another user notification as read.' });
      }
    } else {
      const notif = memoryStore.notifications.find((n) => n.id === id);
      if (!notif) return res.status(404).json({ error: 'Notification not found.' });
      if (notif.userId === 'all') {
        const set = memoryStore.notificationReads.get(donorId) ?? new Set<string>();
        set.add(id);
        memoryStore.notificationReads.set(donorId, set);
      } else if (
        notif.userId === donorId ||
        notif.userId === authId ||
        (isAdminOrSuper && notif.userId === 'admins')
      ) {
        memoryStore.notifications = memoryStore.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        );
      } else {
        return res.status(403).json({ error: 'Cannot mark another user notification as read.' });
      }
    }
    return res.json({ ok: true });
  });

  // =========================================================
  // ADMIN ROUTES (admin + super_admin)
  // =========================================================
  app.get('/api/admin/donors', requireAuth, requireAdmin, async (_req: AuthedRequest, res: Response) => {
    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { data, error } = await supabase.from('donors').select('*').order('donation_count', { ascending: false });
      if (error) return res.status(500).json({ error: 'Failed to fetch donors.' });
      return res.json({ donors: (data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r))) });
    }
    return res.json({ donors: memoryStore.donors });
  });

  // Admin & Super Admin Exclusive Donor Verification Endpoint
  app.patch('/api/admin/donors/:id/verify', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id || typeof req.body?.verified !== 'boolean') {
      return res.status(400).json({ error: 'Donor ID and boolean verified status are required.' });
    }
    const verified = Boolean(req.body.verified);
    const notes = cleanString(req.body?.notes, 300);
    const actor = req.authUser!;
    const supabase = await getOperationalSupabase();

    let updatedDonor: Donor | null = null;
    if (supabase) {
      const { data, error } = await supabase
        .from('donors')
        .update({ is_verified_donor: verified })
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to update donor verification status.' });
      if (!data) return res.status(404).json({ error: 'Donor not found.' });
      updatedDonor = applyDonorOverlay(mapDonorRow(data));
    } else {
      const idx = memoryStore.donors.findIndex((d) => d.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Donor not found.' });
      memoryStore.donors[idx] = { ...memoryStore.donors[idx], isVerifiedDonor: verified };
      updatedDonor = memoryStore.donors[idx];
    }

    const notifTitle = verified
      ? 'Verified SZMC Donor Badge Granted'
      : 'Donor Verification Status Updated';
    const notifMessage = verified
      ? `Your donor profile was officially verified by ${actor.fullName} (${getRoleLabel(actor.role)}).${notes ? ` Note: ${notes}` : ''}`
      : `Your verified donor badge was revoked by ${actor.fullName}.${notes ? ` Reason: ${notes}` : ''}`;

    await insertNotificationResilient(supabase, {
      id: makeId('notif-vfy'),
      userId: updatedDonor.id,
      type: 'system',
      title: notifTitle,
      message: notifMessage,
      timestamp: 'Just now',
      isRead: false,
      entityId: updatedDonor.id,
    });

    await recordAdminAudit(
      supabase,
      actor,
      verified ? 'verify_donor' : 'revoke_donor_verification',
      'donors',
      id,
      { verified, notes: notes || undefined }
    );

    return res.json({ ok: true, donor: updatedDonor });
  });

  app.patch('/api/admin/donations/:id/approve', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const notes = cleanString(req.body?.notes, 300) || 'Verified by Sondhani Admin Desk';
    if (!id) return res.status(400).json({ error: 'Missing donation ID.' });

    const supabase = await getOperationalSupabase();
    const actor = req.authUser!;
    const verifiedDate = new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    let targetDonation: DonationRecord | undefined;
    let targetDonor: Donor | undefined;

    if (supabase) {
      // Try atomic database RPC first if migration 0001/schema.sql was applied
      const rpcRes = await supabase.rpc('approve_donation_tx', {
        p_donation_id: id,
        p_actor_name: actor.fullName,
        p_actor_role: actor.role,
        p_notes: notes,
      });

      if (!rpcRes.error && rpcRes.data) {
        const rpcPayload = rpcRes.data as Record<string, any>;
        if (rpcPayload.error) {
          return res.status(Number(rpcPayload.status || 400)).json({ error: rpcPayload.error });
        }

        const [{ data: updatedDonRow }, { data: updatedDonorRow }, { data: certRow }, { data: notifRow }] =
          await Promise.all([
            supabase.from('donation_records').select('*').eq('id', id).single(),
            supabase
              .from('donation_records')
              .select('donor_id')
              .eq('id', id)
              .single()
              .then(async (r) =>
                r.data?.donor_id
                  ? await supabase.from('donors').select('*').eq('id', r.data.donor_id).single()
                  : { data: null }
              ),
            supabase.from('certificates').select('*').eq('id', rpcPayload.certId).single(),
            supabase.from('notifications').select('*').eq('id', rpcPayload.notifId).single(),
          ]);

        if (updatedDonorRow) {
          const donorMapped = applyDonorOverlay(mapDonorRow(updatedDonorRow));
          const existingIds = new Set(donorMapped.achievements.map((a) => a.id));
          const missingAchievements: Achievement[] = [];
          for (const tier of SYSTEM_ACHIEVEMENTS) {
            if (donorMapped.donationCount >= tier.threshold && !existingIds.has(tier.id)) {
              missingAchievements.push({ ...tier, unlockedAt: new Date().toISOString().slice(0, 10) });
            }
          }
          if (missingAchievements.length > 0) {
            donorMapped.achievements = [...donorMapped.achievements, ...missingAchievements];
            await supabase
              .from('donors')
              .update({ achievements: donorMapped.achievements })
              .eq('id', donorMapped.id);
          }

          const prevCount = Number(
            rpcPayload.prevCount ?? Math.max(0, donorMapped.donationCount - 1)
          );
          const crossedTiers = donorMapped.achievements.filter(
            (a) => a.threshold <= donorMapped.donationCount && a.threshold > prevCount
          );
          const unlockedAchievement =
            missingAchievements.length > 0
              ? missingAchievements[missingAchievements.length - 1]
              : crossedTiers.length > 0
              ? crossedTiers[crossedTiers.length - 1]
              : null;

          await recordAdminAudit(supabase, actor, 'verify_donation', 'donation_records', id, {
            donorId: donorMapped.id,
            newCount: donorMapped.donationCount,
            certId: rpcPayload.certId,
            notes,
          });

          return res.json({
            donation: updatedDonRow ? mapDonationRow(updatedDonRow) : undefined,
            donor: donorMapped,
            certificate: certRow ? mapCertificateRow(certRow) : undefined,
            unlockedAchievement,
            notification: notifRow ? mapNotificationRow(notifRow) : undefined,
          });
        }
      }

      // Guarded multi-step fallback if RPC does not exist yet
      const { data: donRow } = await supabase.from('donation_records').select('*').eq('id', id).single();
      if (!donRow) return res.status(404).json({ error: 'Donation record not found.' });
      targetDonation = mapDonationRow(donRow);

      const { data: donorRow } = await supabase
        .from('donors')
        .select('*')
        .eq('id', targetDonation.donorId)
        .single();
      if (!donorRow) return res.status(404).json({ error: 'Target donor not found.' });
      targetDonor = applyDonorOverlay(mapDonorRow(donorRow));
    } else {
      targetDonation = memoryStore.donationRecords.find((d) => d.id === id);
      if (!targetDonation) return res.status(404).json({ error: 'Donation record not found.' });
      targetDonor = memoryStore.donors.find((d) => d.id === targetDonation!.donorId);
      if (!targetDonor) return res.status(404).json({ error: 'Target donor not found.' });
    }

    if (targetDonation.status === 'verified') {
      return res.status(409).json({ error: 'Donation is already verified.' });
    }

    const updatedDonation: DonationRecord = {
      ...targetDonation,
      status: 'verified',
      verifiedBy: `${actor.fullName} (${getRoleLabel(actor.role)})`,
      verifiedDate,
      verificationNotes: notes,
    };

    const newCount = targetDonor.donationCount + 1;
    const todayIso = new Date().toISOString().slice(0, 10);
    const submittedDate = isValidIsoCalendarDate(targetDonation.date) ? targetDonation.date : todayIso;
    const existingLastDate =
      targetDonor.lastDonationDate && isValidIsoCalendarDate(targetDonor.lastDonationDate)
        ? targetDonor.lastDonationDate
        : null;
    const latestDonationDate =
      existingLastDate && existingLastDate > submittedDate ? existingLastDate : submittedDate;
    const computedNextElig = addDaysIso(latestDonationDate, 90);
    const inCooldown = todayIso < computedNextElig;
    const nextAvailabilityStatus: AvailabilityStatus =
      targetDonor.availabilityStatus === 'inactive'
        ? 'inactive'
        : inCooldown
        ? 'ineligible'
        : 'available';

    const newlyUnlocked: Achievement[] = [];
    const existingIds = new Set(targetDonor.achievements.map((a) => a.id));
    for (const tier of SYSTEM_ACHIEVEMENTS) {
      if (newCount >= tier.threshold && !existingIds.has(tier.id)) {
        newlyUnlocked.push({ ...tier, unlockedAt: todayIso });
      }
    }
    const topUnlocked = newlyUnlocked.length > 0 ? newlyUnlocked[newlyUnlocked.length - 1] : null;

    const updatedDonor: Donor = {
      ...targetDonor,
      donationCount: newCount,
      lastDonationDate: latestDonationDate,
      estimatedNextEligibility: inCooldown ? computedNextElig : 'Ready',
      availabilityStatus: nextAvailabilityStatus,
      achievements: [...targetDonor.achievements, ...newlyUnlocked],
      certificatesCount: targetDonor.certificatesCount + 1,
    };

    const certSerial = crypto.randomInt(100000, 999999);
    const certId = `SDN-CERT-${new Date().getFullYear()}-${String(certSerial)}`;
    const newCert: Certificate = {
      id: certId,
      donorId: targetDonor.id,
      donorName: targetDonor.fullName,
      achievementName: topUnlocked?.name || 'VOLUNTARY BLOOD DONATION',
      verifiedDonationCount: newCount,
      issueDate: new Date().toISOString().slice(0, 10),
      authorizedSigner: 'President & GS, Sondhani SZMC',
      qrCodeUrl: `/?cert=${certId}`,
    };

    const verifyNotif: InternalNotification = {
      id: makeId('notif'),
      userId: targetDonor.id,
      type: 'donation_verified',
      title: `Donation #${targetDonation.donationNumber} Verified`,
      message: `Verified by ${actor.fullName}. Certificate ${certId} issued.`,
      timestamp: 'Just now',
      isRead: false,
      entityId: certId,
    };

    if (supabase) {
      // Guard against concurrent double verification with neq('status', 'verified')
      const { data: guardedDon, error: donUpdErr } = await supabase
        .from('donation_records')
        .update(toDonationRow(updatedDonation))
        .eq('id', id)
        .neq('status', 'verified')
        .select('id')
        .maybeSingle();

      if (donUpdErr) return res.status(500).json({ error: 'Failed to update donation status.' });
      if (!guardedDon) return res.status(409).json({ error: 'Donation was already verified concurrently.' });

      const { error: donorUpdErr } = await supabase
        .from('donors')
        .update(toDonorRow(updatedDonor))
        .eq('id', targetDonor.id);
      if (donorUpdErr) return res.status(500).json({ error: 'Donation marked verified, but donor update failed.' });

      const { error: certErr } = await supabase.from('certificates').upsert(toCertificateRow(newCert));
      if (certErr) return res.status(500).json({ error: 'Failed to issue certificate record.' });

      await insertNotificationResilient(supabase, verifyNotif);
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

    const supabase = await getOperationalSupabase();
    const actor = req.authUser!;
    let targetDonorId = '';
    let donationNumber = 0;

    if (supabase) {
      const { data: existing, error: fetchErr } = await supabase
        .from('donation_records')
        .select('id, donor_id, donation_number, status')
        .eq('id', id)
        .single();
      if (fetchErr || !existing) return res.status(404).json({ error: 'Donation record not found.' });
      if (existing.status === 'verified') {
        return res.status(409).json({ error: 'Cannot reject an already verified donation.' });
      }
      targetDonorId = String(existing.donor_id);
      donationNumber = Number(existing.donation_number || 1);

      const { error } = await supabase
        .from('donation_records')
        .update({ status: 'rejected', verification_notes: reason, verified_by: actor.fullName })
        .eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to reject donation.' });
    } else {
      const existing = memoryStore.donationRecords.find((d) => d.id === id);
      if (!existing) return res.status(404).json({ error: 'Donation record not found.' });
      if (existing.status === 'verified') {
        return res.status(409).json({ error: 'Cannot reject an already verified donation.' });
      }
      targetDonorId = existing.donorId;
      donationNumber = existing.donationNumber;
      memoryStore.donationRecords = memoryStore.donationRecords.map((d) =>
        d.id === id ? { ...d, status: 'rejected', verificationNotes: reason, verifiedBy: actor.fullName } : d
      );
    }

    if (targetDonorId) {
      await insertNotificationResilient(supabase, {
        id: makeId('notif-rej'),
        userId: targetDonorId,
        type: 'system',
        title: `Donation #${donationNumber} Not Verified`,
        message: `Admin note: ${reason}`,
        timestamp: 'Just now',
        isRead: false,
        entityId: id,
      });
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

    const supabase = await getOperationalSupabase();
    const actor = req.authUser!;
    let updatedReq: BloodRequest | null = null;
    let prevStatus: RequestStatus | null = null;

    if (supabase) {
      const { data: existing, error: fetchErr } = await supabase
        .from('blood_requests')
        .select('*')
        .eq('id', id)
        .single();
      if (fetchErr || !existing) return res.status(404).json({ error: 'Blood request not found.' });
      prevStatus = existing.status;

      const { data: updatedRow, error } = await supabase
        .from('blood_requests')
        .update({ status, verified_by: actor.fullName })
        .eq('id', id)
        .select('*')
        .single();
      if (error || !updatedRow) return res.status(500).json({ error: 'Failed to update blood request.' });
      updatedReq = mapRequestRow(updatedRow);
    } else {
      const idx = memoryStore.requests.findIndex((r) => r.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Blood request not found.' });
      prevStatus = memoryStore.requests[idx].status;
      updatedReq = { ...memoryStore.requests[idx], status, verifiedBy: actor.fullName };
      memoryStore.requests[idx] = updatedReq;
    }

    if (
      updatedReq &&
      prevStatus === 'pending' &&
      (status === 'verified' || status === 'active')
    ) {
      await notifyCompatibleDonorsForRequest(supabase, updatedReq);
    }

    await recordAdminAudit(supabase, actor, 'update_request_status', 'blood_requests', id, { status });
    return res.json({ ok: true, request: updatedReq });
  });

  app.post('/api/admin/camps', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
    const body = req.body ?? {};
    const name = cleanString(body.name, 140);
    const date = cleanString(body.date, 30);
    const time = cleanString(body.time, 50);
    const location = cleanString(body.location, 180);
    const organizer = cleanString(body.organizer, 120) || 'Sondhani SZMC';
    const description = cleanString(body.description, 500);
    const status = VALID_CAMP_STATUSES.has(body.status) ? body.status : 'upcoming';

    if (!name || !date || !time || !location || !description) {
      return res.status(400).json({ error: 'Camp name, date, time, location, and description are required.' });
    }

    const camp: DonationCamp = {
      id: makeId('camp'),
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

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { error } = await supabase.from('donation_camps').insert(toCampRow(camp));
      if (error) return res.status(500).json({ error: 'Failed to create camp.' });
    } else {
      memoryStore.camps = [camp, ...memoryStore.camps];
    }

    await recordAdminAudit(supabase, req.authUser!, 'create_camp', 'donation_camps', camp.id, { name, date });
    return res.status(201).json({ camp });
  });

  app.patch('/api/admin/camps/:id', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const updates = req.body ?? {};
    if (!id) return res.status(400).json({ error: 'Missing camp ID.' });

    const patch: Record<string, any> = {};
    if (updates.status !== undefined && VALID_CAMP_STATUSES.has(updates.status)) patch.status = updates.status;
    if (updates.date !== undefined) patch.date = cleanString(updates.date, 30);
    if (updates.time !== undefined) patch.time = cleanString(updates.time, 50);
    if (updates.location !== undefined) patch.location = cleanString(updates.location, 180);
    if (updates.description !== undefined) patch.description = cleanString(updates.description, 500);

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ error: 'No valid camp fields provided.' });
    }

    const supabase = await getOperationalSupabase();
    let updatedCamp: DonationCamp | null = null;
    if (supabase) {
      const { data, error } = await supabase
        .from('donation_camps')
        .update(patch)
        .eq('id', id)
        .select('*')
        .maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to update camp.' });
      if (!data) return res.status(404).json({ error: 'Camp not found.' });
      updatedCamp = mapCampRow(data);
    } else {
      const idx = memoryStore.camps.findIndex((c) => c.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Camp not found.' });
      memoryStore.camps[idx] = { ...memoryStore.camps[idx], ...patch };
      updatedCamp = memoryStore.camps[idx];
    }

    await recordAdminAudit(supabase, req.authUser!, 'update_camp', 'donation_camps', id, patch);
    return res.json({ ok: true, camp: updatedCamp });
  });

  app.get('/api/admin/camps/:id/roster', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    if (!id) return res.status(400).json({ error: 'Missing camp ID.' });

    const supabase = await getOperationalSupabase();
    let camp: DonationCamp | null = null;
    let attendeeIds: string[] = [];
    let attendees: Donor[] = [];

    if (supabase) {
      const { data: campRow, error: campErr } = await supabase
        .from('donation_camps')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      if (campErr) return res.status(500).json({ error: 'Failed to load camp.' });
      if (!campRow) return res.status(404).json({ error: 'Camp not found.' });
      camp = mapCampRow(campRow);

      const { data: regRows, error: regErr } = await supabase
        .from('camp_registrations')
        .select('donor_id')
        .eq('camp_id', id);

      if (!regErr && Array.isArray(regRows)) {
        attendeeIds = regRows.map((r) => String(r.donor_id));
      } else if (isMissingRelationError(regErr)) {
        attendeeIds = Array.from(memoryStore.campRegistrations.get(id) ?? []);
      }

      if (attendeeIds.length > 0) {
        const { data: donorRows } = await supabase
          .from('donors')
          .select('*')
          .in('id', attendeeIds);
        if (Array.isArray(donorRows)) {
          attendees = donorRows.map((r) => applyDonorOverlay(mapDonorRow(r)));
        }
      }
    } else {
      camp = memoryStore.camps.find((c) => c.id === id) ?? null;
      if (!camp) return res.status(404).json({ error: 'Camp not found.' });
      attendeeIds = Array.from(memoryStore.campRegistrations.get(id) ?? []);
      attendees = memoryStore.donors.filter((d) => attendeeIds.includes(d.id));
    }

    return res.json({ camp, attendees });
  });

  app.post('/api/admin/camps/:id/check-in', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
    const campId = cleanString(req.params.id, 80);
    const rawCode = cleanString(req.body?.donorIdOrPass || req.body?.donorId, 180);
    const notes = cleanString(req.body?.notes, 240);
    if (!campId || !rawCode) {
      return res.status(400).json({ error: 'Camp ID and donor ID or QR pass code are required.' });
    }

    let resolvedDonorId = rawCode;
    if (rawCode.startsWith('SONDHANI-SZMC-CAMP|')) {
      const parts = rawCode.split('|');
      const passCampId = cleanString(parts[1], 80);
      const passDonorId = cleanString(parts[2], 80);
      if (!passCampId || !passDonorId) {
        return res.status(400).json({ error: 'Malformed Camp QR Check-In Pass.' });
      }
      if (passCampId !== campId) {
        return res.status(400).json({ error: 'This QR pass belongs to a different donation camp.' });
      }
      resolvedDonorId = passDonorId;
    }

    const supabase = await getOperationalSupabase();
    const actor = req.authUser!;
    const todayIso = new Date().toISOString().slice(0, 10);
    let camp: DonationCamp | null = null;
    let targetDonor: Donor | null = null;
    let updatedRegisteredCount = 0;

    if (supabase) {
      const [{ data: campRow }, { data: donorRow }] = await Promise.all([
        supabase.from('donation_camps').select('*').eq('id', campId).maybeSingle(),
        supabase.from('donors').select('*').eq('id', resolvedDonorId).maybeSingle(),
      ]);
      if (!campRow) return res.status(404).json({ error: 'Camp not found.' });
      if (!donorRow) return res.status(404).json({ error: 'Donor record not found for that ID or pass.' });
      camp = mapCampRow(campRow);
      if (camp.status === 'completed') {
        return res.status(400).json({ error: 'Cannot log check-ins for a completed donation camp.' });
      }
      targetDonor = applyDonorOverlay(mapDonorRow(donorRow));

      // Prevent duplicate check-in for the same camp and date
      const { data: dupRows } = await supabase
        .from('donation_records')
        .select('id, status')
        .eq('donor_id', targetDonor.id)
        .eq('location', camp.name)
        .eq('date', todayIso)
        .neq('status', 'rejected')
        .limit(1);
      if (Array.isArray(dupRows) && dupRows.length > 0) {
        return res.status(409).json({
          error: `${targetDonor.fullName} is already checked in for ${camp.name} today.`,
        });
      }

      updatedRegisteredCount = camp.registeredDonorsCount;

      // Ensure donor is counted as registered for this camp
      const { data: existingReg, error: regErr } = await supabase
        .from('camp_registrations')
        .select('camp_id')
        .eq('camp_id', campId)
        .eq('donor_id', targetDonor.id)
        .maybeSingle();

      if (!regErr && !existingReg) {
        await supabase.from('camp_registrations').insert({ camp_id: campId, donor_id: targetDonor.id });
        updatedRegisteredCount = camp.registeredDonorsCount + 1;
        await supabase
          .from('donation_camps')
          .update({ registered_donors_count: updatedRegisteredCount })
          .eq('id', campId);
      } else if (isMissingRelationError(regErr)) {
        const set = memoryStore.campRegistrations.get(campId) ?? new Set<string>();
        if (!set.has(targetDonor.id)) {
          set.add(targetDonor.id);
          memoryStore.campRegistrations.set(campId, set);
          updatedRegisteredCount = camp.registeredDonorsCount + 1;
          await supabase
            .from('donation_camps')
            .update({ registered_donors_count: updatedRegisteredCount })
            .eq('id', campId);
        }
      }
    } else {
      camp = memoryStore.camps.find((c) => c.id === campId) ?? null;
      if (!camp) return res.status(404).json({ error: 'Camp not found.' });
      if (camp.status === 'completed') {
        return res.status(400).json({ error: 'Cannot log check-ins for a completed donation camp.' });
      }
      targetDonor = memoryStore.donors.find((d) => d.id === resolvedDonorId) ?? null;
      if (!targetDonor) return res.status(404).json({ error: 'Donor record not found for that ID or pass.' });

      const alreadyCheckedIn = memoryStore.donationRecords.some(
        (d) =>
          d.donorId === targetDonor!.id &&
          d.location === camp!.name &&
          d.date === todayIso &&
          d.status !== 'rejected'
      );
      if (alreadyCheckedIn) {
        return res.status(409).json({
          error: `${targetDonor.fullName} is already checked in for ${camp.name} today.`,
        });
      }

      updatedRegisteredCount = camp.registeredDonorsCount;
      const set = memoryStore.campRegistrations.get(campId) ?? new Set<string>();
      if (!set.has(targetDonor.id)) {
        set.add(targetDonor.id);
        memoryStore.campRegistrations.set(campId, set);
        updatedRegisteredCount = camp.registeredDonorsCount + 1;
        memoryStore.camps = memoryStore.camps.map((c) =>
          c.id === campId ? { ...c, registeredDonorsCount: updatedRegisteredCount } : c
        );
      }
    }

    let nextDonationNumber = targetDonor.donationCount + 1;
    if (supabase) {
      const { data: existingNums } = await supabase
        .from('donation_records')
        .select('donation_number, status')
        .eq('donor_id', targetDonor.id)
        .neq('status', 'rejected');
      if (Array.isArray(existingNums) && existingNums.length > 0) {
        nextDonationNumber =
          existingNums.reduce((m, r) => Math.max(m, Number(r.donation_number || 0)), targetDonor.donationCount) + 1;
      }
    } else {
      nextDonationNumber =
        memoryStore.donationRecords
          .filter((d) => d.donorId === targetDonor!.id && d.status !== 'rejected')
          .reduce((m, r) => Math.max(m, r.donationNumber), targetDonor.donationCount) + 1;
    }

    const newDonation: DonationRecord = {
      id: makeId('don'),
      donorId: targetDonor.id,
      donationNumber: nextDonationNumber,
      date: todayIso,
      location: camp.name,
      bloodGroup: targetDonor.bloodGroup,
      status: 'pending',
      verificationNotes: notes || `Camp QR Check-In by ${actor.fullName} — awaiting post-donation approval`,
    };

    if (supabase) {
      const { error: insErr } = await supabase.from('donation_records').insert(toDonationRow(newDonation));
      if (insErr) return res.status(500).json({ error: 'Failed to log camp check-in submission.' });
    } else {
      memoryStore.donationRecords = [newDonation, ...memoryStore.donationRecords];
    }

    await insertNotificationResilient(supabase, {
      id: makeId('notif-cmp'),
      userId: targetDonor.id,
      type: 'system',
      title: 'Camp Check-In Logged',
      message: `Checked in at ${camp.name} by ${actor.fullName}. Complete health screening to receive final verification.`,
      timestamp: 'Just now',
      isRead: false,
      entityId: camp.id,
    });

    await recordAdminAudit(supabase, actor, 'camp_checkin', 'donation_camps', campId, {
      donorId: targetDonor.id,
      donationId: newDonation.id,
    });

    return res.status(201).json({
      ok: true,
      donation: newDonation,
      donor: targetDonor,
      registeredDonorsCount: updatedRegisteredCount,
    });
  });

  app.post('/api/admin/notices', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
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
      id: makeId('notice'),
      title,
      message,
      severity,
      showBanner,
      pushNotification,
      isActive: true,
      expiresAt,
      createdBy: actor.fullName,
      createdByRole: actor.role,
      createdAt: new Date().toISOString(),
    };

    let createdNotif: InternalNotification | null = null;
    if (pushNotification) {
      createdNotif = {
        id: makeId('notif'),
        userId: 'all',
        type: 'notice',
        title: `Notice: ${title}`,
        message,
        timestamp: 'Just now',
        isRead: false,
        entityId: notice.id,
      };
    }

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { error } = await supabase.from('notices').insert(toNoticeRow(notice, false));
      if (error) {
        const fallbackRes = await supabase.from('notices').insert(toNoticeRow(notice, true));
        if (fallbackRes.error) return res.status(500).json({ error: 'Failed to publish notice.' });
      }
      if (createdNotif) {
        await insertNotificationResilient(supabase, createdNotif);
      }
    } else {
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

  app.patch('/api/admin/notices/:id/toggle', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const isActive = Boolean(req.body?.isActive);
    if (!id) return res.status(400).json({ error: 'Missing notice ID.' });

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from('notices')
        .update({ is_active: isActive })
        .eq('id', id)
        .select('id')
        .maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to update notice.' });
      if (!data) return res.status(404).json({ error: 'Notice not found.' });
    } else {
      const idx = memoryStore.notices.findIndex((n) => n.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Notice not found.' });
      memoryStore.notices[idx] = { ...memoryStore.notices[idx], isActive };
    }

    await recordAdminAudit(supabase, req.authUser!, 'toggle_notice', 'notices', id, { isActive });
    return res.json({ ok: true });
  });

  // Executive Certificate Issuance (President, General Secretary, Super Admin)
  app.post('/api/admin/certificates/issue', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
    const donorId = cleanString(req.body?.donorId, 80);
    const achievementName = cleanString(req.body?.achievementName, 120) || 'CERTIFICATE OF HONOUR';
    const customSigner = cleanString(req.body?.authorizedSigner, 120);
    const notes = cleanString(req.body?.notes, 280);

    if (!donorId) {
      return res.status(400).json({ error: 'Please select a registered donor.' });
    }

    const actor = req.authUser!;
    const supabase = await getOperationalSupabase();
    let targetDonor: Donor | null = null;

    if (supabase) {
      const { data, error } = await supabase.from('donors').select('*').eq('id', donorId).maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to look up donor.' });
      if (!data) return res.status(404).json({ error: 'Donor not found.' });
      targetDonor = applyDonorOverlay(mapDonorRow(data));
    } else {
      targetDonor = memoryStore.donors.find((d) => d.id === donorId) ?? null;
      if (!targetDonor) return res.status(404).json({ error: 'Donor not found.' });
    }

    const certSerial = crypto.randomInt(100000, 999999);
    const certId = `SDN-CERT-${new Date().getFullYear()}-${String(certSerial)}`;
    const signerLabel =
      customSigner ||
      `${actor.fullName} (${getRoleLabel(actor.role)}, Sondhani SZMC)`;

    const newCert: Certificate = {
      id: certId,
      donorId: targetDonor.id,
      donorName: targetDonor.fullName,
      achievementName: achievementName.toUpperCase(),
      verifiedDonationCount: targetDonor.donationCount,
      issueDate: new Date().toISOString().slice(0, 10),
      authorizedSigner: signerLabel,
      qrCodeUrl: `/?cert=${certId}`,
    };

    const nextCertificatesCount = targetDonor.certificatesCount + 1;
    const updatedDonor: Donor = {
      ...targetDonor,
      certificatesCount: nextCertificatesCount,
    };

    const notif: InternalNotification = {
      id: makeId('notif-cert'),
      userId: targetDonor.id,
      type: 'certificate',
      title: `Official Certificate Issued: ${newCert.achievementName}`,
      message: `Issued by ${actor.fullName} (${getRoleLabel(actor.role)}). Certificate ID: ${certId}.${notes ? ` ${notes}` : ''}`,
      timestamp: 'Just now',
      isRead: false,
      entityId: certId,
    };

    if (supabase) {
      const { error: certErr } = await supabase.from('certificates').upsert(toCertificateRow(newCert));
      if (certErr) return res.status(500).json({ error: 'Failed to issue certificate.' });
      await supabase
        .from('donors')
        .update({ certificates_count: nextCertificatesCount })
        .eq('id', targetDonor.id);
      await insertNotificationResilient(supabase, notif);
    } else {
      memoryStore.certificates = [newCert, ...memoryStore.certificates];
      memoryStore.donors = memoryStore.donors.map((d) =>
        d.id === targetDonor!.id ? updatedDonor : d
      );
      memoryStore.notifications = [notif, ...memoryStore.notifications];
    }

    await recordAdminAudit(supabase, actor, 'issue_certificate', 'certificates', certId, {
      donorId: targetDonor.id,
      achievementName: newCert.achievementName,
      authorizedSigner: signerLabel,
    });

    return res.status(201).json({
      ok: true,
      certificate: newCert,
      donor: updatedDonor,
      notification: notif,
    });
  });

  // Executive Admin Appointment (President & General Secretary can promote/demote normal 'admin' only)
  app.patch('/api/admin/team/:donorId/role', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
    const donorId = cleanString(req.params.donorId, 80);
    const requestedRole = req.body?.role as UserRole;
    if (!donorId || (requestedRole !== 'donor' && requestedRole !== 'admin')) {
      return res.status(400).json({
        error: 'Executive leadership can only assign or revoke the standard Admin role.',
      });
    }

    const actor = req.authUser!;
    if (actor.donorId === donorId) {
      return res.status(400).json({ error: 'You cannot change your own role here.' });
    }

    const supabase = await getOperationalSupabase();
    let target: Donor | null = null;

    if (supabase) {
      const { data, error } = await supabase.from('donors').select('*').eq('id', donorId).maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to inspect member role.' });
      if (!data) return res.status(404).json({ error: 'Member not found.' });
      target = applyDonorOverlay(mapDonorRow(data));
    } else {
      target = memoryStore.donors.find((d) => d.id === donorId) ?? null;
      if (!target) return res.status(404).json({ error: 'Member not found.' });
    }

    // Protect Super Admin, President, and Secretary seats from being altered by non-Super-Admin executives
    if (
      isDesignatedSuperAdminEmail(target.email) ||
      target.role === 'super_admin' ||
      target.role === 'president' ||
      target.role === 'secretary'
    ) {
      return res.status(403).json({
        error: 'Super Admin, President, and General Secretary roles can only be modified by the Super Admin.',
      });
    }

    if (supabase) {
      const { error: updErr } = await persistDonorRoleToDb(supabase, donorId, requestedRole);
      if (updErr) return res.status(500).json({ error: 'Failed to update admin role.' });
      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId ?? target.authUserId,
        role: requestedRole,
        accountStatus: existingOverlay?.accountStatus ?? target.accountStatus,
        lastSeenAt: existingOverlay?.lastSeenAt ?? target.lastSeenAt,
      });
      persistRoleOverridesToDisk();
    } else {
      memoryStore.donors = memoryStore.donors.map((d) =>
        d.id === donorId ? { ...d, role: requestedRole } : d
      );
      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId ?? target.authUserId,
        role: requestedRole,
        accountStatus: existingOverlay?.accountStatus ?? target.accountStatus,
        lastSeenAt: existingOverlay?.lastSeenAt ?? target.lastSeenAt,
      });
      persistRoleOverridesToDisk();
    }

    await insertNotificationResilient(supabase, {
      id: makeId('notif-role'),
      userId: target.id,
      type: 'system',
      title: requestedRole === 'admin' ? 'Admin Desk Access Granted' : 'Admin Desk Access Revoked',
      message:
        requestedRole === 'admin'
          ? `${actor.fullName} (${getRoleLabel(actor.role)}) appointed you as a Sondhani Verification Admin.`
          : `${actor.fullName} (${getRoleLabel(actor.role)}) updated your account role back to Voluntary Donor.`,
      timestamp: 'Just now',
      isRead: false,
      entityId: target.id,
    });

    await recordAdminAudit(supabase, actor, 'executive_manage_admin_role', 'donors', donorId, {
      previousRole: target.role,
      newRole: requestedRole,
    });

    return res.json({ ok: true, role: requestedRole });
  });

  // =========================================================
  // SUPER ADMIN ONLY ROUTES
  // =========================================================
  app.get('/api/super-admin/overview', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const viewer = req.authUser!;
    const donorId = viewer.donorId;
    const supabase = await getOperationalSupabase();
    if (!supabase) {
      const readSet = memoryStore.notificationReads.get(donorId) ?? new Set<string>();
      return res.json({
        donors: memoryStore.donors,
        requests: memoryStore.requests.map((r) => ({
          ...r,
          hasPledged: memoryStore.requestPledges.get(r.id)?.has(donorId) ?? false,
        })),
        donationRecords: memoryStore.donationRecords,
        certificates: memoryStore.certificates,
        posts: memoryStore.posts.map((p) => ({
          ...p,
          hasLiked: memoryStore.postLikes.get(p.id)?.has(donorId) ?? false,
        })),
        camps: memoryStore.camps.map((c) => ({
          ...c,
          isRegistered: memoryStore.campRegistrations.get(c.id)?.has(donorId) ?? false,
        })),
        notifications: filterNotificationsForViewer(memoryStore.notifications, viewer, readSet),
        allNotifications: memoryStore.notifications,
        notices: memoryStore.notices,
        siteSettings: memoryStore.siteSettings,
        siteContent: memoryStore.siteContent,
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
      likesRes,
      campRegRes,
      pledgeRes,
      readRes,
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
      supabase.from('post_likes').select('post_id').eq('donor_id', donorId),
      supabase.from('camp_registrations').select('camp_id').eq('donor_id', donorId),
      supabase.from('request_pledges').select('request_id').eq('donor_id', donorId),
      supabase.from('notification_reads').select('notification_id').eq('donor_id', donorId),
    ]);

    if (donorsRes.error || requestsRes.error || donationsRes.error || certsRes.error) {
      return res.status(500).json({ error: 'Failed to load super admin overview.' });
    }

    const dbDonors = (donorsRes.data ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
    const dbRequests = (requestsRes.data ?? []).map(mapRequestRow);
    const dbPosts = (postsRes.data ?? []).map(mapPostRow);
    const dbCamps = (campsRes.data ?? []).map(mapCampRow);
    const allDbNotifs = (notifsRes.data ?? []).map(mapNotificationRow);

    const likedPostIds = new Set<string>();
    if (!likesRes.error && Array.isArray(likesRes.data)) {
      likesRes.data.forEach((x) => likedPostIds.add(String(x.post_id)));
    } else {
      dbPosts.forEach((p) => {
        if (memoryStore.postLikes.get(p.id)?.has(donorId)) likedPostIds.add(p.id);
      });
    }

    const registeredCampIds = new Set<string>();
    if (!campRegRes.error && Array.isArray(campRegRes.data)) {
      campRegRes.data.forEach((x) => registeredCampIds.add(String(x.camp_id)));
    } else {
      dbCamps.forEach((c) => {
        if (memoryStore.campRegistrations.get(c.id)?.has(donorId)) registeredCampIds.add(c.id);
      });
    }

    const pledgedRequestIds = new Set<string>();
    if (!pledgeRes.error && Array.isArray(pledgeRes.data)) {
      pledgeRes.data.forEach((x) => pledgedRequestIds.add(String(x.request_id)));
    } else {
      dbRequests.forEach((r) => {
        if (memoryStore.requestPledges.get(r.id)?.has(donorId)) pledgedRequestIds.add(r.id);
      });
    }

    const readNotifIds = new Set<string>();
    if (!readRes.error && Array.isArray(readRes.data)) {
      readRes.data.forEach((x) => readNotifIds.add(String(x.notification_id)));
    } else {
      memoryStore.notificationReads.get(donorId)?.forEach((nid) => readNotifIds.add(nid));
    }

    return res.json({
      donors: dbDonors,
      requests: dbRequests.map((r) => ({ ...r, hasPledged: pledgedRequestIds.has(r.id) })),
      donationRecords: (donationsRes.data ?? []).map(mapDonationRow),
      certificates: (certsRes.data ?? []).map(mapCertificateRow),
      posts: dbPosts.map((p) => ({ ...p, hasLiked: likedPostIds.has(p.id) })),
      camps: dbCamps.map((c) => ({ ...c, isRegistered: registeredCampIds.has(c.id) })),
      notifications: filterNotificationsForViewer(allDbNotifs, viewer, readNotifIds),
      allNotifications: allDbNotifs,
      notices: noticesRes.error ? memoryStore.notices : (noticesRes.data ?? []).map(mapNoticeRow),
      siteSettings:
        !settingsRes.error && settingsRes.data && settingsRes.data[0]
          ? mapSiteSettingsRow(settingsRes.data[0])
          : memoryStore.siteSettings,
      siteContent: memoryStore.siteContent,
      userActivityLogs: activityRes.error
        ? memoryStore.userActivityLogs
        : (activityRes.data ?? []).map(mapUserActivityRow),
      adminAuditLogs: auditRes.error
        ? memoryStore.adminAuditLogs
        : (auditRes.data ?? []).map(mapAdminAuditRow),
    });
  });

  app.get('/api/site-content', async (req: AuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const isAdminOrSuper = isStaffRole(session?.authUser?.role);
    const content = memoryStore.siteContent
      ? isAdminOrSuper
        ? memoryStore.siteContent
        : { ...memoryStore.siteContent, updatedBy: undefined }
      : null;
    return res.json({ siteContent: content });
  });

  app.put(
    '/api/super-admin/site-content',
    express.json({ limit: '4mb' }),
    requireAuth,
    requireSuperAdmin,
    async (req: AuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const sanitized = sanitizeSiteContentInput(req.body ?? {}, actor.email);
      memoryStore.siteContent = sanitized;
      persistSiteContentToDisk(sanitized);

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'update_website_cms_content', 'site_content', 'global', {
        executiveCount: sanitized.executiveCommittee?.length ?? 0,
        advisoryCount: sanitized.advisoryCommittee?.length ?? 0,
        projectsCount: sanitized.ongoingProjects?.length ?? 0,
        eventsCount: sanitized.eventsAndNews?.length ?? 0,
        campaignsCount: sanitized.donationCampaigns?.length ?? 0,
      });

      return res.json({ siteContent: sanitized });
    }
  );

  app.post(
    '/api/super-admin/site-content/reset',
    requireAuth,
    requireSuperAdmin,
    async (req: AuthedRequest, res: Response) => {
      const actor = req.authUser!;
      memoryStore.siteContent = null;
      persistSiteContentToDisk(null);

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'reset_website_cms_content', 'site_content', 'global', {});

      return res.json({ siteContent: null });
    }
  );

  // Strictly scoped Hero Section view switcher for Super Admin & General Secretary only
  app.patch('/api/admin/hero-view', requireAuth, async (req: AuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const isAllowed =
      (actor.role === 'super_admin' && isDesignatedSuperAdminEmail(actor.email)) ||
      actor.role === 'secretary';
    if (!isAllowed) {
      return res.status(403).json({
        error: 'Only Super Admin and General Secretary can switch the homepage hero view.',
      });
    }

    const rawVariant = req.body?.variant;
    if (
      rawVariant !== 'centered' &&
      rawVariant !== 'editorial_split' &&
      rawVariant !== 'alternate_wave'
    ) {
      return res.status(400).json({
        error:
          "Invalid hero view variant. Must be 'centered', 'editorial_split', or 'alternate_wave'.",
      });
    }

    const existing = memoryStore.siteContent ?? {};
    const updated: SiteContentOverride = {
      ...existing,
      homepage: {
        ...(existing.homepage ?? {}),
        heroViewVariant: rawVariant,
      },
      updatedAt: new Date().toISOString(),
      updatedBy: actor.email,
    };

    memoryStore.siteContent = updated;
    persistSiteContentToDisk(updated);

    const supabase = await getOperationalSupabase();
    await recordAdminAudit(supabase, actor, 'switch_hero_view_variant', 'site_content', 'hero_view', {
      variant: rawVariant,
      actorRole: actor.role,
    });

    return res.json({ heroViewVariant: rawVariant, siteContent: updated });
  });

  // Strictly scoped Compact Impact Hub switcher for Super Admin & General Secretary only
  app.patch('/api/admin/impact-hub-view', requireAuth, async (req: AuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const isAllowed =
      (actor.role === 'super_admin' && isDesignatedSuperAdminEmail(actor.email)) ||
      actor.role === 'secretary';
    if (!isAllowed) {
      return res.status(403).json({
        error: 'Only Super Admin and General Secretary can switch the homepage impact hub view.',
      });
    }

    const rawVariant = req.body?.variant;
    if (rawVariant !== 'compact_hub' && rawVariant !== 'classic') {
      return res.status(400).json({
        error: "Invalid impact hub variant. Must be 'compact_hub' or 'classic'.",
      });
    }

    const existing = memoryStore.siteContent ?? {};
    const updated: SiteContentOverride = {
      ...existing,
      homepage: {
        ...(existing.homepage ?? {}),
        impactHubVariant: rawVariant,
      },
      updatedAt: new Date().toISOString(),
      updatedBy: actor.email,
    };

    memoryStore.siteContent = updated;
    persistSiteContentToDisk(updated);

    const supabase = await getOperationalSupabase();
    await recordAdminAudit(
      supabase,
      actor,
      'switch_impact_hub_variant',
      'site_content',
      'impact_hub_view',
      {
        variant: rawVariant,
        actorRole: actor.role,
      }
    );

    return res.json({ impactHubVariant: rawVariant, siteContent: updated });
  });

  // Strictly scoped official Bangla/English unit name & language switcher for Super Admin & General Secretary
  app.patch('/api/admin/unit-name', requireAuth, async (req: AuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const isAllowed =
      (actor.role === 'super_admin' && isDesignatedSuperAdminEmail(actor.email)) ||
      actor.role === 'secretary';
    if (!isAllowed) {
      return res.status(403).json({
        error: 'Only Super Admin and General Secretary can update the official unit name or language.',
      });
    }

    const body = req.body ?? {};
    const existing = memoryStore.siteContent ?? {};
    const prevHp = existing.homepage ?? {};
    const nextHp = { ...prevHp };

    if (body.language !== undefined) {
      if (body.language !== 'bn' && body.language !== 'en') {
        return res.status(400).json({ error: "Invalid language. Must be 'bn' or 'en'." });
      }
      nextHp.unitNameLanguage = body.language;
    }

    if (typeof body.unitNameBn === 'string') {
      const cleaned = cleanString(body.unitNameBn, 160).trim();
      if (!cleaned) {
        return res.status(400).json({ error: 'Bangla unit name cannot be empty.' });
      }
      nextHp.unitNameBn = cleaned;
    }

    if (typeof body.unitNameEn === 'string') {
      const cleaned = cleanString(body.unitNameEn, 160).trim();
      if (!cleaned) {
        return res.status(400).json({ error: 'English unit name cannot be empty.' });
      }
      nextHp.unitNameEn = cleaned;
    }

    const updated: SiteContentOverride = {
      ...existing,
      homepage: nextHp,
      updatedAt: new Date().toISOString(),
      updatedBy: actor.email,
    };

    memoryStore.siteContent = updated;
    persistSiteContentToDisk(updated);

    const supabase = await getOperationalSupabase();
    await recordAdminAudit(supabase, actor, 'update_unit_name_and_language', 'site_content', 'unit_name', {
      language: nextHp.unitNameLanguage ?? 'bn',
      actorRole: actor.role,
    });

    return res.json({
      unitNameLanguage: nextHp.unitNameLanguage ?? 'bn',
      unitNameBn: nextHp.unitNameBn,
      unitNameEn: nextHp.unitNameEn,
      siteContent: updated,
    });
  });

  app.patch(
    '/api/admin/certificate-template',
    express.json({ limit: '1mb' }),
    requireAuth,
    requireExecutive,
    async (req: AuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const existing = memoryStore.siteContent ?? {};
      const nextTemplate = sanitizeCertificateTemplateInput(
        req.body?.certificateTemplate ?? req.body ?? {},
        existing.certificateTemplate
      );
      const updated: SiteContentOverride = {
        ...existing,
        certificateTemplate: nextTemplate,
        updatedAt: new Date().toISOString(),
        updatedBy: actor.email,
      };
      memoryStore.siteContent = updated;
      persistSiteContentToDisk(updated);

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'update_certificate_template', 'site_content', 'certificate_template', {
        mode: nextTemplate?.mode ?? 'styled',
        themePreset: nextTemplate?.themePreset ?? 'parchment',
        hasCustomBackground: Boolean(nextTemplate?.customBackgroundUrl),
        hasSignatureImage: Boolean(nextTemplate?.signatureImageUrl),
      });

      return res.json({
        certificateTemplate: nextTemplate,
        siteContent: updated,
      });
    }
  );

  app.post(
    '/api/admin/certificate-template/reset',
    requireAuth,
    requireExecutive,
    async (req: AuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const existing = memoryStore.siteContent ?? {};
      const updated: SiteContentOverride = {
        ...existing,
        certificateTemplate: undefined,
        updatedAt: new Date().toISOString(),
        updatedBy: actor.email,
      };
      memoryStore.siteContent = updated;
      persistSiteContentToDisk(updated);

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'reset_certificate_template', 'site_content', 'certificate_template', {});

      return res.json({
        certificateTemplate: null,
        siteContent: updated,
      });
    }
  );

  app.put('/api/super-admin/site-settings', requireAuth, requireSuperAdmin, async (req: AuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const sanitized = sanitizeSiteSettingsInput(req.body ?? {}, actor.email);
    const supabase = await getOperationalSupabase();

    memoryStore.siteSettings = sanitized;
    if (supabase) {
      const { error } = await supabase.from('site_settings').upsert(toSiteSettingsRow(sanitized));
      if (error) return res.status(500).json({ error: 'Failed to persist site settings.' });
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

    const supabase = await getOperationalSupabase();
    memoryStore.siteSettings = resetSettings;
    if (supabase) {
      const { error } = await supabase.from('site_settings').upsert(toSiteSettingsRow(resetSettings));
      if (error) return res.status(500).json({ error: 'Failed to reset site settings.' });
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

    const supabase = await getOperationalSupabase();
    const actor = req.authUser!;

    if (supabase) {
      const { data: allDonors, error: fetchErr } = await supabase.from('donors').select('*');
      if (fetchErr) return res.status(500).json({ error: 'Failed to inspect donor roles.' });
      const dbDonors = (allDonors ?? []).map((r) => applyDonorOverlay(mapDonorRow(r)));
      const target = dbDonors.find((d) => d.id === donorId);
      if (!target) return res.status(404).json({ error: 'User not found.' });

      if (role === 'super_admin' && !isDesignatedSuperAdminEmail(target.email)) {
        return res.status(403).json({
          error: `Only ${DESIGNATED_SUPER_ADMIN_EMAIL} can hold the Super Admin role.`,
        });
      }
      if (isDesignatedSuperAdminEmail(target.email) && role !== 'super_admin') {
        return res.status(400).json({ error: 'Cannot demote the designated Super Admin account.' });
      }

      const { error: updErr } = await persistDonorRoleToDb(supabase, donorId, role);
      if (updErr) return res.status(500).json({ error: 'Failed to update user role.' });

      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId ?? target.authUserId,
        role,
        accountStatus: existingOverlay?.accountStatus ?? target.accountStatus,
        lastSeenAt: existingOverlay?.lastSeenAt ?? target.lastSeenAt,
      });
      persistRoleOverridesToDisk();
    } else {
      const target = memoryStore.donors.find((d) => d.id === donorId);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      if (role === 'super_admin' && !isDesignatedSuperAdminEmail(target.email)) {
        return res.status(403).json({
          error: `Only ${DESIGNATED_SUPER_ADMIN_EMAIL} can hold the Super Admin role.`,
        });
      }
      if (isDesignatedSuperAdminEmail(target.email) && role !== 'super_admin') {
        return res.status(400).json({ error: 'Cannot demote the designated Super Admin account.' });
      }
      memoryStore.donors = memoryStore.donors.map((d) => (d.id === donorId ? { ...d, role } : d));
      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId ?? target.authUserId,
        role,
        accountStatus: existingOverlay?.accountStatus ?? target.accountStatus,
        lastSeenAt: existingOverlay?.lastSeenAt ?? target.lastSeenAt,
      });
      persistRoleOverridesToDisk();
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

    const supabase = await getOperationalSupabase();
    if (supabase) {
      const { data: updatedUserRow, error: updErr } = await supabase
        .from('donors')
        .update({ account_status: accountStatus })
        .eq('id', donorId)
        .select('id, auth_user_id, role, last_seen_at')
        .maybeSingle();
      if (updErr) return res.status(500).json({ error: 'Failed to update account status.' });
      if (!updatedUserRow) return res.status(404).json({ error: 'User not found.' });

      const existingOverlay = memoryStore.donorMetaOverlay.get(donorId);
      const resolvedRole: UserRole =
        existingOverlay?.role ?? (VALID_ROLES.has(updatedUserRow.role) ? updatedUserRow.role : 'donor');
      memoryStore.donorMetaOverlay.set(donorId, {
        authUserId: existingOverlay?.authUserId ?? updatedUserRow.auth_user_id ?? undefined,
        role: resolvedRole,
        accountStatus,
        lastSeenAt: existingOverlay?.lastSeenAt ?? updatedUserRow.last_seen_at ?? undefined,
      });
    } else {
      const target = memoryStore.donors.find((d) => d.id === donorId);
      if (!target) return res.status(404).json({ error: 'User not found.' });
      memoryStore.donors = memoryStore.donors.map((d) =>
        d.id === donorId ? { ...d, accountStatus } : d
      );
    }

    await recordAdminAudit(supabase, req.authUser!, 'update_account_status', 'donors', donorId, { accountStatus });
    return res.json({ ok: true });
  });

  app.post('/api/super-admin/notifications/broadcast', requireAuth, requireExecutive, async (req: AuthedRequest, res: Response) => {
    const title = cleanString(req.body?.title, 140);
    const message = cleanString(req.body?.message, 500);
    const type =
      req.body?.type === 'emergency' || req.body?.type === 'notice' ? req.body.type : 'system';
    const userId = cleanString(req.body?.userId, 80) || 'all';

    if (!title || !message) {
      return res.status(400).json({ error: 'Notification title and message are required.' });
    }

    const notif: InternalNotification = {
      id: makeId('notif'),
      userId,
      type,
      title,
      message,
      timestamp: 'Just now',
      isRead: false,
    };

    const supabase = await getOperationalSupabase();
    const insRes = await insertNotificationResilient(supabase, notif);
    if (insRes.error && supabase) {
      return res.status(500).json({ error: 'Failed to broadcast notification.' });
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

    const supabase = await getOperationalSupabase();
    const actor = req.authUser!;

    const dbPatch: Record<string, any> = {};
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
      if (updates.isVerifiedDonor !== undefined) dbPatch.is_verified_donor = Boolean(updates.isVerifiedDonor);
    } else if (table === 'blood_requests') {
      if (updates.hospitalLocation !== undefined) dbPatch.hospital_location = cleanString(updates.hospitalLocation, 180);
      if (updates.unitsRequired !== undefined)
        dbPatch.units_required = Math.max(1, Math.min(20, Number(updates.unitsRequired) || 1));
      if (updates.urgency !== undefined && VALID_URGENCIES.has(updates.urgency)) dbPatch.urgency = updates.urgency;
      if (updates.status !== undefined && VALID_REQUEST_STATUSES.has(updates.status)) dbPatch.status = updates.status;
    } else if (table === 'donation_records') {
      if (updates.location !== undefined) dbPatch.location = cleanString(updates.location, 180);
      if (updates.date !== undefined) dbPatch.date = cleanString(updates.date, 30);
      if (updates.bloodGroup !== undefined && VALID_BLOOD_GROUPS.has(updates.bloodGroup))
        dbPatch.blood_group = updates.bloodGroup;
      if (updates.status !== undefined && VALID_DONATION_STATUSES.has(updates.status))
        dbPatch.status = updates.status;
      if (updates.verificationNotes !== undefined)
        dbPatch.verification_notes = cleanString(updates.verificationNotes, 400);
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
      if (updates.status !== undefined && VALID_CAMP_STATUSES.has(updates.status)) dbPatch.status = updates.status;
    } else if (table === 'community_posts') {
      if (updates.content !== undefined) dbPatch.content = cleanString(updates.content, 1500);
    } else if (table === 'certificates') {
      if (updates.donorName !== undefined) dbPatch.donor_name = cleanString(updates.donorName, 120);
      if (updates.achievementName !== undefined) dbPatch.achievement_name = cleanString(updates.achievementName, 80);
    } else if (table === 'notifications') {
      if (updates.title !== undefined) dbPatch.title = cleanString(updates.title, 140);
      if (updates.message !== undefined) dbPatch.message = cleanString(updates.message, 500);
      if (updates.isRead !== undefined) dbPatch.is_read = Boolean(updates.isRead);
    }

    if (Object.keys(dbPatch).length === 0) {
      return res.status(400).json({ error: 'No valid editable fields provided.' });
    }

    let affectedDonorId: string | null = null;
    if (supabase) {
      const { data: updatedRow, error } = await supabase.from(table).update(dbPatch).eq('id', id).select('*').maybeSingle();
      if (error) return res.status(500).json({ error: 'Failed to update record.' });
      if (!updatedRow) return res.status(404).json({ error: 'Record not found.' });
      if ((table === 'donation_records' || table === 'certificates') && updatedRow.donor_id) {
        affectedDonorId = String(updatedRow.donor_id);
      }
    } else {
      let foundRecord = false;
      if (table === 'donors') {
        memoryStore.donors = memoryStore.donors.map((d) => {
          if (d.id !== id) return d;
          foundRecord = true;
          return {
            ...d,
            ...(dbPatch.full_name !== undefined ? { fullName: dbPatch.full_name } : {}),
            ...(dbPatch.blood_group !== undefined ? { bloodGroup: dbPatch.blood_group } : {}),
            ...(dbPatch.batch !== undefined ? { batch: dbPatch.batch } : {}),
            ...(dbPatch.district_area !== undefined ? { districtArea: dbPatch.district_area } : {}),
            ...(dbPatch.donation_count !== undefined ? { donationCount: dbPatch.donation_count } : {}),
            ...(dbPatch.availability_status !== undefined ? { availabilityStatus: dbPatch.availability_status } : {}),
            ...(dbPatch.phone_number !== undefined ? { phoneNumber: dbPatch.phone_number } : {}),
            ...(dbPatch.is_verified_donor !== undefined ? { isVerifiedDonor: dbPatch.is_verified_donor } : {}),
          };
        });
      } else if (table === 'blood_requests') {
        memoryStore.requests = memoryStore.requests.map((r) => {
          if (r.id !== id) return r;
          foundRecord = true;
          return {
            ...r,
            ...(dbPatch.hospital_location !== undefined ? { hospitalLocation: dbPatch.hospital_location } : {}),
            ...(dbPatch.units_required !== undefined ? { unitsRequired: dbPatch.units_required } : {}),
            ...(dbPatch.urgency !== undefined ? { urgency: dbPatch.urgency } : {}),
            ...(dbPatch.status !== undefined ? { status: dbPatch.status } : {}),
          };
        });
      } else if (table === 'donation_records') {
        memoryStore.donationRecords = memoryStore.donationRecords.map((r) => {
          if (r.id !== id) return r;
          foundRecord = true;
          affectedDonorId = r.donorId;
          return {
            ...r,
            ...(dbPatch.location !== undefined ? { location: dbPatch.location } : {}),
            ...(dbPatch.date !== undefined ? { date: dbPatch.date } : {}),
            ...(dbPatch.blood_group !== undefined ? { bloodGroup: dbPatch.blood_group } : {}),
            ...(dbPatch.status !== undefined ? { status: dbPatch.status } : {}),
            ...(dbPatch.verification_notes !== undefined ? { verificationNotes: dbPatch.verification_notes } : {}),
          };
        });
      } else if (table === 'notices') {
        memoryStore.notices = memoryStore.notices.map((n) => {
          if (n.id !== id) return n;
          foundRecord = true;
          return {
            ...n,
            ...(dbPatch.title !== undefined ? { title: dbPatch.title } : {}),
            ...(dbPatch.message !== undefined ? { message: dbPatch.message } : {}),
            ...(dbPatch.severity !== undefined ? { severity: dbPatch.severity } : {}),
            ...(dbPatch.is_active !== undefined ? { isActive: dbPatch.is_active } : {}),
            ...(dbPatch.show_banner !== undefined ? { showBanner: dbPatch.show_banner } : {}),
          };
        });
      } else if (table === 'donation_camps') {
        memoryStore.camps = memoryStore.camps.map((c) => {
          if (c.id !== id) return c;
          foundRecord = true;
          return {
            ...c,
            ...(dbPatch.name !== undefined ? { name: dbPatch.name } : {}),
            ...(dbPatch.location !== undefined ? { location: dbPatch.location } : {}),
            ...(dbPatch.date !== undefined ? { date: dbPatch.date } : {}),
            ...(dbPatch.status !== undefined ? { status: dbPatch.status } : {}),
          };
        });
      } else if (table === 'community_posts') {
        memoryStore.posts = memoryStore.posts.map((p) => {
          if (p.id !== id) return p;
          foundRecord = true;
          return { ...p, content: dbPatch.content ?? p.content };
        });
      } else if (table === 'certificates') {
        memoryStore.certificates = memoryStore.certificates.map((c) => {
          if (c.id !== id) return c;
          foundRecord = true;
          return {
            ...c,
            ...(dbPatch.donor_name !== undefined ? { donorName: dbPatch.donor_name } : {}),
            ...(dbPatch.achievement_name !== undefined ? { achievementName: dbPatch.achievement_name } : {}),
          };
        });
      } else if (table === 'notifications') {
        memoryStore.notifications = memoryStore.notifications.map((n) => {
          if (n.id !== id) return n;
          foundRecord = true;
          return {
            ...n,
            ...(dbPatch.title !== undefined ? { title: dbPatch.title } : {}),
            ...(dbPatch.message !== undefined ? { message: dbPatch.message } : {}),
            ...(dbPatch.is_read !== undefined ? { isRead: dbPatch.is_read } : {}),
          };
        });
      }
      if (!foundRecord) {
        return res.status(404).json({ error: 'Record not found.' });
      }
    }

    if (affectedDonorId && table === 'donation_records') {
      await reconcileDonorCounts(supabase, affectedDonorId);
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

    const supabase = await getOperationalSupabase();
    let affectedDonorId: string | null = null;

    if (supabase) {
      const { data: existing } = await supabase.from(table).select('*').eq('id', id).maybeSingle();
      if (!existing) return res.status(404).json({ error: 'Record not found.' });
      if ((table === 'donation_records' || table === 'certificates') && existing.donor_id) {
        affectedDonorId = String(existing.donor_id);
      }

      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) return res.status(500).json({ error: 'Failed to delete record.' });
    } else {
      let deleted = false;
      const filterNotId = <T extends { id: string }>(arr: T[]): T[] => {
        const next = arr.filter((x) => x.id !== id);
        if (next.length !== arr.length) deleted = true;
        return next;
      };
      if (table === 'donation_records') {
        affectedDonorId = memoryStore.donationRecords.find((x) => x.id === id)?.donorId ?? null;
      } else if (table === 'certificates') {
        affectedDonorId = memoryStore.certificates.find((x) => x.id === id)?.donorId ?? null;
      }
      if (table === 'donors') memoryStore.donors = filterNotId(memoryStore.donors);
      if (table === 'blood_requests') memoryStore.requests = filterNotId(memoryStore.requests);
      if (table === 'donation_records') memoryStore.donationRecords = filterNotId(memoryStore.donationRecords);
      if (table === 'certificates') memoryStore.certificates = filterNotId(memoryStore.certificates);
      if (table === 'community_posts') memoryStore.posts = filterNotId(memoryStore.posts);
      if (table === 'donation_camps') memoryStore.camps = filterNotId(memoryStore.camps);
      if (table === 'notices') memoryStore.notices = filterNotId(memoryStore.notices);
      if (table === 'notifications') memoryStore.notifications = filterNotId(memoryStore.notifications);
      if (!deleted) return res.status(404).json({ error: 'Record not found.' });
    }

    if (affectedDonorId) {
      await reconcileDonorCounts(supabase, affectedDonorId);
    }

    await recordAdminAudit(supabase, req.authUser!, 'delete_record', table, id, {});
    return res.json({ ok: true });
  });

  registerStudioRoutes({
    app,
    dataDir: CMS_DATA_DIR,
    requireAuth,
    publicActionLimiter,
    getOperationalSupabase,
    resolveSession,
    recordAdminAudit,
    getMemoryStore: () => memoryStore,
    allowedCrudTables: ALLOWED_CRUD_TABLES,
  });

  app.use('/api', (_req: Request, res: Response) => {
    return res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
      return res.status(400).json({ error: 'Malformed JSON request body.' });
    }
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Request payload exceeds maximum allowed size.' });
    }
    console.error('Unhandled server error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  });

  // Server-rendered Facebook/Social OpenGraph share redirect pages
  const escapeHtmlAttr = (value: string): string =>
    value
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const isSocialBotUa = (userAgent: string): boolean =>
    /facebookexternalhit|facebot|meta-externalagent|twitterbot|whatsapp|linkedinbot|telegrambot|slackbot|discordbot|pinterest|googlebot|bingbot/i.test(
      userAgent
    );

  const resolveShareImageUrl = (origin: string, imageUrl?: string, videoId?: string): string => {
    const trimmed = (imageUrl ?? '').trim();
    if (trimmed) {
      if (trimmed.startsWith('/api/uploads/preview/') || trimmed.startsWith('/assets/')) {
        return `${origin}${trimmed}`;
      }
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:') return parsed.toString();
      } catch {
        // fallback below
      }
    }
    if (videoId && isValidYouTubeId(videoId)) {
      return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
    }
    return `${origin}/og-image.jpg`;
  };

  const renderShareRedirectHtml = (opts: {
    origin: string;
    shareUrl: string;
    redirectUrl: string;
    title: string;
    description: string;
    imageUrl: string;
    isCrawler: boolean;
    badge?: string;
  }): string => {
    const t = escapeHtmlAttr(opts.title);
    const d = escapeHtmlAttr(opts.description);
    const img = escapeHtmlAttr(opts.imageUrl);
    const share = escapeHtmlAttr(opts.shareUrl);
    const dest = escapeHtmlAttr(opts.redirectUrl);
    const badge = escapeHtmlAttr(opts.badge || 'Sondhani Donor Stories');
    const metaRefresh = opts.isCrawler ? '' : `<meta http-equiv="refresh" content="0; url=${dest}" />`;
    const autoScript = opts.isCrawler
      ? ''
      : `<script>window.location.replace(${JSON.stringify(opts.redirectUrl)});</script>`;

    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${t}</title>
    <meta name="description" content="${d}" />
    <link rel="canonical" href="${dest}" />
    <meta property="og:type" content="video.other" />
    <meta property="og:site_name" content="Sondhani — SZMC Blood Donation Network" />
    <meta property="og:title" content="${t}" />
    <meta property="og:description" content="${d}" />
    <meta property="og:image" content="${img}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:url" content="${share}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${t}" />
    <meta name="twitter:description" content="${d}" />
    <meta name="twitter:image" content="${img}" />
    ${metaRefresh}
    <style>
      body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #1B0409; color: #fff; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
      .card { max-width: 440px; width: 100%; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.18); border-radius: 20px; overflow: hidden; text-align: center; box-shadow: 0 24px 60px rgba(0,0,0,0.45); }
      .thumb { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; background: #2A0A12; }
      .body { padding: 24px; }
      .badge { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; background: #B91026; padding: 5px 12px; border-radius: 999px; margin-bottom: 12px; }
      h1 { font-size: 20px; line-height: 1.3; margin: 0 0 8px; }
      p { font-size: 13.5px; line-height: 1.5; color: rgba(255,255,255,0.8); margin: 0 0 20px; }
      a.btn { display: inline-block; background: #fff; color: #1E0A0F; font-weight: 700; font-size: 14px; text-decoration: none; padding: 12px 24px; border-radius: 999px; }
    </style>
  </head>
  <body>
    <div class="card">
      <img class="thumb" src="${img}" alt="${t}" />
      <div class="body">
        <span class="badge">${badge}</span>
        <h1>${t}</h1>
        <p>${d}</p>
        <a class="btn" href="${dest}">Watch on Sondhani →</a>
      </div>
    </div>
    ${autoScript}
  </body>
</html>`;
  };

  app.get('/share/story/:id', async (req: Request, res: Response) => {
    const id = cleanString(req.params.id, 80);
    const origin = resolvePublicAppOrigin(req) || `http://127.0.0.1:${PORT}`;
    const isCrawler = isSocialBotUa(String(req.headers['user-agent'] ?? ''));

    const supabase = await getOperationalSupabase();
    let story: CommunityPost | undefined;
    if (id) {
      if (supabase) {
        const { data } = await supabase
          .from('community_posts')
          .select('*')
          .eq('id', id)
          .eq('post_type', 'video_story')
          .eq('is_published', true)
          .single();
        if (data) story = mapPostRow(data);
      } else {
        story = memoryStore.posts.find(
          (p) => p.id === id && p.postType === 'video_story' && p.isPublished !== false
        );
      }
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');

    if (!story) {
      const fallbackUrl = `${origin}/?tab=donor_stories`;
      return res.status(404).send(
        renderShareRedirectHtml({
          origin,
          shareUrl: fallbackUrl,
          redirectUrl: fallbackUrl,
          title: 'Sondhani Donor Stories — Blood. Life. Together.',
          description: 'Watch real donor stories from the Sondhani SZMC medical community.',
          imageUrl: `${origin}/og-image.jpg`,
          isCrawler,
        })
      );
    }

    const storyTitle = story.videoTitle || 'Donor Story';
    const speaker = story.videoDonorName || story.authorName;
    const shareUrl = `${origin}/share/story/${encodeURIComponent(story.id)}`;
    const redirectUrl = `${origin}/?tab=donor_stories&story=${encodeURIComponent(story.id)}`;
    const description =
      (story.content || `Watch ${speaker} share their blood donation story on Sondhani Originals.`).slice(0, 160);
    const imageUrl = resolveShareImageUrl(origin, story.imageUrl, story.videoId);

    return res.status(200).send(
      renderShareRedirectHtml({
        origin,
        shareUrl,
        redirectUrl,
        title: `${storyTitle} | ${speaker} — Sondhani`,
        description,
        imageUrl,
        isCrawler,
        badge: story.videoSeriesLabel || 'Sondhani Originals',
      })
    );
  });

  app.get('/share/watch', (req: Request, res: Response) => {
    const origin = resolvePublicAppOrigin(req) || `http://127.0.0.1:${PORT}`;
    const isCrawler = isSocialBotUa(String(req.headers['user-agent'] ?? ''));

    let videoId = '';
    const rawV = cleanString(String(req.query.v ?? ''), 20);
    const rawUrl = cleanString(String(req.query.url ?? ''), 500);
    if (isValidYouTubeId(rawV)) {
      videoId = rawV;
    } else if (rawUrl) {
      const parsed = parseYouTubeUrl(rawUrl);
      if (parsed) videoId = parsed.videoId;
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');

    if (!videoId) {
      const fallbackUrl = `${origin}/?tab=donor_stories`;
      return res.status(400).send(
        renderShareRedirectHtml({
          origin,
          shareUrl: fallbackUrl,
          redirectUrl: fallbackUrl,
          title: 'Sondhani Donor Stories — Blood. Life. Together.',
          description: 'Watch and share inspiring blood donation videos on Sondhani.',
          imageUrl: `${origin}/og-image.jpg`,
          isCrawler,
        })
      );
    }

    const customTitle = cleanString(String(req.query.t ?? ''), 100);
    const title = customTitle ? `${customTitle} — Sondhani Video` : 'Shared Video — Sondhani Donor Stories';
    const description =
      'Watch this shared video directly on Sondhani — SZMC Voluntary Blood Donation Network.';
    const params = new URLSearchParams();
    params.set('v', videoId);
    if (customTitle) params.set('t', customTitle);
    const shareUrl = `${origin}/share/watch?${params.toString()}`;

    const redirParams = new URLSearchParams();
    redirParams.set('tab', 'donor_stories');
    redirParams.set('watch', videoId);
    if (customTitle) redirParams.set('wt', customTitle);
    const redirectUrl = `${origin}/?${redirParams.toString()}`;

    const imageUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    return res.status(200).send(
      renderShareRedirectHtml({
        origin,
        shareUrl,
        redirectUrl,
        title,
        description,
        imageUrl,
        isCrawler,
        badge: 'Shared on Sondhani',
      })
    );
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
    app.use(
      express.static(distPath, {
        maxAge: '1y',
        immutable: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html') || filePath.endsWith('robots.txt')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });

  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    realtimeClients.add(ws);
    realtimeClientAlive.set(ws, true);

    ws.on('pong', () => {
      realtimeClientAlive.set(ws, true);
    });

    ws.on('message', (raw) => {
      try {
        const msg = JSON.parse(String(raw));
        if (msg?.type === 'ping' && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
        }
      } catch {
        // Ignore malformed client frames
      }
    });

    ws.on('close', () => {
      realtimeClients.delete(ws);
      realtimeClientAlive.delete(ws);
    });

    ws.on('error', () => {
      realtimeClients.delete(ws);
      realtimeClientAlive.delete(ws);
    });

    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'connected',
          onlineCount: realtimeClients.size,
          timestamp: new Date().toISOString(),
        })
      );
    }
  });

  const wsHeartbeatTimer = setInterval(() => {
    for (const client of realtimeClients) {
      if (realtimeClientAlive.get(client) === false) {
        realtimeClients.delete(client);
        realtimeClientAlive.delete(client);
        try {
          client.terminate();
        } catch {
          // ignore
        }
        continue;
      }
      realtimeClientAlive.set(client, false);
      try {
        client.ping();
      } catch {
        // ignore
      }
    }
  }, 30_000);
  wsHeartbeatTimer.unref();

  const shutdown = (signal: string) => {
    console.log(`${signal} received, shutting down gracefully...`);
    clearInterval(wsHeartbeatTimer);
    for (const client of realtimeClients) {
      try {
        client.close();
      } catch {
        // ignore
      }
    }
    realtimeClients.clear();
    wss.close();
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
