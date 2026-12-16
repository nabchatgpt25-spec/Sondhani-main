export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export type AvailabilityStatus = 'available' | 'ineligible' | 'inactive';

export type PrivacyLevel = 'public' | 'limited' | 'private';

export type ContactPreference = 'allow_request' | 'hide_contact';

export type UrgencyLevel = 'normal' | 'urgent' | 'critical';

export type DonationStatus = 'pending' | 'verified' | 'rejected';

export type RequestStatus = 'pending' | 'verified' | 'active' | 'partially_fulfilled' | 'fulfilled' | 'rejected' | 'expired';

export type UserRole = 'donor' | 'admin' | 'super_admin';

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
  createdByRole: 'admin' | 'super_admin';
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
  actorRole: 'admin' | 'super_admin';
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

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorBatch: string;
  authorBloodGroup: BloodGroup;
  authorAvatar: string;
  postType: 'story' | 'achievement' | 'certificate' | 'general';
  content: string;
  imageUrl?: string;
  donationNumber?: number;
  achievementTitle?: string;
  likesCount: number;
  hasLiked?: boolean;
  comments: Array<{
    id: string;
    authorName: string;
    authorAvatar: string;
    content: string;
    timestamp: string;
  }>;
  timestamp: string;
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
