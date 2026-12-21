export type StudioModuleKey =
  | 'home'
  | 'find_blood'
  | 'blood_requests'
  | 'camps'
  | 'community'
  | 'leaderboard'
  | 'certificates'
  | 'our_works'
  | 'leadership'
  | 'events_news'
  | 'about'
  | 'contact'
  | 'public_registration'
  | 'donation_campaigns';

export type FeatureMode = 'live' | 'hidden' | 'staff_only' | 'maintenance';

export interface FeatureFlagConfig {
  key: StudioModuleKey;
  label: string;
  description: string;
  mode: FeatureMode;
  maintenanceMessage: string;
  protectedCore?: boolean;
  updatedAt?: string;
}

export type PageBlockType =
  | 'hero'
  | 'rich_text'
  | 'stats_strip'
  | 'card_grid'
  | 'media_split'
  | 'faq_accordion'
  | 'timeline'
  | 'cta_banner'
  | 'embedded_form'
  | 'embedded_directory'
  | 'spacer_divider';

export interface PageBlockItem {
  id: string;
  type: PageBlockType;
  label: string;
  hidden?: boolean;
  spacing?: 'compact' | 'normal' | 'spacious';
  surface?: 'plain' | 'subtle' | 'accent';
  data: Record<string, any>;
}

export type PageVisibility = 'public' | 'donors' | 'staff';

export interface CustomPage {
  id: string;
  slug: string;
  title: string;
  seoTitle?: string;
  seoDescription?: string;
  seoImage?: string;
  visibility: PageVisibility;
  isPublished: boolean;
  blocks: PageBlockItem[];
  updatedAt: string;
  updatedBy?: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  targetType: 'internal_tab' | 'custom_page' | 'external_url';
  targetValue: string;
  visibleTo: 'all' | 'guests' | 'donors' | 'staff';
  openInNewTab?: boolean;
  hidden?: boolean;
}

export interface FooterColumn {
  id: string;
  heading: string;
  links: NavMenuItem[];
}

export interface NavigationConfig {
  headerLinks: NavMenuItem[];
  mobileLinks: NavMenuItem[];
  footerColumns: FooterColumn[];
}

export type FormFieldType =
  | 'short_text'
  | 'long_text'
  | 'email'
  | 'phone'
  | 'number'
  | 'dropdown'
  | 'multi_select'
  | 'radio'
  | 'checkbox'
  | 'date'
  | 'blood_group'
  | 'rating'
  | 'consent'
  | 'section_header';

export interface FormFieldDef {
  id: string;
  type: FormFieldType;
  label: string;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  options?: string[];
}

export interface CustomForm {
  id: string;
  slug: string;
  title: string;
  description: string;
  accessMode: 'public' | 'signed_in';
  submitLabel: string;
  confirmationMessage: string;
  isActive: boolean;
  notifyStaff: boolean;
  fields: FormFieldDef[];
  updatedAt: string;
}

export type SubmissionStatus = 'new' | 'reviewed' | 'approved' | 'archived';

export interface FormSubmission {
  id: string;
  formId: string;
  formTitle: string;
  submittedById?: string;
  submittedByEmail?: string;
  status: SubmissionStatus;
  data: Record<string, any>;
  internalNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export type CollectionFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'tag'
  | 'image'
  | 'phone'
  | 'email'
  | 'url'
  | 'boolean'
  | 'notes';

export interface CollectionFieldDef {
  id: string;
  key: string;
  label: string;
  type: CollectionFieldType;
  searchable?: boolean;
  filterable?: boolean;
  required?: boolean;
  options?: string[];
}

export type CollectionDisplayMode = 'card_grid' | 'table' | 'accordion';

export interface CustomCollection {
  id: string;
  slug: string;
  title: string;
  description: string;
  displayMode: CollectionDisplayMode;
  visibility: 'public' | 'donors' | 'staff';
  primaryFieldKey: string;
  secondaryFieldKey?: string;
  fields: CollectionFieldDef[];
  updatedAt: string;
}

export interface CollectionItem {
  id: string;
  collectionId: string;
  orderIndex: number;
  data: Record<string, any>;
  createdAt: string;
  updatedAt?: string;
}

export type CampaignPlacement = 'banner' | 'slide_in' | 'modal';

export interface ScheduledCampaign {
  id: string;
  title: string;
  message: string;
  ctaLabel?: string;
  ctaTargetType?: 'internal_tab' | 'custom_page' | 'external_url';
  ctaTargetValue?: string;
  placement: CampaignPlacement;
  tone: 'info' | 'urgent' | 'success';
  audience: 'all' | 'guests' | 'donors';
  targetPages: string[];
  startAt?: string;
  endAt?: string;
  dwellSeconds: number;
  frequencyCap: 'always' | 'once_per_session' | 'once_per_day';
  isActive: boolean;
  updatedAt: string;
}

export type AutomationTriggerEvent =
  | 'blood_request_created'
  | 'form_submitted'
  | 'donation_submitted'
  | 'camp_created'
  | 'donor_registered';

export interface NotificationTemplate {
  id: string;
  name: string;
  titleTemplate: string;
  bodyTemplate: string;
  type: 'system' | 'notice' | 'emergency';
  updatedAt: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  triggerEvent: AutomationTriggerEvent;
  enabled: boolean;
  templateId: string;
  channel: 'in_app_broadcast' | 'admin_inbox' | 'webhook';
  targetFormId?: string;
  webhookUrl?: string;
  lastTriggeredAt?: string;
  updatedAt: string;
}

export interface RecycleBinEntry {
  id: string;
  entityType: 'record' | 'page' | 'form' | 'submission' | 'collection' | 'collection_item' | 'campaign' | 'media';
  entityTable: string;
  entityId: string;
  label: string;
  snapshot: Record<string, any>;
  deletedAt: string;
  deletedBy: string;
  reason?: string;
  expiresAt: string;
}

export interface MediaAssetItem {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  tags: string[];
  uploadedBy?: string;
  uploadedAt: string;
}

export type PermissionModuleKey =
  | 'pages'
  | 'navigation'
  | 'feature_flags'
  | 'forms'
  | 'directories'
  | 'campaigns'
  | 'automations'
  | 'data_crud'
  | 'recycle_bin'
  | 'versions'
  | 'media'
  | 'backups'
  | 'audit_logs';

export interface PermissionActions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  publish: boolean;
}

export type PermissionMatrix = Record<PermissionModuleKey, PermissionActions>;

export interface AdminPermissionProfile {
  id: string;
  name: string;
  description: string;
  matrix: PermissionMatrix;
  updatedAt: string;
}

export interface UserPermissionAssignment {
  donorId: string;
  profileId: string;
  assignedBy?: string;
  assignedAt: string;
}

export interface StudioAuditDiff {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetTable: string;
  targetId: string;
  summary: string;
  beforeJson?: Record<string, any> | null;
  afterJson?: Record<string, any> | null;
  createdAt: string;
}

export type HomepageSectionKey =
  | 'hero'
  | 'live_stats'
  | 'blood_groups'
  | 'journey'
  | 'ongoing_projects'
  | 'community'
  | 'leadership'
  | 'events_news'
  | 'notice_board'
  | 'donation_campaigns';

export interface HomepageSectionMeta {
  key: HomepageSectionKey;
  label: string;
  description: string;
  protectedHint?: string;
}

export interface StudioContentBundle {
  customPages: CustomPage[];
  navigation: NavigationConfig;
  featureFlags: FeatureFlagConfig[];
  customForms: CustomForm[];
  customCollections: CustomCollection[];
  scheduledCampaigns: ScheduledCampaign[];
  notificationTemplates: NotificationTemplate[];
  automationRules: AutomationRule[];
  homepageSectionOrder?: string[];
  hiddenHomepageSections?: string[];
  inlineOverrides?: Record<string, string>;
}

export interface StudioVersionSnapshot {
  id: string;
  versionNumber: number;
  note: string;
  authorEmail: string;
  createdAt: string;
  summary: string;
  bundle: StudioContentBundle;
}

export interface StudioFullState {
  draft: StudioContentBundle;
  published: StudioContentBundle;
  hasUnpublishedChanges: boolean;
  publishedVersionNumber: number;
  draftUpdatedAt: string;
  draftUpdatedBy?: string;
  versions: StudioVersionSnapshot[];
  submissions: FormSubmission[];
  collectionItems: CollectionItem[];
  recycleBin: RecycleBinEntry[];
  mediaAssets: MediaAssetItem[];
  permissionProfiles: AdminPermissionProfile[];
  userPermissionAssignments: UserPermissionAssignment[];
  auditDiffs: StudioAuditDiff[];
}

export interface StudioPublicPayload {
  published: StudioContentBundle;
  publishedVersionNumber: number;
  collectionItems: CollectionItem[];
}

export type CrudTableName =
  | 'donors'
  | 'blood_requests'
  | 'donation_records'
  | 'certificates'
  | 'community_posts'
  | 'donation_camps'
  | 'notices'
  | 'notifications';
