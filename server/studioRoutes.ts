import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  AuthUser,
  BloodGroup,
  BloodRequest,
  Certificate,
  CommunityPost,
  DonationCamp,
  DonationRecord,
  Donor,
  InternalNotification,
  Notice,
  SiteContentOverride,
  SiteSettings,
} from '../src/types.ts';
import type {
  AdminPermissionProfile,
  CollectionItem,
  CrudTableName,
  FormSubmission,
  MediaAssetItem,
  PermissionActions,
  PermissionModuleKey,
  RecycleBinEntry,
  StudioAuditDiff,
  StudioContentBundle,
  StudioFullState,
  StudioVersionSnapshot,
} from '../src/types/studio.ts';
import {
  createDefaultStudioFullState,
  PERMISSION_MODULES,
} from '../src/data/defaultStudioState.ts';
import {
  isValidSlug,
  renderSafeTemplate,
  sanitizeSafeUrl,
} from '../src/utils/studioSecurity.ts';

interface StudioAuthedRequest extends Request {
  authUser?: AuthUser;
}

export interface StudioRouteDeps {
  app: Express;
  dataDir: string;
  requireAuth: (req: StudioAuthedRequest, res: Response, next: NextFunction) => any;
  publicActionLimiter: any;
  getOperationalSupabase: () => Promise<SupabaseClient | null>;
  resolveSession: (req: StudioAuthedRequest) => Promise<{ authUser: AuthUser } | null>;
  recordAdminAudit: (
    supabase: SupabaseClient | null,
    actor: AuthUser,
    action: string,
    targetTable: string,
    targetId: string,
    details: Record<string, unknown>
  ) => Promise<void>;
  getMemoryStore: () => {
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
  };
  allowedCrudTables: Set<string>;
}

const VALID_BLOOD_GROUPS = new Set(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']);
const VALID_SUBMISSION_STATUSES = new Set(['new', 'reviewed', 'approved', 'archived']);
const VALID_FEATURE_MODES = new Set(['live', 'hidden', 'staff_only', 'maintenance']);

function cleanStr(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function makeStudioId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(4).toString('hex')}`;
}

function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^169\.254\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function summarizeBundleDiff(prev: StudioContentBundle, next: StudioContentBundle): string {
  const parts: string[] = [];
  if (prev.customPages.length !== next.customPages.length) {
    parts.push(`Pages: ${prev.customPages.length}→${next.customPages.length}`);
  } else if (JSON.stringify(prev.customPages) !== JSON.stringify(next.customPages)) {
    parts.push('Pages updated');
  }
  if (JSON.stringify(prev.navigation) !== JSON.stringify(next.navigation)) {
    parts.push('Menus/Footer updated');
  }
  if (JSON.stringify(prev.featureFlags) !== JSON.stringify(next.featureFlags)) {
    parts.push('Feature toggles updated');
  }
  if (JSON.stringify(prev.customForms) !== JSON.stringify(next.customForms)) {
    parts.push('Forms updated');
  }
  if (JSON.stringify(prev.customCollections) !== JSON.stringify(next.customCollections)) {
    parts.push('Directories updated');
  }
  if (JSON.stringify(prev.scheduledCampaigns) !== JSON.stringify(next.scheduledCampaigns)) {
    parts.push('Campaigns updated');
  }
  if (
    JSON.stringify(prev.notificationTemplates) !== JSON.stringify(next.notificationTemplates) ||
    JSON.stringify(prev.automationRules) !== JSON.stringify(next.automationRules)
  ) {
    parts.push('Alerts/Templates updated');
  }
  if (
    JSON.stringify(prev.homepageSectionOrder || []) !==
      JSON.stringify(next.homepageSectionOrder || []) ||
    JSON.stringify(prev.hiddenHomepageSections || []) !==
      JSON.stringify(next.hiddenHomepageSections || [])
  ) {
    parts.push('Homepage layout updated');
  }
  if (JSON.stringify(prev.inlineOverrides) !== JSON.stringify(next.inlineOverrides)) {
    parts.push('Inline copy updated');
  }
  return parts.length > 0 ? parts.join(' · ') : 'Configuration refreshed';
}

function sanitizeBundle(input: unknown, fallback: StudioContentBundle): StudioContentBundle {
  if (!input || typeof input !== 'object') return structuredClone(fallback);
  const rec = input as Record<string, any>;

  const sanitizeMenuItems = (items: any) =>
    Array.isArray(items)
      ? items
          .slice(0, 24)
          .map((item) => ({
            id: cleanStr(item?.id, 80) || makeStudioId('nav'),
            label: cleanStr(item?.label, 60) || 'Link',
            targetType:
              item?.targetType === 'custom_page' || item?.targetType === 'external_url'
                ? item.targetType
                : 'internal_tab',
            targetValue:
              item?.targetType === 'external_url'
                ? sanitizeSafeUrl(item?.targetValue)
                : cleanStr(item?.targetValue, 80),
            visibleTo:
              item?.visibleTo === 'guests' || item?.visibleTo === 'donors' || item?.visibleTo === 'staff'
                ? item.visibleTo
                : 'all',
            openInNewTab: Boolean(item?.openInNewTab),
            hidden: Boolean(item?.hidden),
          }))
          .filter((item) => item.label.length > 0 && item.targetValue.length > 0)
      : [];

  const customPages = Array.isArray(rec.customPages)
    ? rec.customPages.slice(0, 60).map((p: any) => {
        const rawSlug = cleanStr(p?.slug, 64).toLowerCase();
        return {
          id: cleanStr(p?.id, 80) || makeStudioId('page'),
          slug: isValidSlug(rawSlug) ? rawSlug : `page-${crypto.randomBytes(3).toString('hex')}`,
          title: cleanStr(p?.title, 120) || 'Untitled Page',
          seoTitle: cleanStr(p?.seoTitle, 140),
          seoDescription: cleanStr(p?.seoDescription, 280),
          seoImage: sanitizeSafeUrl(p?.seoImage),
          visibility:
            p?.visibility === 'donors' || p?.visibility === 'staff' ? p.visibility : 'public',
          isPublished: p?.isPublished !== false,
          blocks: Array.isArray(p?.blocks)
            ? p.blocks.slice(0, 40).map((b: any) => ({
                id: cleanStr(b?.id, 80) || makeStudioId('blk'),
                type: cleanStr(b?.type, 40) || 'rich_text',
                label: cleanStr(b?.label, 80) || 'Section',
                hidden: Boolean(b?.hidden),
                spacing:
                  b?.spacing === 'compact' || b?.spacing === 'spacious' ? b.spacing : 'normal',
                surface: b?.surface === 'subtle' || b?.surface === 'accent' ? b.surface : 'plain',
                data: b?.data && typeof b.data === 'object' ? b.data : {},
              }))
            : [],
          updatedAt: cleanStr(p?.updatedAt, 40) || new Date().toISOString(),
          updatedBy: cleanStr(p?.updatedBy, 120),
        };
      })
    : fallback.customPages;

  const featureFlags = Array.isArray(rec.featureFlags)
    ? rec.featureFlags.slice(0, 40).map((f: any) => ({
        key: cleanStr(f?.key, 48),
        label: cleanStr(f?.label, 80),
        description: cleanStr(f?.description, 240),
        mode: VALID_FEATURE_MODES.has(f?.mode) ? f.mode : 'live',
        maintenanceMessage: cleanStr(f?.maintenanceMessage, 320),
        protectedCore: Boolean(f?.protectedCore),
        updatedAt: cleanStr(f?.updatedAt, 40) || new Date().toISOString(),
      }))
    : fallback.featureFlags;

  const navigation =
    rec.navigation && typeof rec.navigation === 'object'
      ? {
          headerLinks: sanitizeMenuItems(rec.navigation.headerLinks ?? fallback.navigation.headerLinks),
          mobileLinks: sanitizeMenuItems(rec.navigation.mobileLinks ?? fallback.navigation.mobileLinks),
          footerColumns: Array.isArray(rec.navigation.footerColumns)
            ? rec.navigation.footerColumns.slice(0, 6).map((col: any) => ({
                id: cleanStr(col?.id, 80) || makeStudioId('fcol'),
                heading: cleanStr(col?.heading, 60) || 'Links',
                links: sanitizeMenuItems(col?.links),
              }))
            : fallback.navigation.footerColumns,
        }
      : fallback.navigation;

  const customForms = Array.isArray(rec.customForms)
    ? rec.customForms.slice(0, 40).map((f: any) => ({
        id: cleanStr(f?.id, 80) || makeStudioId('form'),
        slug: cleanStr(f?.slug, 64) || makeStudioId('form'),
        title: cleanStr(f?.title, 120) || 'Untitled Form',
        description: cleanStr(f?.description, 320),
        accessMode: f?.accessMode === 'signed_in' ? 'signed_in' : 'public',
        submitLabel: cleanStr(f?.submitLabel, 60) || 'Submit',
        confirmationMessage:
          cleanStr(f?.confirmationMessage, 320) || 'Thank you! Your response has been recorded.',
        isActive: f?.isActive !== false,
        notifyStaff: Boolean(f?.notifyStaff),
        fields: Array.isArray(f?.fields)
          ? f.fields.slice(0, 40).map((fld: any) => ({
              id: cleanStr(fld?.id, 80) || makeStudioId('fld'),
              type: cleanStr(fld?.type, 32) || 'short_text',
              label: cleanStr(fld?.label, 120) || 'Field',
              placeholder: cleanStr(fld?.placeholder, 120),
              helpText: cleanStr(fld?.helpText, 200),
              required: Boolean(fld?.required),
              options: Array.isArray(fld?.options)
                ? fld.options.slice(0, 30).map((o: any) => cleanStr(o, 80)).filter(Boolean)
                : undefined,
            }))
          : [],
        updatedAt: cleanStr(f?.updatedAt, 40) || new Date().toISOString(),
      }))
    : fallback.customForms;

  const customCollections = Array.isArray(rec.customCollections)
    ? rec.customCollections.slice(0, 30).map((col: any) => ({
        id: cleanStr(col?.id, 80) || makeStudioId('col'),
        slug: cleanStr(col?.slug, 64) || makeStudioId('col'),
        title: cleanStr(col?.title, 120) || 'Untitled Directory',
        description: cleanStr(col?.description, 320),
        displayMode:
          col?.displayMode === 'table' || col?.displayMode === 'accordion'
            ? col.displayMode
            : 'card_grid',
        visibility:
          col?.visibility === 'donors' || col?.visibility === 'staff' ? col.visibility : 'public',
        primaryFieldKey: cleanStr(col?.primaryFieldKey, 48) || 'name',
        secondaryFieldKey: cleanStr(col?.secondaryFieldKey, 48),
        fields: Array.isArray(col?.fields)
          ? col.fields.slice(0, 25).map((fld: any) => ({
              id: cleanStr(fld?.id, 80) || makeStudioId('cf'),
              key: cleanStr(fld?.key, 48).replace(/[^a-zA-Z0-9_]/g, '') || makeStudioId('k'),
              label: cleanStr(fld?.label, 80) || 'Column',
              type: cleanStr(fld?.type, 24) || 'text',
              searchable: Boolean(fld?.searchable),
              filterable: Boolean(fld?.filterable),
              required: Boolean(fld?.required),
              options: Array.isArray(fld?.options)
                ? fld.options.slice(0, 30).map((o: any) => cleanStr(o, 60)).filter(Boolean)
                : undefined,
            }))
          : [],
        updatedAt: cleanStr(col?.updatedAt, 40) || new Date().toISOString(),
      }))
    : fallback.customCollections;

  const scheduledCampaigns = Array.isArray(rec.scheduledCampaigns)
    ? rec.scheduledCampaigns.slice(0, 30).map((c: any) => ({
        id: cleanStr(c?.id, 80) || makeStudioId('cmp'),
        title: cleanStr(c?.title, 120) || 'Announcement',
        message: cleanStr(c?.message, 400),
        ctaLabel: cleanStr(c?.ctaLabel, 50),
        ctaTargetType:
          c?.ctaTargetType === 'custom_page' || c?.ctaTargetType === 'external_url'
            ? c.ctaTargetType
            : 'internal_tab',
        ctaTargetValue:
          c?.ctaTargetType === 'external_url'
            ? sanitizeSafeUrl(c?.ctaTargetValue)
            : cleanStr(c?.ctaTargetValue, 80),
        placement:
          c?.placement === 'slide_in' || c?.placement === 'modal' ? c.placement : 'banner',
        tone: c?.tone === 'urgent' || c?.tone === 'success' ? c.tone : 'info',
        audience:
          c?.audience === 'guests' || c?.audience === 'donors' ? c.audience : 'all',
        targetPages: Array.isArray(c?.targetPages) && c.targetPages.length > 0
          ? c.targetPages.slice(0, 20).map((tp: any) => cleanStr(tp, 80)).filter(Boolean)
          : ['all'],
        startAt: cleanStr(c?.startAt, 40) || undefined,
        endAt: cleanStr(c?.endAt, 40) || undefined,
        dwellSeconds: Math.max(0, Math.min(120, Number(c?.dwellSeconds) || 0)),
        frequencyCap:
          c?.frequencyCap === 'always' || c?.frequencyCap === 'once_per_day'
            ? c.frequencyCap
            : 'once_per_session',
        isActive: Boolean(c?.isActive),
        updatedAt: cleanStr(c?.updatedAt, 40) || new Date().toISOString(),
      }))
    : fallback.scheduledCampaigns;

  const notificationTemplates = Array.isArray(rec.notificationTemplates)
    ? rec.notificationTemplates.slice(0, 40).map((t: any) => ({
        id: cleanStr(t?.id, 80) || makeStudioId('tpl'),
        name: cleanStr(t?.name, 100) || 'Template',
        titleTemplate: cleanStr(t?.titleTemplate, 140),
        bodyTemplate: cleanStr(t?.bodyTemplate, 500),
        type: t?.type === 'emergency' || t?.type === 'notice' ? t.type : 'system',
        updatedAt: cleanStr(t?.updatedAt, 40) || new Date().toISOString(),
      }))
    : fallback.notificationTemplates;

  const automationRules = Array.isArray(rec.automationRules)
    ? rec.automationRules.slice(0, 40).map((r: any) => {
        const rawHook = cleanStr(r?.webhookUrl, 300);
        return {
          id: cleanStr(r?.id, 80) || makeStudioId('rule'),
          name: cleanStr(r?.name, 100) || 'Rule',
          triggerEvent: cleanStr(r?.triggerEvent, 48) || 'form_submitted',
          enabled: Boolean(r?.enabled),
          templateId: cleanStr(r?.templateId, 80),
          channel:
            r?.channel === 'in_app_broadcast' || r?.channel === 'webhook'
              ? r.channel
              : 'admin_inbox',
          targetFormId: cleanStr(r?.targetFormId, 80) || undefined,
          webhookUrl: rawHook && isSafeWebhookUrl(rawHook) ? rawHook : undefined,
          lastTriggeredAt: cleanStr(r?.lastTriggeredAt, 40) || undefined,
          updatedAt: cleanStr(r?.updatedAt, 40) || new Date().toISOString(),
        };
      })
    : fallback.automationRules;

  const inlineOverrides: Record<string, string> = {};
  if (rec.inlineOverrides && typeof rec.inlineOverrides === 'object') {
    for (const [k, v] of Object.entries(rec.inlineOverrides).slice(0, 200)) {
      if (typeof v === 'string') {
        inlineOverrides[cleanStr(k, 80)] = v.slice(0, 600);
      }
    }
  }

  return {
    customPages,
    navigation,
    featureFlags,
    customForms,
    customCollections,
    scheduledCampaigns,
    notificationTemplates,
    automationRules,
    homepageSectionOrder: Array.isArray(rec.homepageSectionOrder)
      ? Array.from(
          new Set(
            rec.homepageSectionOrder.slice(0, 24).map((s: any) => cleanStr(s, 48)).filter(Boolean)
          )
        )
      : fallback.homepageSectionOrder,
    hiddenHomepageSections: Array.isArray(rec.hiddenHomepageSections)
      ? Array.from(
          new Set(
            rec.hiddenHomepageSections.slice(0, 24).map((s: any) => cleanStr(s, 48)).filter(Boolean)
          )
        )
      : fallback.hiddenHomepageSections || [],
    inlineOverrides,
  } as StudioContentBundle;
}

export function registerStudioRoutes(deps: StudioRouteDeps) {
  const {
    app,
    dataDir,
    requireAuth,
    publicActionLimiter,
    getOperationalSupabase,
    resolveSession,
    recordAdminAudit,
    getMemoryStore,
    allowedCrudTables,
  } = deps;

  const studioFile = path.resolve(dataDir, 'studio-state.json');

  function ensureDir() {
    try {
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    } catch {
      // Non-fatal in read-only runtimes
    }
  }

  function loadStudioState(): StudioFullState {
    const fallback = createDefaultStudioFullState();
    try {
      if (!fs.existsSync(studioFile)) return fallback;
      const raw = fs.readFileSync(studioFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.draft && parsed.published) {
        return {
          ...fallback,
          ...parsed,
          draft: sanitizeBundle(parsed.draft, fallback.draft),
          published: sanitizeBundle(parsed.published, fallback.published),
          versions: Array.isArray(parsed.versions) ? parsed.versions : fallback.versions,
          submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
          collectionItems: Array.isArray(parsed.collectionItems)
            ? parsed.collectionItems
            : fallback.collectionItems,
          recycleBin: Array.isArray(parsed.recycleBin) ? parsed.recycleBin : [],
          mediaAssets: Array.isArray(parsed.mediaAssets) ? parsed.mediaAssets : [],
          permissionProfiles: Array.isArray(parsed.permissionProfiles)
            ? parsed.permissionProfiles
            : fallback.permissionProfiles,
          userPermissionAssignments: Array.isArray(parsed.userPermissionAssignments)
            ? parsed.userPermissionAssignments
            : [],
          auditDiffs: Array.isArray(parsed.auditDiffs) ? parsed.auditDiffs : [],
        };
      }
    } catch (err) {
      console.warn('[Studio] Could not load persisted studio-state.json:', err);
    }
    return fallback;
  }

  let studioState: StudioFullState = loadStudioState();

  function persistStudioState() {
    try {
      ensureDir();
      const tmp = `${studioFile}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(studioState, null, 2), 'utf8');
      fs.renameSync(tmp, studioFile);
    } catch (err) {
      console.warn('[Studio] Unable to persist studio-state.json:', err);
    }
  }

  function recordDiff(
    actor: AuthUser,
    action: string,
    targetTable: string,
    targetId: string,
    summary: string,
    beforeJson?: Record<string, any> | null,
    afterJson?: Record<string, any> | null
  ) {
    const entry: StudioAuditDiff = {
      id: makeStudioId('diff'),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action,
      targetTable,
      targetId,
      summary,
      beforeJson: beforeJson ?? null,
      afterJson: afterJson ?? null,
      createdAt: new Date().toISOString(),
    };
    studioState.auditDiffs = [entry, ...studioState.auditDiffs].slice(0, 300);
  }

  function hasPermission(
    actor: AuthUser | undefined,
    module: PermissionModuleKey,
    action: keyof PermissionActions
  ): boolean {
    if (!actor) return false;
    if (actor.role === 'super_admin') return true;
    const assignment = studioState.userPermissionAssignments.find(
      (a) => a.donorId === actor.donorId
    );
    if (!assignment) return false;
    const profile = studioState.permissionProfiles.find((p) => p.id === assignment.profileId);
    if (!profile) return false;
    return Boolean(profile.matrix?.[module]?.[action]);
  }

  function requireStudioPermission(module: PermissionModuleKey, action: keyof PermissionActions) {
    return (req: StudioAuthedRequest, res: Response, next: NextFunction) => {
      if (!req.authUser) {
        return res.status(401).json({ error: 'Authentication required.' });
      }
      if (!hasPermission(req.authUser, module, action)) {
        return res.status(403).json({
          error: `You do not have "${action}" permission for the "${module}" Studio module.`,
        });
      }
      return next();
    };
  }

  function requireStudioAnyView(req: StudioAuthedRequest, res: Response, next: NextFunction) {
    const actor = req.authUser;
    if (!actor) return res.status(401).json({ error: 'Authentication required.' });
    if (actor.role === 'super_admin') return next();
    const canAny = PERMISSION_MODULES.some((m) => hasPermission(actor, m.key, 'view'));
    if (!canAny) {
      return res.status(403).json({ error: 'Super Admin or assigned Studio permission required.' });
    }
    return next();
  }

  async function fireAutomationRules(
    triggerEvent: string,
    variables: Record<string, unknown>,
    targetFormId?: string
  ) {
    const store = getMemoryStore();
    const matching = studioState.published.automationRules.filter(
      (r) =>
        r.enabled &&
        r.triggerEvent === triggerEvent &&
        (!r.targetFormId || !targetFormId || r.targetFormId === targetFormId)
    );
    for (const rule of matching) {
      const tpl = studioState.published.notificationTemplates.find(
        (t) => t.id === rule.templateId
      );
      const title = renderSafeTemplate(tpl?.titleTemplate || rule.name, variables);
      const message = renderSafeTemplate(tpl?.bodyTemplate || 'Triggered event alert.', variables);
      rule.lastTriggeredAt = new Date().toISOString();

      if (rule.channel === 'in_app_broadcast' || rule.channel === 'admin_inbox') {
        store.notifications = [
          {
            id: makeStudioId('notif'),
            userId: rule.channel === 'in_app_broadcast' ? 'ALL' : 'ADMIN',
            title,
            message,
            type: tpl?.type || 'system',
            isRead: false,
            timestamp: new Date().toISOString(),
          },
          ...store.notifications,
        ].slice(0, 200);
      } else if (rule.channel === 'webhook' && rule.webhookUrl && isSafeWebhookUrl(rule.webhookUrl)) {
        fetch(rule.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event: triggerEvent, title, message, timestamp: new Date().toISOString() }),
        }).catch(() => {
          // Non-fatal webhook delivery
        });
      }
    }
  }

  // Public payload — strictly safe published configuration only
  app.get('/api/studio/public', async (req: StudioAuthedRequest, res: Response) => {
    const session = await resolveSession(req);
    const isStaff =
      session?.authUser?.role === 'super_admin' ||
      session?.authUser?.role === 'president' ||
      session?.authUser?.role === 'secretary' ||
      session?.authUser?.role === 'admin';
    const isSignedIn = Boolean(session?.authUser);

    const visibleCollections = studioState.published.customCollections.filter((col) => {
      if (col.visibility === 'public') return true;
      if (col.visibility === 'donors') return isSignedIn;
      return isStaff;
    });
    const visibleCollectionIds = new Set(visibleCollections.map((c) => c.id));

    return res.json({
      published: {
        ...studioState.published,
        customPages: studioState.published.customPages.filter((p) => {
          if (!p.isPublished) return false;
          if (p.visibility === 'public') return true;
          if (p.visibility === 'donors') return isSignedIn;
          return isStaff;
        }),
        customCollections: visibleCollections,
      },
      publishedVersionNumber: studioState.publishedVersionNumber,
      collectionItems: studioState.collectionItems.filter((item) =>
        visibleCollectionIds.has(item.collectionId)
      ),
    });
  });

  // Public form submission route
  app.post(
    '/api/studio/forms/:formId/submit',
    publicActionLimiter,
    async (req: StudioAuthedRequest, res: Response) => {
      const formId = cleanStr(req.params.formId, 80);
      const form = studioState.published.customForms.find(
        (f) => f.id === formId || f.slug === formId
      );
      if (!form || !form.isActive) {
        return res.status(404).json({ error: 'This form is not currently accepting submissions.' });
      }
      const session = await resolveSession(req);
      if (form.accessMode === 'signed_in' && !session?.authUser) {
        return res.status(401).json({ error: 'Please sign in to submit this form.' });
      }

      const rawData = req.body?.data && typeof req.body.data === 'object' ? req.body.data : {};
      const cleanedData: Record<string, any> = {};
      for (const field of form.fields) {
        if (field.type === 'section_header') continue;
        const val = (rawData as Record<string, any>)[field.id];
        if (field.required) {
          const empty =
            val === undefined ||
            val === null ||
            val === false ||
            (typeof val === 'string' && !val.trim()) ||
            (Array.isArray(val) && val.length === 0);
          if (empty) {
            return res.status(400).json({ error: `Please complete "${field.label}".` });
          }
        }
        if (typeof val === 'string') cleanedData[field.id] = val.trim().slice(0, 1500);
        else if (typeof val === 'boolean' || typeof val === 'number') cleanedData[field.id] = val;
        else if (Array.isArray(val)) {
          cleanedData[field.id] = val.slice(0, 20).map((v) => cleanStr(v, 100));
        }
      }

      const submitter =
        session?.authUser?.email ||
        cleanStr(
          Object.values(cleanedData).find((v) => typeof v === 'string' && v.trim().length > 0),
          120
        ) ||
        'Anonymous Visitor';

      const submission: FormSubmission = {
        id: makeStudioId('sub'),
        formId: form.id,
        formTitle: form.title,
        submittedById: session?.authUser?.donorId,
        submittedByEmail: session?.authUser?.email,
        status: 'new',
        data: cleanedData,
        createdAt: new Date().toISOString(),
      };

      studioState.submissions = [submission, ...studioState.submissions].slice(0, 1000);
      await fireAutomationRules(
        'form_submitted',
        { form_title: form.title, submitter },
        form.id
      );
      persistStudioState();

      return res.status(201).json({
        ok: true,
        submissionId: submission.id,
        confirmationMessage: form.confirmationMessage,
      });
    }
  );

  // Full Studio state for Super Admin or delegated Sub-Admins
  app.get('/api/studio/state', requireAuth, requireStudioAnyView, (req: StudioAuthedRequest, res: Response) => {
    const actor = req.authUser!;
    const myPermissions = PERMISSION_MODULES.reduce((acc, mod) => {
      acc[mod.key] = {
        view: hasPermission(actor, mod.key, 'view'),
        create: hasPermission(actor, mod.key, 'create'),
        edit: hasPermission(actor, mod.key, 'edit'),
        delete: hasPermission(actor, mod.key, 'delete'),
        publish: hasPermission(actor, mod.key, 'publish'),
      };
      return acc;
    }, {} as Record<PermissionModuleKey, PermissionActions>);

    return res.json({
      studio: studioState,
      myPermissions,
    });
  });

  // Save draft workspace
  app.put(
    '/api/studio/draft',
    express.json({ limit: '6mb' }),
    requireAuth,
    requireStudioAnyView,
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const before = studioState.draft;
      const sanitized = sanitizeBundle(req.body?.draft ?? req.body, before);
      studioState.draft = sanitized;
      studioState.draftUpdatedAt = new Date().toISOString();
      studioState.draftUpdatedBy = actor.email;
      studioState.hasUnpublishedChanges =
        JSON.stringify(studioState.draft) !== JSON.stringify(studioState.published);

      const summary = summarizeBundleDiff(before, sanitized);
      recordDiff(actor, 'save_studio_draft', 'studio_draft', 'global', summary, null, null);
      persistStudioState();

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'save_studio_draft', 'studio_draft', 'global', {
        summary,
      });

      return res.json({ studio: studioState });
    }
  );

  // Publish draft to live website & create immutable version snapshot
  app.post(
    '/api/studio/publish',
    express.json({ limit: '6mb' }),
    requireAuth,
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      if (
        actor.role !== 'super_admin' &&
        !hasPermission(actor, 'pages', 'publish') &&
        !hasPermission(actor, 'navigation', 'publish') &&
        !hasPermission(actor, 'feature_flags', 'publish') &&
        !hasPermission(actor, 'forms', 'publish') &&
        !hasPermission(actor, 'directories', 'publish') &&
        !hasPermission(actor, 'campaigns', 'publish')
      ) {
        return res.status(403).json({ error: 'You do not have publish permission.' });
      }

      if (req.body?.draft) {
        studioState.draft = sanitizeBundle(req.body.draft, studioState.draft);
      }

      const prevPublished = studioState.published;
      const nextPublished = structuredClone(studioState.draft);
      const nextVersionNum = studioState.publishedVersionNumber + 1;
      const summary = summarizeBundleDiff(prevPublished, nextPublished);
      const note = cleanStr(req.body?.note, 180) || summary;

      const snapshot: StudioVersionSnapshot = {
        id: makeStudioId('ver'),
        versionNumber: nextVersionNum,
        note,
        authorEmail: actor.email,
        createdAt: new Date().toISOString(),
        summary,
        bundle: structuredClone(nextPublished),
      };

      studioState.published = nextPublished;
      studioState.publishedVersionNumber = nextVersionNum;
      studioState.hasUnpublishedChanges = false;
      studioState.draftUpdatedAt = snapshot.createdAt;
      studioState.draftUpdatedBy = actor.email;
      studioState.versions = [snapshot, ...studioState.versions].slice(0, 50);

      recordDiff(
        actor,
        'publish_studio_version',
        'cms_versions',
        snapshot.id,
        `Published v${nextVersionNum}: ${note}`,
        { version: nextVersionNum - 1 },
        { version: nextVersionNum, summary }
      );
      persistStudioState();

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'publish_studio_version', 'cms_versions', snapshot.id, {
        versionNumber: nextVersionNum,
        note,
      });

      return res.json({ studio: studioState, version: snapshot });
    }
  );

  // Roll back to an earlier version (creates a new version so rollback is reversible)
  app.post(
    '/api/studio/versions/:versionId/rollback',
    requireAuth,
    requireStudioPermission('versions', 'publish'),
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const versionId = cleanStr(req.params.versionId, 80);
      const target = studioState.versions.find((v) => v.id === versionId);
      if (!target) return res.status(404).json({ error: 'Version snapshot not found.' });

      const prevVersion = studioState.publishedVersionNumber;
      const nextVersionNum = prevVersion + 1;
      const restoredBundle = sanitizeBundle(target.bundle, createDefaultStudioFullState().draft);

      const snapshot: StudioVersionSnapshot = {
        id: makeStudioId('ver'),
        versionNumber: nextVersionNum,
        note: `Rolled back to v${target.versionNumber}`,
        authorEmail: actor.email,
        createdAt: new Date().toISOString(),
        summary: `Restored snapshot from v${target.versionNumber} (${target.note})`,
        bundle: structuredClone(restoredBundle),
      };

      studioState.draft = structuredClone(restoredBundle);
      studioState.published = structuredClone(restoredBundle);
      studioState.publishedVersionNumber = nextVersionNum;
      studioState.hasUnpublishedChanges = false;
      studioState.draftUpdatedAt = snapshot.createdAt;
      studioState.draftUpdatedBy = actor.email;
      studioState.versions = [snapshot, ...studioState.versions].slice(0, 50);

      recordDiff(
        actor,
        'rollback_studio_version',
        'cms_versions',
        snapshot.id,
        `Rolled back from v${prevVersion} to v${target.versionNumber}`,
        { version: prevVersion },
        { version: nextVersionNum, restoredFrom: target.versionNumber }
      );
      persistStudioState();

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'rollback_studio_version', 'cms_versions', snapshot.id, {
        restoredFromVersion: target.versionNumber,
      });

      return res.json({ studio: studioState, version: snapshot });
    }
  );

  // Universal CREATE across all 8 core database tables
  app.post(
    '/api/super-admin/records/:table',
    requireAuth,
    requireStudioPermission('data_crud', 'create'),
    async (req: StudioAuthedRequest, res: Response) => {
      const table = cleanStr(req.params.table, 40) as CrudTableName;
      if (!allowedCrudTables.has(table)) {
        return res.status(400).json({ error: 'Unsupported table name.' });
      }
      const actor = req.authUser!;
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, any>;
      const store = getMemoryStore();
      const now = new Date().toISOString();
      const id = makeStudioId(table.slice(0, 4));
      let createdRecord: Record<string, any> | null = null;

      if (table === 'donors') {
        const fullName = cleanStr(body.fullName, 120);
        const bloodGroup = VALID_BLOOD_GROUPS.has(body.bloodGroup) ? (body.bloodGroup as BloodGroup) : 'O+';
        if (!fullName) return res.status(400).json({ error: 'Full name is required.' });
        const donor: Donor = {
          id,
          userId: id,
          fullName,
          bloodGroup,
          batch: cleanStr(body.batch, 80) || 'SZMC',
          districtArea: cleanStr(body.districtArea, 120) || 'Bogura',
          avatarUrl: '',
          phoneNumber: cleanStr(body.phoneNumber, 30) || '+880 1700-000000',
          email: cleanStr(body.email, 140) || `${id}@sondhani.local`,
          donationCount: Math.max(0, Number(body.donationCount) || 0),
          certificatesCount: 0,
          availabilityStatus:
            body.availabilityStatus === 'ineligible' || body.availabilityStatus === 'inactive'
              ? body.availabilityStatus
              : 'available',
          estimatedNextEligibility: now.slice(0, 10),
          privacyLevel: 'limited',
          contactPreference: 'allow_request',
          achievements: [],
          isVerifiedDonor: Boolean(body.isVerifiedDonor),
          joinedDate: now.slice(0, 10),
          role: 'donor',
          accountStatus: 'active',
        };
        store.donors = [donor, ...store.donors];
        createdRecord = donor;
      } else if (table === 'blood_requests') {
        const bloodGroup = VALID_BLOOD_GROUPS.has(body.bloodGroup) ? (body.bloodGroup as BloodGroup) : 'O+';
        const hospitalLocation = cleanStr(body.hospitalLocation, 180) || 'SZMC Hospital';
        const reqItem: BloodRequest = {
          id,
          requesterName: cleanStr(body.patientName || body.requesterName, 120) || actor.fullName,
          contactPhone: cleanStr(body.contactPhone, 30) || '+880 1700-000000',
          bloodGroup,
          unitsRequired: Math.max(1, Math.min(20, Number(body.unitsRequired) || 1)),
          hospitalLocation,
          requiredDate: cleanStr(body.requiredDate, 30) || now.slice(0, 10),
          requiredTime: cleanStr(body.requiredTime, 30) || 'ASAP',
          urgency:
            body.urgency === 'critical' || body.urgency === 'urgent' ? body.urgency : 'normal',
          additionalInfo: cleanStr(body.notes, 400),
          status:
            body.status === 'verified' ||
            body.status === 'active' ||
            body.status === 'partially_fulfilled' ||
            body.status === 'fulfilled' ||
            body.status === 'rejected' ||
            body.status === 'expired'
              ? body.status
              : 'pending',
          createdAt: now,
          responsesCount: 0,
        };
        store.requests = [reqItem, ...store.requests];
        createdRecord = reqItem;
      } else if (table === 'donation_records') {
        const donorId = cleanStr(body.donorId, 80) || store.donors[0]?.id || 'unknown';
        const bloodGroup = VALID_BLOOD_GROUPS.has(body.bloodGroup) ? (body.bloodGroup as BloodGroup) : 'O+';
        const recItem: DonationRecord = {
          id,
          donorId,
          donationNumber: Math.max(1, store.donationRecords.filter((d) => d.donorId === donorId).length + 1),
          bloodGroup,
          date: cleanStr(body.date, 30) || now.slice(0, 10),
          location: cleanStr(body.location, 180) || 'SZMC Hospital',
          status:
            body.status === 'verified' || body.status === 'approved'
              ? 'verified'
              : body.status === 'rejected'
                ? 'rejected'
                : 'pending',
          verificationNotes: cleanStr(body.verificationNotes, 300),
        };
        store.donationRecords = [recItem, ...store.donationRecords];
        createdRecord = recItem;
      } else if (table === 'certificates') {
        const cert: Certificate = {
          id,
          donorId: cleanStr(body.donorId, 80) || store.donors[0]?.id || 'unknown',
          donorName: cleanStr(body.donorName, 120) || 'Donor',
          achievementName: cleanStr(body.achievementName, 80) || 'Certificate of Honour',
          verifiedDonationCount: Math.max(1, Number(body.verifiedDonationCount) || 1),
          issueDate: cleanStr(body.issuedDate || body.issueDate, 30) || now.slice(0, 10),
          authorizedSigner: cleanStr(body.authorizedSigner, 100) || actor.fullName,
          qrCodeUrl: `/?cert=${encodeURIComponent(id)}`,
        };
        store.certificates = [cert, ...store.certificates];
        createdRecord = cert;
      } else if (table === 'community_posts') {
        const content = cleanStr(body.content, 1500);
        if (!content) return res.status(400).json({ error: 'Post content is required.' });
        const post: CommunityPost = {
          id,
          authorId: actor.donorId,
          authorName: cleanStr(body.authorName, 120) || actor.fullName,
          authorBatch: cleanStr(body.authorBatch, 60) || 'SZMC',
          authorBloodGroup: VALID_BLOOD_GROUPS.has(body.authorBloodGroup) ? (body.authorBloodGroup as BloodGroup) : 'O+',
          authorAvatar: '',
          postType: body.type === 'announcement' || body.type === 'achievement' ? body.type : 'story',
          content,
          likesCount: 0,
          comments: [],
          timestamp: now,
          createdAt: now,
        };
        store.posts = [post, ...store.posts];
        createdRecord = post;
      } else if (table === 'donation_camps') {
        const name = cleanStr(body.name, 140);
        if (!name) return res.status(400).json({ error: 'Camp name is required.' });
        const camp: DonationCamp = {
          id,
          name,
          date: cleanStr(body.date, 30) || now.slice(0, 10),
          time: cleanStr(body.time, 40) || '09:00 AM',
          location: cleanStr(body.location, 180) || 'SZMC Campus',
          organizer: cleanStr(body.organizer, 120) || 'Sondhani SZMC Unit',
          description: cleanStr(body.description, 400),
          status:
            body.status === 'live' || body.status === 'completed' ? body.status : 'upcoming',
          registeredDonorsCount: 0,
        };
        store.camps = [camp, ...store.camps];
        createdRecord = camp;
      } else if (table === 'notices') {
        const title = cleanStr(body.title, 140);
        const message = cleanStr(body.message, 600);
        if (!title || !message) return res.status(400).json({ error: 'Title and message are required.' });
        const notice: Notice = {
          id,
          title,
          message,
          severity:
            body.severity === 'urgent' || body.severity === 'critical'
              ? body.severity
              : 'info',
          isActive: body.isActive !== false,
          showBanner: Boolean(body.showBanner),
          pushNotification: false,
          createdBy: actor.email,
          createdByRole: actor.role,
          createdAt: now,
        };
        store.notices = [notice, ...store.notices];
        createdRecord = notice;
      } else if (table === 'notifications') {
        const title = cleanStr(body.title, 140);
        const message = cleanStr(body.message, 500);
        if (!title || !message) return res.status(400).json({ error: 'Title and message are required.' });
        const notif: InternalNotification = {
          id,
          userId: cleanStr(body.userId, 80) || 'ALL',
          title,
          message,
          type: body.type === 'emergency' || body.type === 'notice' ? body.type : 'system',
          isRead: false,
          timestamp: now,
        };
        store.notifications = [notif, ...store.notifications];
        createdRecord = notif;
      }

      recordDiff(actor, 'create_record', table, id, `Created record in ${table}`, null, createdRecord);
      persistStudioState();

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'create_record', table, id, { created: true });

      return res.status(201).json({ ok: true, record: createdRecord });
    }
  );

  // Soft-delete helper for core records -> Recycle Bin
  function moveCoreRecordToRecycleBin(
    table: CrudTableName,
    id: string,
    actor: AuthUser,
    reason?: string
  ): RecycleBinEntry | null {
    const store = getMemoryStore();
    let found: any = null;
    if (table === 'donors') {
      found = store.donors.find((x) => x.id === id);
      if (found) store.donors = store.donors.filter((x) => x.id !== id);
    } else if (table === 'blood_requests') {
      found = store.requests.find((x) => x.id === id);
      if (found) store.requests = store.requests.filter((x) => x.id !== id);
    } else if (table === 'donation_records') {
      found = store.donationRecords.find((x) => x.id === id);
      if (found) store.donationRecords = store.donationRecords.filter((x) => x.id !== id);
    } else if (table === 'certificates') {
      found = store.certificates.find((x) => x.id === id);
      if (found) store.certificates = store.certificates.filter((x) => x.id !== id);
    } else if (table === 'community_posts') {
      found = store.posts.find((x) => x.id === id);
      if (found) store.posts = store.posts.filter((x) => x.id !== id);
    } else if (table === 'donation_camps') {
      found = store.camps.find((x) => x.id === id);
      if (found) store.camps = store.camps.filter((x) => x.id !== id);
    } else if (table === 'notices') {
      found = store.notices.find((x) => x.id === id);
      if (found) store.notices = store.notices.filter((x) => x.id !== id);
    } else if (table === 'notifications') {
      found = store.notifications.find((x) => x.id === id);
      if (found) store.notifications = store.notifications.filter((x) => x.id !== id);
    }
    if (!found) return null;

    const now = new Date();
    const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const label =
      found.fullName || found.title || found.name || found.patientName || found.donorName || id;
    const entry: RecycleBinEntry = {
      id: makeStudioId('bin'),
      entityType: 'record',
      entityTable: table,
      entityId: id,
      label: String(label).slice(0, 120),
      snapshot: structuredClone(found),
      deletedAt: now.toISOString(),
      deletedBy: actor.email,
      reason: cleanStr(reason, 200) || undefined,
      expiresAt: expires.toISOString(),
    };
    studioState.recycleBin = [entry, ...studioState.recycleBin].slice(0, 500);
    return entry;
  }

  app.post(
    '/api/studio/recycle-bin/soft-delete',
    requireAuth,
    requireStudioPermission('data_crud', 'delete'),
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const table = cleanStr(req.body?.table, 40) as CrudTableName;
      const id = cleanStr(req.body?.id, 80);
      const reason = cleanStr(req.body?.reason, 200);
      if (!allowedCrudTables.has(table) || !id) {
        return res.status(400).json({ error: 'Invalid table or ID.' });
      }
      if (table === 'donors' && id === actor.donorId) {
        return res.status(400).json({ error: 'Cannot delete your own active account.' });
      }

      const entry = moveCoreRecordToRecycleBin(table, id, actor, reason);
      if (!entry) return res.status(404).json({ error: 'Record not found.' });

      recordDiff(actor, 'soft_delete', table, id, `Moved "${entry.label}" to Recycle Bin`, entry.snapshot, null);
      persistStudioState();

      const supabase = await getOperationalSupabase();
      await recordAdminAudit(supabase, actor, 'soft_delete_to_recycle_bin', table, id, {
        label: entry.label,
      });
      return res.json({ ok: true, entry, studio: studioState });
    }
  );

  // Bulk operations for core tables
  app.post(
    '/api/studio/records/:table/bulk',
    requireAuth,
    requireStudioPermission('data_crud', 'edit'),
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const table = cleanStr(req.params.table, 40) as CrudTableName;
      const action = cleanStr(req.body?.action, 40);
      const ids = Array.isArray(req.body?.ids)
        ? req.body.ids.slice(0, 100).map((x: any) => cleanStr(x, 80)).filter(Boolean)
        : [];
      if (!allowedCrudTables.has(table) || ids.length === 0) {
        return res.status(400).json({ error: 'Select at least one record.' });
      }
      if (!req.body?.confirmBulk) {
        return res.status(400).json({ error: 'Two-step bulk confirmation required.' });
      }

      let affected = 0;
      if (action === 'soft_delete') {
        if (!hasPermission(actor, 'data_crud', 'delete')) {
          return res.status(403).json({ error: 'Delete permission required for bulk delete.' });
        }
        for (const id of ids) {
          if (table === 'donors' && id === actor.donorId) continue;
          if (moveCoreRecordToRecycleBin(table, id, actor, 'Bulk delete')) affected += 1;
        }
      } else {
        const store = getMemoryStore();
        const statusValue = cleanStr(req.body?.value, 40);
        const idSet = new Set(ids);
        if (table === 'blood_requests' && statusValue) {
          store.requests = store.requests.map((r) => {
            if (!idSet.has(r.id)) return r;
            affected += 1;
            return { ...r, status: statusValue as any };
          });
        } else if (table === 'notices' && (action === 'activate' || action === 'deactivate')) {
          store.notices = store.notices.map((n) => {
            if (!idSet.has(n.id)) return n;
            affected += 1;
            return { ...n, isActive: action === 'activate' };
          });
        } else if (table === 'donors' && statusValue) {
          store.donors = store.donors.map((d) => {
            if (!idSet.has(d.id)) return d;
            affected += 1;
            return { ...d, availabilityStatus: statusValue as any };
          });
        }
      }

      recordDiff(
        actor,
        `bulk_${action}`,
        table,
        `${affected}-records`,
        `Bulk ${action} applied to ${affected} record(s) in ${table}`
      );
      persistStudioState();

      return res.json({ ok: true, affected, studio: studioState });
    }
  );

  // Recycle Bin restore
  app.post(
    '/api/studio/recycle-bin/:id/restore',
    requireAuth,
    requireStudioPermission('recycle_bin', 'edit'),
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const binId = cleanStr(req.params.id, 80);
      const entry = studioState.recycleBin.find((b) => b.id === binId);
      if (!entry) return res.status(404).json({ error: 'Recycle Bin entry not found.' });

      const store = getMemoryStore();
      if (entry.entityType === 'record') {
        const snap = structuredClone(entry.snapshot);
        if (entry.entityTable === 'donors') store.donors = [snap as Donor, ...store.donors];
        else if (entry.entityTable === 'blood_requests') store.requests = [snap as BloodRequest, ...store.requests];
        else if (entry.entityTable === 'donation_records') store.donationRecords = [snap as DonationRecord, ...store.donationRecords];
        else if (entry.entityTable === 'certificates') store.certificates = [snap as Certificate, ...store.certificates];
        else if (entry.entityTable === 'community_posts') store.posts = [snap as CommunityPost, ...store.posts];
        else if (entry.entityTable === 'donation_camps') store.camps = [snap as DonationCamp, ...store.camps];
        else if (entry.entityTable === 'notices') store.notices = [snap as Notice, ...store.notices];
        else if (entry.entityTable === 'notifications') store.notifications = [snap as InternalNotification, ...store.notifications];
      } else if (entry.entityType === 'submission') {
        studioState.submissions = [entry.snapshot as FormSubmission, ...studioState.submissions];
      } else if (entry.entityType === 'collection_item') {
        studioState.collectionItems = [entry.snapshot as CollectionItem, ...studioState.collectionItems];
      }

      studioState.recycleBin = studioState.recycleBin.filter((b) => b.id !== binId);
      recordDiff(actor, 'restore_from_recycle_bin', entry.entityTable, entry.entityId, `Restored "${entry.label}"`);
      persistStudioState();

      return res.json({ ok: true, restored: entry, studio: studioState });
    }
  );

  // Permanent delete from Recycle Bin (two-step required)
  app.delete(
    '/api/studio/recycle-bin/:id',
    requireAuth,
    requireStudioPermission('recycle_bin', 'delete'),
    async (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      if (req.body?.confirmPermanent !== true && req.query?.confirmPermanent !== 'true') {
        return res.status(400).json({ error: 'Two-step permanent delete confirmation required.' });
      }
      const binId = cleanStr(req.params.id, 80);
      const entry = studioState.recycleBin.find((b) => b.id === binId);
      if (!entry) return res.status(404).json({ error: 'Entry not found.' });

      studioState.recycleBin = studioState.recycleBin.filter((b) => b.id !== binId);
      recordDiff(actor, 'permanent_delete', entry.entityTable, entry.entityId, `Permanently deleted "${entry.label}"`);
      persistStudioState();
      return res.json({ ok: true, studio: studioState });
    }
  );

  // Form submissions inbox
  app.patch(
    '/api/studio/submissions/:id',
    requireAuth,
    requireStudioPermission('forms', 'edit'),
    (req: StudioAuthedRequest, res: Response) => {
      const id = cleanStr(req.params.id, 80);
      let updated: FormSubmission | null = null;
      studioState.submissions = studioState.submissions.map((s) => {
        if (s.id !== id) return s;
        updated = {
          ...s,
          status: VALID_SUBMISSION_STATUSES.has(req.body?.status) ? req.body.status : s.status,
          internalNotes:
            req.body?.internalNotes !== undefined
              ? cleanStr(req.body.internalNotes, 1000)
              : s.internalNotes,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      });
      if (!updated) return res.status(404).json({ error: 'Submission not found.' });
      persistStudioState();
      return res.json({ ok: true, submission: updated, studio: studioState });
    }
  );

  app.delete(
    '/api/studio/submissions/:id',
    requireAuth,
    requireStudioPermission('forms', 'delete'),
    (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const id = cleanStr(req.params.id, 80);
      const target = studioState.submissions.find((s) => s.id === id);
      if (!target) return res.status(404).json({ error: 'Submission not found.' });
      studioState.submissions = studioState.submissions.filter((s) => s.id !== id);
      const now = new Date();
      studioState.recycleBin = [
        {
          id: makeStudioId('bin'),
          entityType: 'submission' as const,
          entityTable: 'form_submissions',
          entityId: id,
          label: `${target.formTitle} submission`,
          snapshot: structuredClone(target),
          deletedAt: now.toISOString(),
          deletedBy: actor.email,
          expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        ...studioState.recycleBin,
      ].slice(0, 500);
      persistStudioState();
      return res.json({ ok: true, studio: studioState });
    }
  );

  // Custom directory / collection items CRUD + bulk CSV import
  app.post(
    '/api/studio/collections/:collectionId/items',
    requireAuth,
    requireStudioPermission('directories', 'create'),
    (req: StudioAuthedRequest, res: Response) => {
      const collectionId = cleanStr(req.params.collectionId, 80);
      const itemData = req.body?.data && typeof req.body.data === 'object' ? req.body.data : {};
      const item: CollectionItem = {
        id: makeStudioId('ci'),
        collectionId,
        orderIndex: studioState.collectionItems.filter((i) => i.collectionId === collectionId).length,
        data: itemData,
        createdAt: new Date().toISOString(),
      };
      studioState.collectionItems = [item, ...studioState.collectionItems];
      persistStudioState();
      return res.status(201).json({ ok: true, item, studio: studioState });
    }
  );

  app.patch(
    '/api/studio/collections/:collectionId/items/:itemId',
    requireAuth,
    requireStudioPermission('directories', 'edit'),
    (req: StudioAuthedRequest, res: Response) => {
      const itemId = cleanStr(req.params.itemId, 80);
      let updated: CollectionItem | null = null;
      studioState.collectionItems = studioState.collectionItems.map((i) => {
        if (i.id !== itemId) return i;
        updated = {
          ...i,
          data: req.body?.data && typeof req.body.data === 'object' ? req.body.data : i.data,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      });
      if (!updated) return res.status(404).json({ error: 'Item not found.' });
      persistStudioState();
      return res.json({ ok: true, item: updated, studio: studioState });
    }
  );

  app.delete(
    '/api/studio/collections/:collectionId/items/:itemId',
    requireAuth,
    requireStudioPermission('directories', 'delete'),
    (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const itemId = cleanStr(req.params.itemId, 80);
      const target = studioState.collectionItems.find((i) => i.id === itemId);
      if (!target) return res.status(404).json({ error: 'Item not found.' });
      studioState.collectionItems = studioState.collectionItems.filter((i) => i.id !== itemId);
      const now = new Date();
      studioState.recycleBin = [
        {
          id: makeStudioId('bin'),
          entityType: 'collection_item' as const,
          entityTable: 'collection_items',
          entityId: itemId,
          label: String(Object.values(target.data)[0] || itemId).slice(0, 100),
          snapshot: structuredClone(target),
          deletedAt: now.toISOString(),
          deletedBy: actor.email,
          expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        },
        ...studioState.recycleBin,
      ].slice(0, 500);
      persistStudioState();
      return res.json({ ok: true, studio: studioState });
    }
  );

  app.post(
    '/api/studio/collections/:collectionId/import',
    requireAuth,
    requireStudioPermission('directories', 'create'),
    (req: StudioAuthedRequest, res: Response) => {
      const collectionId = cleanStr(req.params.collectionId, 80);
      const rows = Array.isArray(req.body?.rows) ? req.body.rows.slice(0, 500) : [];
      const baseIndex = studioState.collectionItems.filter((i) => i.collectionId === collectionId).length;
      const newItems: CollectionItem[] = rows
        .filter((r: any) => r && typeof r === 'object')
        .map((r: Record<string, any>, idx: number) => ({
          id: makeStudioId('ci'),
          collectionId,
          orderIndex: baseIndex + idx,
          data: r,
          createdAt: new Date().toISOString(),
        }));
      studioState.collectionItems = [...newItems, ...studioState.collectionItems];
      persistStudioState();
      return res.status(201).json({ ok: true, importedCount: newItems.length, studio: studioState });
    }
  );

  // Media library
  app.post(
    '/api/studio/media',
    requireAuth,
    requireStudioPermission('media', 'create'),
    (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      const safeUrl = sanitizeSafeUrl(req.body?.url);
      if (!safeUrl) return res.status(400).json({ error: 'Valid safe image URL is required.' });
      const asset: MediaAssetItem = {
        id: makeStudioId('med'),
        name: cleanStr(req.body?.name, 120) || 'Uploaded Asset',
        url: safeUrl,
        mimeType: cleanStr(req.body?.mimeType, 60) || 'image/jpeg',
        sizeBytes: Math.max(0, Number(req.body?.sizeBytes) || 0),
        tags: Array.isArray(req.body?.tags)
          ? req.body.tags.slice(0, 10).map((t: any) => cleanStr(t, 30)).filter(Boolean)
          : [],
        uploadedBy: actor.email,
        uploadedAt: new Date().toISOString(),
      };
      studioState.mediaAssets = [asset, ...studioState.mediaAssets].slice(0, 400);
      persistStudioState();
      return res.status(201).json({ ok: true, asset, studio: studioState });
    }
  );

  app.delete(
    '/api/studio/media/:id',
    requireAuth,
    requireStudioPermission('media', 'delete'),
    (req: StudioAuthedRequest, res: Response) => {
      const id = cleanStr(req.params.id, 80);
      studioState.mediaAssets = studioState.mediaAssets.filter((m) => m.id !== id);
      persistStudioState();
      return res.json({ ok: true, studio: studioState });
    }
  );

  // Sub-Admin permission profiles & assignments (strictly Super Admin only!)
  app.put('/api/studio/permissions', requireAuth, (req: StudioAuthedRequest, res: Response) => {
    const actor = req.authUser!;
    if (actor.role !== 'super_admin') {
      return res.status(403).json({ error: 'Only Super Admin can edit permission profiles.' });
    }
    const before = {
      profiles: studioState.permissionProfiles.length,
      assignments: studioState.userPermissionAssignments.length,
    };
    if (Array.isArray(req.body?.permissionProfiles)) {
      studioState.permissionProfiles = req.body.permissionProfiles
        .slice(0, 30)
        .map((p: AdminPermissionProfile) => ({
          id: cleanStr(p?.id, 80) || makeStudioId('profile'),
          name: cleanStr(p?.name, 80) || 'Custom Role',
          description: cleanStr(p?.description, 240),
          matrix: p?.matrix || {},
          updatedAt: new Date().toISOString(),
        }));
    }
    if (Array.isArray(req.body?.userPermissionAssignments)) {
      studioState.userPermissionAssignments = req.body.userPermissionAssignments
        .slice(0, 200)
        .map((a: any) => ({
          donorId: cleanStr(a?.donorId, 80),
          profileId: cleanStr(a?.profileId, 80),
          assignedBy: actor.email,
          assignedAt: cleanStr(a?.assignedAt, 40) || new Date().toISOString(),
        }))
        .filter((a: any) => a.donorId && a.profileId);
    }
    recordDiff(actor, 'update_sub_admin_permissions', 'admin_permission_profiles', 'global', 'Updated sub-admin permission matrix', before, {
      profiles: studioState.permissionProfiles.length,
      assignments: studioState.userPermissionAssignments.length,
    });
    persistStudioState();
    return res.json({ ok: true, studio: studioState });
  });

  // Test an automation rule safely
  app.post(
    '/api/studio/automations/test',
    requireAuth,
    requireStudioPermission('automations', 'edit'),
    async (req: StudioAuthedRequest, res: Response) => {
      const ruleId = cleanStr(req.body?.ruleId, 80);
      const rule = studioState.draft.automationRules.find((r) => r.id === ruleId);
      if (!rule) return res.status(404).json({ error: 'Automation rule not found.' });
      await fireAutomationRules(rule.triggerEvent, {
        donor_name: req.authUser!.fullName,
        blood_group: 'O+',
        hospital: 'SZMC Hospital (Test)',
        units: '2',
        form_title: 'Test Form',
        submitter: req.authUser!.email,
      });
      persistStudioState();
      return res.json({ ok: true, message: `Test alert sent via ${rule.channel}.` });
    }
  );

  // Full-site JSON backup export
  app.get(
    '/api/studio/backup/export',
    requireAuth,
    requireStudioPermission('backups', 'view'),
    (_req: StudioAuthedRequest, res: Response) => {
      const store = getMemoryStore();
      const payload = {
        format: 'sondhani-studio-backup',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        siteSettings: store.siteSettings,
        siteContent: store.siteContent,
        studio: {
          draft: studioState.draft,
          published: studioState.published,
          collectionItems: studioState.collectionItems,
          permissionProfiles: studioState.permissionProfiles,
          mediaAssets: studioState.mediaAssets,
        },
      };
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="sondhani-backup-${Date.now()}.json"`);
      return res.send(JSON.stringify(payload, null, 2));
    }
  );

  // Backup dry-run validation
  app.post(
    '/api/studio/backup/validate',
    express.json({ limit: '10mb' }),
    requireAuth,
    requireStudioPermission('backups', 'view'),
    (req: StudioAuthedRequest, res: Response) => {
      const backup = req.body?.backup;
      if (!backup || typeof backup !== 'object' || backup.format !== 'sondhani-studio-backup') {
        return res.status(400).json({
          valid: false,
          error: 'Unrecognized backup file format. Expected a Sondhani Studio JSON backup.',
        });
      }
      const draft = backup.studio?.draft ?? backup.studio?.published;
      if (!draft || typeof draft !== 'object') {
        return res.status(400).json({ valid: false, error: 'Backup is missing studio configuration.' });
      }
      return res.json({
        valid: true,
        exportedAt: backup.exportedAt || 'Unknown',
        summary: {
          pages: Array.isArray(draft.customPages) ? draft.customPages.length : 0,
          forms: Array.isArray(draft.customForms) ? draft.customForms.length : 0,
          directories: Array.isArray(draft.customCollections) ? draft.customCollections.length : 0,
          directoryItems: Array.isArray(backup.studio?.collectionItems)
            ? backup.studio.collectionItems.length
            : 0,
          campaigns: Array.isArray(draft.scheduledCampaigns) ? draft.scheduledCampaigns.length : 0,
          featureFlags: Array.isArray(draft.featureFlags) ? draft.featureFlags.length : 0,
        },
      });
    }
  );

  // Apply backup restore (two-step confirmation required)
  app.post(
    '/api/studio/backup/import',
    express.json({ limit: '10mb' }),
    requireAuth,
    requireStudioPermission('backups', 'publish'),
    (req: StudioAuthedRequest, res: Response) => {
      const actor = req.authUser!;
      if (!req.body?.confirmRestore) {
        return res.status(400).json({ error: 'Two-step backup restore confirmation required.' });
      }
      const backup = req.body?.backup;
      if (!backup || backup.format !== 'sondhani-studio-backup' || !backup.studio) {
        return res.status(400).json({ error: 'Invalid backup payload.' });
      }

      const nextDraft = sanitizeBundle(backup.studio.draft ?? backup.studio.published, studioState.draft);
      const nextPublished = sanitizeBundle(backup.studio.published ?? backup.studio.draft, studioState.published);

      const snapshot: StudioVersionSnapshot = {
        id: makeStudioId('ver'),
        versionNumber: studioState.publishedVersionNumber + 1,
        note: 'Restored from full-site JSON backup',
        authorEmail: actor.email,
        createdAt: new Date().toISOString(),
        summary: summarizeBundleDiff(studioState.published, nextPublished),
        bundle: structuredClone(nextPublished),
      };

      studioState.draft = nextDraft;
      studioState.published = nextPublished;
      studioState.publishedVersionNumber = snapshot.versionNumber;
      studioState.hasUnpublishedChanges = false;
      studioState.versions = [snapshot, ...studioState.versions].slice(0, 50);
      if (Array.isArray(backup.studio.collectionItems)) {
        studioState.collectionItems = backup.studio.collectionItems.slice(0, 2000);
      }
      if (Array.isArray(backup.studio.mediaAssets)) {
        studioState.mediaAssets = backup.studio.mediaAssets.slice(0, 400);
      }
      if (Array.isArray(backup.studio.permissionProfiles) && actor.role === 'super_admin') {
        studioState.permissionProfiles = backup.studio.permissionProfiles.slice(0, 30);
      }

      recordDiff(actor, 'import_site_backup', 'studio_backup', snapshot.id, `Restored backup into v${snapshot.versionNumber}`);
      persistStudioState();

      return res.json({ ok: true, studio: studioState });
    }
  );
}
