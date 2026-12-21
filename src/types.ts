export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type AvailabilityStatus = 'available' | 'ineligible' | 'inactive';

export type PrivacyLevel = 'public' | 'limited' | 'private';

export type ContactPreference = 'allow_request' | 'hide_contact';

export type UrgencyLevel = 'normal' | 'urgent' | 'critical';

export type DonationStatus = 'pending' | 'verified' | 'rejected';

export type RequestStatus = 'pending' | 'verified' | 'active' | 'partially_fulfilled' | 'fulfilled' | 'rejected' | 'expired';

export type UserRole = 'donor' | 'admin' | 'secretary' | 'president' | 'super_admin';

export type AccountStatus = 'active' | 'suspended';

export type NoticeSeverity = 'info' | 'urgent' | 'critical';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  threshold: number;
  rarity: 'common' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'hero' | 'legend';
  icon: string;
  unlockedAt?: string;
}

export interface Certificate {
  id: string;
  donorId: string;
  donorName: string;
  achievementName: string;
  verifiedDonationCount: number;
  issueDate: string;
  authorizedSigner: string;
  qrCodeUrl: string;
}

export interface DonationRecord {
  id: string;
  donorId: string;
  donationNumber: number;
  date: string;
  location: string;
  bloodGroup: BloodGroup;
  status: DonationStatus;
  verifiedBy?: string;
  verifiedDate?: string;
  verificationNotes?: string;
  proofUrl?: string;
}

export interface Donor {
  id: string;
  userId: string;
  authUserId?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  lastSeenAt?: string;
  fullName: string;
  bloodGroup: BloodGroup;
  batch: string;
  districtArea: string;
  avatarUrl: string;
  coverUrl?: string;
  availabilityStatus: AvailabilityStatus;
  lastDonationDate?: string;
  estimatedNextEligibility: string;
  donationCount: number;
  certificatesCount: number;
  privacyLevel: PrivacyLevel;
  contactPreference: ContactPreference;
  phoneNumber: string;
  email: string;
  bio?: string;
  achievements: Achievement[];
  isVerifiedDonor: boolean;
  joinedDate: string;
}

export interface BloodRequest {
  id: string;
  requesterName: string;
  requesterDonorId?: string;
  contactPhone: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  hospitalLocation: string;
  requiredDate: string;
  requiredTime: string;
  urgency: UrgencyLevel;
  additionalInfo?: string;
  status: RequestStatus;
  verifiedBy?: string;
  createdAt: string;
  responsesCount: number;
  hasPledged?: boolean;
}

export interface InternalNotification {
  id: string;
  userId: string;
  type: 'emergency' | 'donation_verified' | 'achievement' | 'certificate' | 'community' | 'notice' | 'system';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
  entityId?: string;
}

export interface StatsSummary {
  totalDonors: number;
  verifiedDonors: number;
  availableDonors: number;
  totalDonations: number;
  totalVerifiedDonations: number;
  totalUnitsDonated: number;
  totalRequests: number;
  fulfilledRequests: number;
  openRequests: number;
  fulfillmentRate: number;
  bloodGroupDistribution: Array<{
    group: BloodGroup;
    count: number;
    pct: number;
    availableCount: number;
  }>;
}

export interface Notice {
  id: string;
  title: string;
  message: string;
  severity: NoticeSeverity;
  showBanner: boolean;
  pushNotification: boolean;
  isActive: boolean;
  expiresAt?: string;
  createdBy: string;
  createdByRole: UserRole;
  createdAt: string;
}

export interface SiteSettings {
  id: string;
  themeMode: 'dark' | 'light';
  bgCanvas: string;
  bgSurface: string;
  textPrimary: string;
  textMuted: string;
  accentPrimary: string;
  accentSecondary: string;
  borderSubtle: string;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  fontScale: number;
  borderRadius: number;
  brandName: string;
  brandSubtext: string;
  heroHeadline: string;
  heroHighlight: string;
  heroSubheadline: string;
  helplinePhone: string;
  helplineEmail: string;
  helplineAddress: string;
  footerTagline: string;
  showEmergencyBanner: boolean;
  showLiveStats: boolean;
  showJourneySection: boolean;
  updatedBy?: string;
  updatedAt?: string;
}

export interface UserActivityLog {
  id: string;
  userId: string;
  userEmail: string;
  userRole: UserRole;
  eventType:
    | 'login'
    | 'logout'
    | 'signup'
    | 'blood_request'
    | 'donation_submit'
    | 'camp_register'
    | 'profile_update'
    | 'emergency_pledge';
  summary: string;
  deviceSummary: string;
  createdAt: string;
}

export interface AdminAuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  targetTable: string;
  targetId: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  donorId: string;
  fullName: string;
  accountStatus: AccountStatus;
}

export type CommunityPostType =
  | 'story'
  | 'achievement'
  | 'volunteer'
  | 'discussion'
  | 'announcement'
  | 'certificate'
  | 'video_story'
  | 'general';

export type ReactionType = 'like' | 'salute' | 'inspire' | 'support';

export type PostVisibility = 'community' | 'followers';

export type ReportReason =
  | 'blood_request_misplaced'
  | 'spam'
  | 'harassment'
  | 'misinformation'
  | 'privacy'
  | 'other';

export interface CommunityComment {
  id: string;
  authorId?: string;
  authorName: string;
  authorAvatar: string;
  authorBatch?: string;
  authorBloodGroup?: BloodGroup;
  authorVerified?: boolean;
  content: string;
  parentId?: string;
  mentions?: string[];
  timestamp: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorBatch: string;
  authorBloodGroup: BloodGroup;
  authorAvatar: string;
  authorRole?: UserRole;
  authorVerified?: boolean;
  authorDonationCount?: number;
  postType: CommunityPostType;
  visibility?: PostVisibility;
  isPinned?: boolean;
  content: string;
  imageUrl?: string;
  donationNumber?: number;
  achievementTitle?: string;
  mentions?: string[];
  likesCount: number;
  hasLiked?: boolean;
  reactions?: Record<ReactionType, number>;
  userReaction?: ReactionType | null;
  isBookmarked?: boolean;
  bookmarksCount?: number;
  comments: CommunityComment[];
  timestamp: string;
  createdAt?: string;
  /** Optional YouTube Donor Story metadata (link-only; never hosts video files) */
  videoUrl?: string;
  videoId?: string;
  videoTitle?: string;
  videoCategory?: string;
  videoDonorName?: string;
  videoDonorBatch?: string;
  videoDuration?: string;
  videoSeriesLabel?: string;
  viewsCount?: number;
  overlayLine1?: string;
  overlayLine2?: string;
  overlayAccent?: 'red' | 'yellow' | 'pink' | 'white';
  showOverlayText?: boolean;
  featuredDonorId?: string;
  featuredQuote?: string;
  featuredPortraitUrl?: string;
  featuredDonationLabel?: string;
  featuredCtaLabel?: string;
  isFeaturedStory?: boolean;
  isPublished?: boolean;
  showInFeed?: boolean;
}

export interface CommunityReport {
  id: string;
  postId: string;
  commentId?: string;
  reporterDonorId: string;
  reporterName: string;
  targetDonorId: string;
  targetName: string;
  reason: ReportReason;
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  postExcerpt?: string;
  createdAt: string;
  resolvedBy?: string;
  resolvedAt?: string;
}

export interface CommunitySocialState {
  followingIds: string[];
  followerIds: string[];
  followerCounts: Record<string, number>;
  followingMap: Record<string, string[]>;
  bookmarkedPostIds: string[];
  blockedDonorIds: string[];
  reports?: CommunityReport[];
}

export interface DonationCamp {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  organizer: string;
  status: 'upcoming' | 'live' | 'completed';
  description: string;
  registeredDonorsCount: number;
  registeredDonorIds?: string[];
  isRegistered?: boolean;
}

// ============================================================
// FULL-WEBSITE CMS (SUPER ADMIN EDITABLE CONTENT)
// ============================================================

export type CommitteeType = 'executive' | 'advisory';

export interface LeadershipMember {
  id: string;
  committee: CommitteeType;
  featured: boolean;
  name: string;
  designation: string;
  affiliation: string;
  tenure: string;
  officeDesk: string;
  photoUrl?: string;
  initials: string;
  speech?: string;
  bio: string;
  responsibilities: string[];
}

export interface OnGoingProjectItem {
  id: string;
  title: string;
  category: string;
  shortDescription: string;
  fullOverview: string;
  location: string;
  cadence: string;
  highlights: string[];
  imageUrl: string;
  relatedWorkId: string;
  actionLabel: string;
  actionTab: string;
}

export type EventNewsCategory =
  | 'Blood Drive'
  | 'Health Camp'
  | 'Humanitarian Relief'
  | 'Campus';

export interface EventNewsItem {
  id: string;
  category: EventNewsCategory;
  date: string;
  displayDate: string;
  titleBn: string;
  titleEn: string;
  summary: string;
  venue: string;
  imageUrl: string;
  paragraphs: string[];
}

export interface DonationCampaignItem {
  id: string;
  title: string;
  subtitle: string;
  impactNote: string;
  description: string;
  whatSupportCovers: string[];
  inKindAccepted: string;
  imageUrl: string;
  accentTone: 'crimson' | 'emerald';
}

export interface AboutPillarItem {
  num: string;
  title: string;
  desc: string;
}

export interface ContactFaqItem {
  q: string;
  a: string;
}

export interface AboutPageContent {
  pageSubtitle: string;
  backgroundHeading: string;
  backgroundParagraphs: string[];
  pullQuote: string;
  closingNote: string;
  missionHeading: string;
  missionText: string;
  visionHeading: string;
  visionText: string;
  objectivesHeading: string;
  objectives: string[];
  pillarsHeading: string;
  pillars: AboutPillarItem[];
  contactSubtitle: string;
  faqs: ContactFaqItem[];
}

export interface JourneyStepItem {
  num: string;
  title: string;
  desc: string;
}

export type HeroViewVariant = 'centered' | 'editorial_split' | 'alternate_wave';
export type ImpactHubVariant = 'compact_hub' | 'classic';
export type ImpactTabKey = 'latest_news' | 'upcoming_events' | 'our_campaigns' | 'achievements';
export type BrandNameLanguage = 'bn' | 'en';

export interface AchievementItem {
  id: string;
  badgeLabel: string;
  title: string;
  summary: string;
  displayDate: string;
  venue: string;
  impactLabel?: string;
  imageUrl: string;
  paragraphs: string[];
}

export interface HomepageCopyContent {
  heroViewVariant?: HeroViewVariant;
  impactHubVariant?: ImpactHubVariant;
  unitNameLanguage?: BrandNameLanguage;
  unitNameBn?: string;
  unitNameEn?: string;
  heroImageUrl: string;
  heroTrustNote: string;
  journeyEyebrow: string;
  journeyTitle: string;
  journeyQuote: string;
  journeySteps: JourneyStepItem[];
  communityEyebrow: string;
  communityTitle: string;
  executiveEyebrow: string;
  executiveHeading: string;
  executiveSubtitle: string;
  advisoryEyebrow: string;
  advisoryHeading: string;
  advisorySubtitle: string;
  projectsEyebrow: string;
  projectsHeading: string;
  projectsSubtitle: string;
  eventsEyebrow: string;
  eventsHeading: string;
  eventsSubtitle: string;
  noticeEyebrow: string;
  noticeHeading: string;
  noticeSubtitle: string;
  campaignsEyebrow: string;
  campaignsHeading: string;
  campaignsSubtitle: string;
}

export interface PastPresidentRecord {
  id: string;
  eraLabel: string;
  fromDate: string;
  toDate: string;
  name: string;
  roleTitle: string;
  spotlightRole: string;
  badgeLabel?: string;
  photoUrl?: string;
  initials: string;
  quote: string;
  bio: string;
  contributions: string[];
  batchLabel: string;
  officeDesk: string;
}

export type CertificateTemplateMode = 'styled' | 'uploaded';
export type CertificateThemePreset = 'parchment' | 'ivory' | 'crimson' | 'emerald' | 'slate';
export type CertificateBorderStyle = 'double' | 'solid' | 'ornate' | 'none';
export type CertificateFontStyle = 'serif' | 'modern';
export type CertificateBgFit = 'cover' | 'contain';
export type CertificateOverlayScrim = 'none' | 'light' | 'dark';

export interface CertificateTemplateConfig {
  mode: CertificateTemplateMode;
  themePreset: CertificateThemePreset;
  borderStyle: CertificateBorderStyle;
  fontStyle: CertificateFontStyle;
  accentColor: string;
  textColor: string;
  orgTitle: string;
  orgSubtitle: string;
  certificateTitle: string;
  presentedText: string;
  bodyPrefix: string;
  bodySuffix: string;
  footerNote: string;
  primarySignerName: string;
  primarySignerTitle: string;
  secondarySignerName: string;
  secondarySignerTitle: string;
  customBackgroundUrl: string;
  backgroundFit: CertificateBgFit;
  backgroundOpacity: number;
  overlayScrim: CertificateOverlayScrim;
  overlayScrimOpacity: number;
  customLogoUrl: string;
  signatureImageUrl: string;
  secondarySignatureImageUrl: string;
  sealImageUrl: string;
  showLogo: boolean;
  showOrgHeader: boolean;
  showCertificateTitle: boolean;
  showBodyText: boolean;
  showAchievementBadge: boolean;
  showWatermark: boolean;
  watermarkOpacity: number;
  showCornerOrnaments: boolean;
  showQr: boolean;
  showIssueMeta: boolean;
  showSignatures: boolean;
  showSeal: boolean;
  nameYPercent: number;
  detailsYPercent: number;
  footerYPercent: number;
  updatedAt?: string;
}

export interface SiteContent {
  executiveCommittee: LeadershipMember[];
  advisoryCommittee: LeadershipMember[];
  pastPresidents?: PastPresidentRecord[];
  about: AboutPageContent;
  ongoingProjects: OnGoingProjectItem[];
  eventsAndNews: EventNewsItem[];
  donationCampaigns: DonationCampaignItem[];
  achievements?: AchievementItem[];
  homepage: HomepageCopyContent;
  certificateTemplate?: CertificateTemplateConfig;
  updatedAt?: string;
  updatedBy?: string;
}

export type SiteContentOverride = Partial<
  Omit<SiteContent, 'about' | 'homepage' | 'certificateTemplate'>
> & {
  about?: Partial<AboutPageContent>;
  homepage?: Partial<HomepageCopyContent>;
  certificateTemplate?: Partial<CertificateTemplateConfig>;
};
