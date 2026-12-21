import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Megaphone,
  Tent,
  Users,
  Droplet,
  LayoutDashboard,
  Database,
  UserCog,
  Palette,
  Send,
  Activity,
  Plus,
  Search,
  Download,
  QrCode,
  ChevronRight,
  UsersRound,
  FileCheck2,
  Loader2,
  Globe,
  Award,
  MessageSquareWarning,
  UserPlus,
  Crown,
  ShieldCheck,
  Clapperboard,
} from 'lucide-react';
import { SondhaniLogo } from '../common/SondhaniLogo';
import { DonorAvatar } from '../common/DonorAvatar';
import { BLOOD_GROUPS } from '../../utils/bloodUtils';
import {
  AccountStatus,
  AdminAuditLog,
  AuthUser,
  BloodRequest,
  BrandNameLanguage,
  Certificate,
  CertificateTemplateConfig,
  CommunityPost,
  CommunityReport,
  DonationCamp,
  DonationRecord,
  Donor,
  InternalNotification,
  Notice,
  HeroViewVariant,
  NoticeSeverity,
  RequestStatus,
  SiteContent,
  SiteSettings,
  UserActivityLog,
  UserRole,
} from '../../types';
import {
  canManageUnitName,
  canSwitchHeroView,
  getRoleCapabilities,
  getRoleDeskTitle,
  getRoleLabel,
  getRoleTierSummary,
  isExecutiveRole,
  isStaffRole,
  isSuperAdminRole,
} from '../../utils/rolePermissions';
import { DEFAULT_UNIT_NAME_BN, DEFAULT_UNIT_NAME_EN } from '../../data/defaultSiteContent';
import { Modal } from '../ui';
import { SuperAdminSection, SuperAdminStudioPanels } from './SuperAdminStudioPanels';
import { PremiumAnalyticsOverview, type OverviewTargetTab } from './PremiumAnalyticsOverview';
import { ExecutiveAdminPanels, type ExecutiveSection } from './ExecutiveAdminPanels';
import { DonorStoriesPanel, type VideoStoryPayload } from './DonorStoriesPanel';
import { SuperAdminStudioHub } from '../studio/SuperAdminStudioHub';
import type {
  CrudTableName,
  PermissionActions,
  PermissionModuleKey,
  StudioContentBundle,
  StudioFullState,
} from '../../types/studio';

type AdminTab =
  | 'overview'
  | 'verification'
  | 'requests'
  | 'notices'
  | 'camps'
  | 'donors'
  | 'donor_stories'
  | 'studio_hub'
  | ExecutiveSection
  | SuperAdminSection;

interface AdminDashboardViewProps {
  authUser: AuthUser | null;
  accessToken?: string | null;
  initialTab?: AdminTab;
  initialTabNonce?: number;
  pendingDonations: DonationRecord[];
  allDonations: DonationRecord[];
  requests: BloodRequest[];
  donors: Donor[];
  certificates: Certificate[];
  posts: CommunityPost[];
  communityReports?: CommunityReport[];
  camps: DonationCamp[];
  notices: Notice[];
  notifications: InternalNotification[];
  siteSettings: SiteSettings;
  siteContent: SiteContent;
  userActivityLogs: UserActivityLog[];
  adminAuditLogs: AdminAuditLog[];
  onOpenAuth: () => void;
  onApproveDonation: (donationId: string, notes: string) => Promise<void>;
  onRejectDonation: (donationId: string, reason: string) => Promise<void>;
  onUpdateRequestStatus: (requestId: string, status: RequestStatus) => Promise<void>;
  onCreateCamp: (camp: {
    name: string;
    date: string;
    time: string;
    location: string;
    organizer: string;
    description: string;
    status: 'upcoming' | 'live' | 'completed';
  }) => Promise<void>;
  onUpdateCampStatus?: (campId: string, status: 'upcoming' | 'live' | 'completed') => Promise<void>;
  onLoadCampRoster?: (campId: string) => Promise<{ ok: boolean; attendees?: Donor[]; error?: string }>;
  onCampCheckIn?: (
    campId: string,
    donorIdOrPass: string,
    notes?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onVerifyDonor?: (donorId: string, verified: boolean, notes?: string) => Promise<void>;
  onPublishNotice: (notice: {
    title: string;
    message: string;
    severity: NoticeSeverity;
    showBanner: boolean;
    pushNotification: boolean;
    expiresAt?: string;
  }) => Promise<void>;
  onToggleNotice: (id: string, isActive: boolean) => Promise<void>;
  onIssueCertificate: (payload: {
    donorId: string;
    achievementName: string;
    authorizedSigner?: string;
    notes?: string;
  }) => Promise<{ ok: boolean; certificate?: Certificate; error?: string }>;
  onSaveCertificateTemplate?: (
    template: CertificateTemplateConfig
  ) => Promise<{ ok: boolean; error?: string }>;
  onResetCertificateTemplate?: () => Promise<{ ok: boolean; error?: string }>;
  onDeletePost: (postId: string) => Promise<void>;
  onPinPost: (postId: string) => Promise<void>;
  onCreateVideoStory?: (payload: VideoStoryPayload) => Promise<{ ok: boolean; error?: string }>;
  onUpdateVideoStory?: (
    id: string,
    payload: Partial<VideoStoryPayload>
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteVideoStory?: (id: string) => Promise<{ ok: boolean; error?: string }>;
  onResolveReport: (
    reportId: string,
    action: 'dismiss' | 'resolve' | 'remove_post'
  ) => Promise<void>;
  onManageNormalAdminRole: (
    donorId: string,
    role: 'donor' | 'admin'
  ) => Promise<{ ok: boolean; error?: string }>;
  onPreviewSettings: (settings: SiteSettings) => void;
  onSaveSiteSettings: (settings: SiteSettings) => Promise<void>;
  onResetSiteSettings: () => Promise<void>;
  onPreviewSiteContent: (content: SiteContent) => void;
  onSaveSiteContent: (content: SiteContent) => Promise<boolean>;
  onResetSiteContent: () => Promise<void>;
  onSwitchHeroView?: (variant: HeroViewVariant) => Promise<void>;
  isSwitchingHeroView?: boolean;
  onUpdateUnitName?: (payload: {
    language?: BrandNameLanguage;
    unitNameBn?: string;
    unitNameEn?: string;
  }) => Promise<boolean>;
  isUpdatingUnitName?: boolean;
  onChangeUserRole: (donorId: string, role: UserRole) => Promise<void>;
  onChangeUserStatus: (donorId: string, accountStatus: AccountStatus) => Promise<void>;
  onBroadcastNotification: (payload: {
    title: string;
    message: string;
    type: 'system' | 'notice' | 'emergency';
    userId: string;
  }) => Promise<void>;
  onEditRecord: (table: any, id: string, updates: Record<string, unknown>) => Promise<void>;
  onDeleteRecord: (table: any, id: string) => Promise<void>;
  onCreateRecord?: (table: CrudTableName, payload: Record<string, unknown>) => Promise<boolean>;
  studioState?: StudioFullState | null;
  myStudioPermissions?: Partial<Record<PermissionModuleKey, PermissionActions>>;
  onUpdateStudioDraft?: (updater: (prev: StudioContentBundle) => StudioContentBundle) => void;
  onSaveStudioDraft?: () => Promise<void>;
  onPublishStudio?: (note?: string) => Promise<void>;
  onOpenInlineEditor?: (slug?: string) => void;
  onStudioReplaced?: (next: StudioFullState) => void;
  onNotify?: (msg: string) => void;
}

function escapeCsvCell(val: unknown): string {
  const raw = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsvFile(filename: string, headers: string[], rows: unknown[][]) {
  const csv = [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  authUser,
  accessToken,
  pendingDonations = [],
  allDonations = [],
  requests = [],
  donors = [],
  certificates = [],
  posts = [],
  communityReports = [],
  camps = [],
  notices = [],
  notifications = [],
  siteSettings,
  siteContent,
  userActivityLogs = [],
  adminAuditLogs = [],
  onOpenAuth,
  onApproveDonation,
  onRejectDonation,
  onUpdateRequestStatus,
  onCreateCamp,
  onUpdateCampStatus,
  onLoadCampRoster,
  onCampCheckIn,
  onVerifyDonor,
  onPublishNotice,
  onToggleNotice,
  onIssueCertificate,
  onSaveCertificateTemplate,
  onResetCertificateTemplate,
  onDeletePost,
  onPinPost,
  onCreateVideoStory,
  onUpdateVideoStory,
  onDeleteVideoStory,
  onResolveReport,
  onManageNormalAdminRole,
  onPreviewSettings,
  onSaveSiteSettings,
  onResetSiteSettings,
  onPreviewSiteContent,
  onSaveSiteContent,
  onResetSiteContent,
  onSwitchHeroView,
  isSwitchingHeroView = false,
  onUpdateUnitName,
  isUpdatingUnitName = false,
  onChangeUserRole,
  onChangeUserStatus,
  onBroadcastNotification,
  onEditRecord,
  onDeleteRecord,
  onCreateRecord,
  studioState,
  myStudioPermissions,
  onUpdateStudioDraft,
  onSaveStudioDraft,
  onPublishStudio,
  onOpenInlineEditor,
  onStudioReplaced,
  onNotify,
  initialTab,
  initialTabNonce,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab || 'overview');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, initialTabNonce]);
  const [verificationNotes, setVerificationNotes] = useState<Record<string, string>>({});
  const [donorSearch, setDonorSearch] = useState('');
  const [donorVerificationFilter, setDonorVerificationFilter] = useState<'all' | 'unverified' | 'verified'>('all');
  const [verifyingDonorId, setVerifyingDonorId] = useState<string | null>(null);

  // Notice composer form
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [noticeSeverity, setNoticeSeverity] = useState<NoticeSeverity>('info');
  const [noticeShowBanner, setNoticeShowBanner] = useState(true);
  const [noticePushBell, setNoticePushBell] = useState(true);
  const [noticeExpires, setNoticeExpires] = useState('');

  // Camp composer & QR roster check-in state
  const [campName, setCampName] = useState('');
  const [campDate, setCampDate] = useState('');
  const [campTime, setCampTime] = useState('9:00 AM - 4:00 PM');
  const [campLocation, setCampLocation] = useState('SZMC Campus, Bogura');
  const [campDesc, setCampDesc] = useState('');
  const [activeRosterCampId, setActiveRosterCampId] = useState<string | null>(null);
  const [rosterMap, setRosterMap] = useState<Record<string, Donor[]>>({});
  const [rosterErrorMap, setRosterErrorMap] = useState<Record<string, string>>({});
  const [rosterLoadingId, setRosterLoadingId] = useState<string | null>(null);
  const [checkInInput, setCheckInInput] = useState('');
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [checkInFeedback, setCheckInFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [proofPreview, setProofPreview] = useState<{
    donationId: string;
    donorId: string;
    blobUrl: string | null;
    mimeType: string;
    loading: boolean;
    error: string | null;
  } | null>(null);

  const [unitNameBnDraft, setUnitNameBnDraft] = useState(
    siteContent.homepage?.unitNameBn || DEFAULT_UNIT_NAME_BN
  );
  const [unitNameEnDraft, setUnitNameEnDraft] = useState(
    siteContent.homepage?.unitNameEn || DEFAULT_UNIT_NAME_EN
  );

  useEffect(() => {
    setUnitNameBnDraft(siteContent.homepage?.unitNameBn || DEFAULT_UNIT_NAME_BN);
    setUnitNameEnDraft(siteContent.homepage?.unitNameEn || DEFAULT_UNIT_NAME_EN);
  }, [siteContent.homepage?.unitNameBn, siteContent.homepage?.unitNameEn]);

  useEffect(() => {
    return () => {
      if (proofPreview?.blobUrl) {
        URL.revokeObjectURL(proofPreview.blobUrl);
      }
    };
  }, [proofPreview?.blobUrl]);

  const closeProofPreview = () => {
    setProofPreview((prev) => {
      if (prev?.blobUrl) URL.revokeObjectURL(prev.blobUrl);
      return null;
    });
  };

  const openProofPreview = async (don: DonationRecord) => {
    if (!don.proofUrl) return;
    setProofPreview((prev) => {
      if (prev?.blobUrl) URL.revokeObjectURL(prev.blobUrl);
      return {
        donationId: don.id,
        donorId: don.donorId,
        blobUrl: null,
        mimeType: '',
        loading: true,
        error: null,
      };
    });
    try {
      const res = await fetch(don.proofUrl, {
        credentials: 'same-origin',
        headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
      });
      if (!res.ok) {
        const errPayload = await res.json().catch(() => ({}));
        throw new Error(errPayload?.error || 'Unable to load proof file.');
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      setProofPreview({
        donationId: don.id,
        donorId: don.donorId,
        blobUrl,
        mimeType: blob.type || res.headers.get('content-type') || 'image/jpeg',
        loading: false,
        error: null,
      });
    } catch (err: any) {
      setProofPreview({
        donationId: don.id,
        donorId: don.donorId,
        blobUrl: null,
        mimeType: '',
        loading: false,
        error: err?.message || 'Unable to load proof slip.',
      });
    }
  };

  const isStaff = isStaffRole(authUser?.role);
  const isExecutive = isExecutiveRole(authUser?.role);
  const isSuperAdmin = isSuperAdminRole(authUser?.role);
  const caps = getRoleCapabilities(authUser?.role);
  const roleLabel = getRoleLabel(authUser?.role);
  const roleDeskTitle = getRoleDeskTitle(authUser?.role);
  const loggedInDonor = donors.find((d) => d.id === authUser?.donorId);

  const openReportsCount = communityReports.filter((r) => r.status === 'open').length;
  const openRequestsCount = requests.filter(
    (r) => r.status !== 'fulfilled' && r.status !== 'rejected' && r.status !== 'expired'
  ).length;
  const unverifiedDonors = donors.filter((d) => !d.isVerifiedDonor && d.accountStatus !== 'suspended');

  const verificationNavItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'verification',
      label: 'Verifications',
      icon: <CheckCircle2 className="w-4 h-4" />,
      badge: pendingDonations.length + unverifiedDonors.length,
    },
    { id: 'requests', label: 'Blood Requests', icon: <Droplet className="w-4 h-4" /> },
    { id: 'camps', label: 'Donation Camps', icon: <Tent className="w-4 h-4" /> },
    { id: 'donors', label: 'Donors Registry', icon: <Users className="w-4 h-4" /> },
  ];

  const executiveNavItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = isExecutive
    ? [
        { id: 'notices', label: 'Official Notices', icon: <Megaphone className="w-4 h-4" /> },
        { id: 'donor_stories', label: 'Donor Stories', icon: <Clapperboard className="w-4 h-4" /> },
        { id: 'certificates_issue', label: 'Issue Certificates', icon: <Award className="w-4 h-4" /> },
        {
          id: 'community_mod',
          label: 'Community Posts',
          icon: <MessageSquareWarning className="w-4 h-4" />,
          badge: openReportsCount > 0 ? openReportsCount : undefined,
        },
        ...(!isSuperAdmin
          ? [{ id: 'manage_admins' as AdminTab, label: 'Make Admins', icon: <UserPlus className="w-4 h-4" /> }]
          : []),
        { id: 'notifications', label: 'Broadcast Alert', icon: <Send className="w-4 h-4" /> },
      ]
    : [];

  const hasAnyStudioPerm =
    isSuperAdmin ||
    Boolean(
      myStudioPermissions &&
        (Object.values(myStudioPermissions) as Array<PermissionActions | undefined>).some(
          (p) => Boolean(p?.view)
        )
    );

  const superAdminNavItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    ...(hasAnyStudioPerm && studioState
      ? [{ id: 'studio_hub' as AdminTab, label: 'Zero-Code Studio', icon: <Globe className="w-4 h-4" /> }]
      : []),
    ...(isSuperAdmin
      ? [
          { id: 'website_cms' as AdminTab, label: 'Website CMS', icon: <Globe className="w-4 h-4" /> },
          { id: 'roles_access' as AdminTab, label: 'Roles & Access', icon: <UserCog className="w-4 h-4" /> },
          { id: 'data_explorer' as AdminTab, label: 'Full Data CRUD', icon: <Database className="w-4 h-4" /> },
          { id: 'appearance' as AdminTab, label: 'Colors & Fonts', icon: <Palette className="w-4 h-4" /> },
          { id: 'tracking' as AdminTab, label: 'Audits & Logs', icon: <Activity className="w-4 h-4" /> },
        ]
      : []),
  ];

  const allAllowedTabs = new Set<AdminTab>([
    ...verificationNavItems.map((i) => i.id),
    ...executiveNavItems.map((i) => i.id),
    ...superAdminNavItems.map((i) => i.id),
  ]);

  useEffect(() => {
    if (!allAllowedTabs.has(activeTab)) {
      setActiveTab('overview');
    }
  }, [authUser?.role, activeTab]);

  if (!authUser || !isStaff) {
    return (
      <div className="py-16 max-w-xl mx-auto px-4 text-center space-y-5">
        <div className="p-8 rounded-2xl border border-white/10 bg-[#181923] text-slate-100 space-y-4 shadow-2xl">
          <SondhaniLogo className="w-14 h-14 mx-auto" rounded="rounded-2xl" />
          <h1 className="font-display text-xl font-semibold text-white">
            Restricted Admin &amp; Governance Portal
          </h1>
          <p className="text-xs text-slate-400 leading-relaxed">
            {authUser
              ? `You are currently signed in as ${authUser.email} (${getRoleLabel(authUser.role)}). Only authorized Super Admin, President, General Secretary, or Admin accounts can access this workspace.`
              : 'Sign in with an authorized Super Admin, President, Secretary, or Admin account to open your role-specific Sondhani SZMC command dashboard.'}
          </p>
          {!authUser && (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors"
            >
              Sign In to Command Portal
            </button>
          )}
        </div>
      </div>
    );
  }

  const isExecutiveSection = (tab: AdminTab): tab is ExecutiveSection =>
    ['certificates_issue', 'community_mod', 'manage_admins'].includes(tab);

  const isSuperSection = (tab: AdminTab): tab is SuperAdminSection =>
    ['website_cms', 'data_explorer', 'roles_access', 'appearance', 'notifications', 'tracking'].includes(tab);

  const activeLabel =
    verificationNavItems.find((i) => i.id === activeTab)?.label ||
    executiveNavItems.find((i) => i.id === activeTab)?.label ||
    superAdminNavItems.find((i) => i.id === activeTab)?.label ||
    'Dashboard';

  const handleNoticeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeMessage.trim()) return;
    await onPublishNotice({
      title: noticeTitle.trim(),
      message: noticeMessage.trim(),
      severity: noticeSeverity,
      showBanner: noticeShowBanner,
      pushNotification: noticePushBell,
      expiresAt: noticeExpires || undefined,
    });
    setNoticeTitle('');
    setNoticeMessage('');
    setNoticeExpires('');
  };

  const handleCampSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName.trim() || !campDate || !campDesc.trim()) return;
    await onCreateCamp({
      name: campName.trim(),
      date: campDate,
      time: campTime.trim(),
      location: campLocation.trim(),
      organizer: 'Sondhani SZMC Executive Desk',
      description: campDesc.trim(),
      status: 'upcoming',
    });
    setCampName('');
    setCampDate('');
    setCampDesc('');
  };

  const handleToggleRoster = async (campId: string) => {
    if (activeRosterCampId === campId) {
      setActiveRosterCampId(null);
      return;
    }
    setActiveRosterCampId(campId);
    setCheckInInput('');
    setCheckInFeedback(null);
    if (!onLoadCampRoster) return;
    setRosterLoadingId(campId);
    setRosterErrorMap((prev) => {
      const next = { ...prev };
      delete next[campId];
      return next;
    });
    const res = await onLoadCampRoster(campId);
    setRosterLoadingId(null);
    if (res.ok && Array.isArray(res.attendees)) {
      setRosterMap((prev) => ({ ...prev, [campId]: res.attendees! }));
    } else {
      setRosterErrorMap((prev) => ({ ...prev, [campId]: res.error || 'Failed to load camp roster.' }));
    }
  };

  const handleRunCampCheckIn = async (campId: string, rawPassOrId: string) => {
    if (!onCampCheckIn || !rawPassOrId.trim()) return;
    setCheckInBusy(true);
    setCheckInFeedback(null);
    setRosterErrorMap((prev) => {
      if (!prev[campId]) return prev;
      const next = { ...prev };
      delete next[campId];
      return next;
    });
    const res = await onCampCheckIn(campId, rawPassOrId.trim());
    setCheckInBusy(false);
    if (!res.ok) {
      setCheckInFeedback({ ok: false, msg: res.error || 'Check-in failed.' });
      return;
    }
    setCheckInInput('');
    setCheckInFeedback({ ok: true, msg: 'Donor checked in and added to Pending Verification queue.' });
    if (onLoadCampRoster) {
      const refreshed = await onLoadCampRoster(campId);
      if (refreshed.ok && Array.isArray(refreshed.attendees)) {
        setRosterMap((prev) => ({ ...prev, [campId]: refreshed.attendees! }));
      }
    }
  };

  const filteredDonorsForExport = donors.filter((d) => {
    if (donorVerificationFilter === 'unverified' && d.isVerifiedDonor) return false;
    if (donorVerificationFilter === 'verified' && !d.isVerifiedDonor) return false;
    return `${d.fullName} ${d.bloodGroup} ${d.batch} ${d.districtArea}`
      .toLowerCase()
      .includes(donorSearch.trim().toLowerCase());
  });

  const obsidianVars = {
    '--bg-canvas': '#111218',
    '--bg-surface': '#181923',
    '--text-primary': '#F8FAFC',
    '--text-muted': '#94A3B8',
    '--border-subtle': 'rgba(255,255,255,0.08)',
    '--radius-card': '16px',
  } as React.CSSProperties;

  return (
    <div
      className="min-h-[calc(100vh-80px)] bg-[#0E0F15] text-slate-100 py-6 px-3 sm:px-6 lg:px-8"
      style={obsidianVars}
    >
      <div className="max-w-[1440px] mx-auto rounded-[24px] border border-white/[0.08] bg-[#111218] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col lg:flex-row min-h-[760px]">
        {/* Obsidian Executive Sidebar (260px) matching reference design */}
        <aside className="w-full lg:w-[260px] shrink-0 bg-[#151620] border-b lg:border-b-0 lg:border-r border-white/[0.07] flex flex-col justify-between">
          <div className="p-4 space-y-5">
            {/* Brand Header */}
            <div className="flex items-center gap-3 px-2 pt-1 pb-2">
              <SondhaniLogo className="w-9 h-9 shrink-0" rounded="rounded-xl" />
              <div className="min-w-0">
                <div className="font-display text-sm font-extrabold tracking-wider text-white uppercase truncate">
                  SONDHANI
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-violet-300 truncate">
                  {roleDeskTitle}
                </div>
              </div>
            </div>

            {/* Primary Verification & Desk Group */}
            <div className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 px-3 pb-1">
                Core Desk
              </div>
              {verificationNavItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/15 text-white font-semibold border border-violet-400/30 shadow-[0_8px_24px_-12px_rgba(139,92,246,0.75)]'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={isActive ? 'text-violet-300' : 'text-slate-500'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tabular-nums ${
                          isActive
                            ? 'bg-violet-500/40 text-white'
                            : 'bg-white/[0.07] text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Layer 2: Executive Authority (President, Secretary & Super Admin) */}
            {executiveNavItems.length > 0 && (
              <div className="space-y-1 pt-3 border-t border-white/[0.06]">
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-cyan-400/80 px-3 pb-1">
                  Executive Powers
                </div>
                {executiveNavItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/15 text-white font-semibold border border-violet-400/30'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span className={isActive ? 'text-cyan-300' : 'text-slate-500'}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-rose-500/25 text-rose-200 tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Layer 1: Super Admin Exclusives */}
            {superAdminNavItems.length > 0 && (
              <div className="space-y-1 pt-3 border-t border-white/[0.06]">
                <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300/85 px-3 pb-1 flex items-center gap-1.5">
                  <Crown className="w-3 h-3" />
                  <span>Super Admin Studio</span>
                </div>
                {superAdminNavItems.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-all whitespace-nowrap ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600/30 to-indigo-600/15 text-white font-semibold border border-violet-400/30'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
                      }`}
                    >
                      <span className={isActive ? 'text-amber-300' : 'text-slate-500'}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pinned Bottom User Profile Card matching reference image */}
          <div className="p-4 border-t border-white/[0.07] bg-[#12131C]">
            <div className="flex items-center gap-3">
              <DonorAvatar
                src={loggedInDonor?.avatarUrl}
                name={authUser.fullName}
                className="w-9 h-9 rounded-full shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">{authUser.fullName}</div>
                <div className="text-[11px] text-violet-300 font-medium truncate">{roleLabel}</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <section className="flex-1 min-w-0 p-5 sm:p-7 space-y-6 bg-[#111218]">
          {/* Contextual Header on Secondary Tabs */}
          {activeTab !== 'overview' && (
            <div className="px-5 py-4 rounded-2xl border border-white/[0.08] bg-[#181923] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-400 font-medium">
                  Governance / {roleLabel} / {activeLabel}
                </div>
                <h1 className="font-display text-xl font-bold text-white tracking-tight mt-0.5">
                  {activeLabel}
                </h1>
              </div>
              <div className="text-xs text-slate-400 max-w-md sm:text-right">
                {getRoleTierSummary(authUser.role)}
              </div>
            </div>
          )}

          {/* 1. PREMIUM OBSIDIAN ANALYTICS OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {canSwitchHeroView(authUser?.role) && onSwitchHeroView && (
                <div
                  className="p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div>
                    <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                      Homepage Hero &amp; Counter View
                    </p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Available to Super Admin and General Secretary. Choose between the Present view, Previous split-photo view, or the Alternate design slot (ready to build next).
                    </p>
                  </div>
                  <div
                    role="group"
                    aria-label="Homepage hero and counter view mode"
                    className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    <button
                      type="button"
                      disabled={isSwitchingHeroView}
                      onClick={() => {
                        if ((siteContent.homepage?.heroViewVariant ?? 'centered') !== 'centered') {
                          void onSwitchHeroView('centered');
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        (siteContent.homepage?.heroViewVariant ?? 'centered') === 'centered'
                          ? 'bg-[#D31D22] text-white'
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                      }`}
                    >
                      Present (Centered)
                    </button>
                    <button
                      type="button"
                      disabled={isSwitchingHeroView}
                      onClick={() => {
                        if (siteContent.homepage?.heroViewVariant !== 'editorial_split') {
                          void onSwitchHeroView('editorial_split');
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        siteContent.homepage?.heroViewVariant === 'editorial_split'
                          ? 'bg-[#761D32] text-white'
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                      }`}
                    >
                      Previous (Split Photo)
                    </button>
                    <button
                      type="button"
                      disabled={isSwitchingHeroView}
                      onClick={() => {
                        if (siteContent.homepage?.heroViewVariant !== 'alternate_wave') {
                          void onSwitchHeroView('alternate_wave');
                        }
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                        siteContent.homepage?.heroViewVariant === 'alternate_wave'
                          ? 'bg-[#BE123C] text-white'
                          : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                      }`}
                    >
                      Alternate (Wave)
                    </button>
                  </div>
                </div>
              )}

              {canManageUnitName(authUser?.role) && onUpdateUnitName && (
                <div
                  className="p-4 border space-y-3"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>
                        Official Unit Name &amp; Language
                      </p>
                      <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Select Bangla or English display language and update either official unit name.
                      </p>
                    </div>
                    <div
                      role="group"
                      aria-label="Official unit name language"
                      className="inline-flex items-center gap-1 p-1 rounded-xl border shrink-0"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        disabled={isUpdatingUnitName}
                        onClick={() => {
                          if ((siteContent.homepage?.unitNameLanguage ?? 'bn') !== 'bn') {
                            void onUpdateUnitName({ language: 'bn' });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                          (siteContent.homepage?.unitNameLanguage ?? 'bn') === 'bn'
                            ? 'bg-[#D31D22] text-white'
                            : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                        }`}
                        style={{ fontFamily: "'Noto Sans Bengali', 'Inter', sans-serif" }}
                      >
                        বাংলা
                      </button>
                      <button
                        type="button"
                        disabled={isUpdatingUnitName}
                        onClick={() => {
                          if (siteContent.homepage?.unitNameLanguage !== 'en') {
                            void onUpdateUnitName({ language: 'en' });
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                          siteContent.homepage?.unitNameLanguage === 'en'
                            ? 'bg-[#761D32] text-white'
                            : 'text-[var(--text-muted)] hover:bg-[var(--bg-inset)]'
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const bn = unitNameBnDraft.trim();
                      const en = unitNameEnDraft.trim();
                      if (!bn || !en) return;
                      void onUpdateUnitName({ unitNameBn: bn, unitNameEn: en });
                    }}
                    className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2.5 items-end"
                  >
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                        Bangla Name
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={unitNameBnDraft}
                        onChange={(e) => setUnitNameBnDraft(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border text-xs"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                          fontFamily: "'Noto Sans Bengali', 'Inter', sans-serif",
                        }}
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                        English Name
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={160}
                        value={unitNameEnDraft}
                        onChange={(e) => setUnitNameEnDraft(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border text-xs"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={isUpdatingUnitName || !unitNameBnDraft.trim() || !unitNameEnDraft.trim()}
                      className="px-4 py-1.5 rounded-lg bg-[#D31D22] hover:bg-[#b8181d] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap h-[34px]"
                    >
                      {isUpdatingUnitName ? 'Saving...' : 'Save Names'}
                    </button>
                  </form>
                </div>
              )}

              <PremiumAnalyticsOverview
                authUser={authUser}
                donors={donors}
                allDonations={allDonations}
                pendingDonations={pendingDonations}
                requests={requests}
                certificates={certificates}
                camps={camps}
                notices={notices}
                posts={posts}
                communityReports={communityReports}
                onNavigateTab={(target: OverviewTargetTab) => setActiveTab(target)}
              />
            </div>
          )}

          {/* 2. PENDING VERIFICATIONS (DONORS + DONATIONS) */}
          {activeTab === 'verification' && (
            <div className="space-y-6">
              {/* Unverified Donor Accounts Queue */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider opacity-80">
                    New Donor Accounts Awaiting Verification ({unverifiedDonors.length})
                  </h2>
                  <span className="text-[11px] opacity-65">Only Admin &amp; Super Admin can verify donors</span>
                </div>

                {unverifiedDonors.length === 0 ? (
                  <div
                    className="p-6 border text-center text-xs opacity-75"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card)',
                    }}
                  >
                    All active SZMC donor accounts are currently verified.
                  </div>
                ) : (
                  unverifiedDonors.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        borderRadius: 'var(--radius-card)',
                      }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm">{d.fullName}</span>
                          <span className="font-mono px-2 py-0.5 rounded bg-[#761D32]/10 dark:bg-[#761D32]/30 text-[#761D32] dark:text-[#F4A5B5] font-bold">
                            {d.bloodGroup}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#FEF7E6] dark:bg-amber-950/40 text-[#92621A] dark:text-amber-300 border border-[#E5C98B] dark:border-amber-700/40 text-[10px] font-bold uppercase">
                            Unverified Donor
                          </span>
                        </div>
                        <p className="opacity-75">
                          {d.batch} • {d.districtArea} • Joined {d.joinedDate}
                        </p>
                        <p className="font-mono text-[11px] opacity-65">
                          {d.email} {d.phoneNumber ? `• ${d.phoneNumber}` : ''}
                        </p>
                      </div>

                      {onVerifyDonor && (
                        <button
                          disabled={verifyingDonorId === d.id}
                          onClick={async () => {
                            setVerifyingDonorId(d.id);
                            await onVerifyDonor(d.id, true);
                            setVerifyingDonorId(null);
                          }}
                          className="px-4 py-2 rounded-lg bg-[#1B5E44] hover:bg-[#144733] disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{verifyingDonorId === d.id ? 'Verifying...' : 'Verify SZMC Donor'}</span>
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>

              {/* Pending Donation Submissions Queue */}
              <div className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider opacity-80">
                  Pending Donation Submissions ({pendingDonations.length})
                </h2>

                {pendingDonations.length === 0 ? (
                  <div
                    className="p-10 border text-center"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card)',
                    }}
                  >
                    <CheckCircle2 className="w-9 h-9 text-[#234036] dark:text-[#A3D1BD] mx-auto mb-2" />
                    <h3 className="text-sm font-bold">All Submissions Verified</h3>
                    <p className="text-xs opacity-70 mt-1">There are no pending donations awaiting review.</p>
                  </div>
                ) : (
                  pendingDonations.map((don) => (
                    <div
                      key={don.id}
                      className="p-4 border space-y-3"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        borderRadius: 'var(--radius-card)',
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-bold text-sm mr-2">Donation #{don.donationNumber}</span>
                          <span className="px-2 py-0.5 rounded bg-[#FEF7E6] dark:bg-amber-950/40 text-[#92621A] dark:text-amber-300 border border-[#E5C98B] dark:border-amber-700/40 text-[10px] font-bold uppercase">
                            Pending
                          </span>
                          <p className="opacity-75 mt-1">
                            {don.location} • Group:{' '}
                            <strong className="font-mono text-[#761D32] dark:text-[#F4A5B5]">{don.bloodGroup}</strong> • Date: {don.date}
                          </p>
                        </div>
                        <span className="font-mono text-[11px] opacity-70">Donor: {don.donorId}</span>
                      </div>

                      {don.verificationNotes && (
                        <div
                          className="p-2.5 rounded-lg border text-xs opacity-80"
                          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                        >
                          Notes: {don.verificationNotes}
                        </div>
                      )}

                      {don.proofUrl && (
                        <div>
                          <button
                            type="button"
                            onClick={() => openProofPreview(don)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold text-[#761D32] dark:text-[#F4A5B5] hover:bg-[#761D32]/5 transition-colors"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <FileCheck2 className="w-3.5 h-3.5" />
                            <span>View Attached Blood Bank Proof Slip</span>
                          </button>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        <input
                          type="text"
                          placeholder="Add executive verification note..."
                          value={verificationNotes[don.id] || ''}
                          onChange={(e) => setVerificationNotes({ ...verificationNotes, [don.id]: e.target.value })}
                          className="flex-1 px-3 py-2 rounded-lg border text-xs"
                          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                        />
                        <button
                          onClick={() =>
                            onRejectDonation(don.id, verificationNotes[don.id] || 'Verification criteria not met')
                          }
                          className="px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <XCircle className="w-3.5 h-3.5 text-[#B92F45] dark:text-[#F4A5B5]" />
                          <span>Reject</span>
                        </button>
                        <button
                          onClick={() =>
                            onApproveDonation(don.id, verificationNotes[don.id] || 'Verified by Sondhani Admin Desk')
                          }
                          className="px-4 py-2 rounded-lg bg-[#1B5E44] hover:bg-[#144733] text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve &amp; Issue Certificate</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 3. BLOOD REQUESTS */}
          {activeTab === 'requests' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs opacity-75 tabular-nums">
                  {requests.length} total request{requests.length === 1 ? '' : 's'} ({openRequestsCount} open)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsvFile(
                      `sondhani-blood-requests-${new Date().toISOString().slice(0, 10)}.csv`,
                      ['ID', 'Blood Group', 'Units', 'Urgency', 'Status', 'Location', 'Requester', 'Phone', 'Required Date', 'Pledges'],
                      requests.map((r) => [
                        r.id,
                        r.bloodGroup,
                        r.unitsRequired,
                        r.urgency,
                        r.status,
                        r.hospitalLocation,
                        r.requesterName,
                        r.contactPhone,
                        `${r.requiredDate} ${r.requiredTime}`,
                        r.responsesCount,
                      ])
                    )
                  }
                  className="btn-tactile px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <Download className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5]" />
                  <span>Export Requests CSV</span>
                </button>
              </div>
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase text-white ${
                          req.urgency === 'critical'
                            ? 'bg-[#B92F45]'
                            : req.urgency === 'urgent'
                            ? 'bg-[#92621A]'
                            : 'bg-[#234036]'
                        }`}
                      >
                        {req.urgency}
                      </span>
                      <span className="font-bold text-sm">
                        {req.bloodGroup} — {req.unitsRequired} unit(s)
                      </span>
                      <span className="opacity-65">({req.responsesCount} pledges)</span>
                    </div>
                    <p className="opacity-80">{req.hospitalLocation}</p>
                    <p className="opacity-65 mt-0.5">
                      {req.requesterName} • {req.contactPhone} • {req.requiredTime}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={req.status}
                      onChange={(e) => onUpdateRequestStatus(req.id, e.target.value as RequestStatus)}
                      className="px-3 py-2 rounded-lg border text-xs font-semibold"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    >
                      <option value="pending">Pending</option>
                      <option value="verified">Verified</option>
                      <option value="active">Active</option>
                      <option value="partially_fulfilled">Partially Fulfilled</option>
                      <option value="fulfilled">Fulfilled</option>
                      <option value="rejected">Rejected</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. OFFICIAL NOTICES PUBLISHER */}
          {caps.canManageNotices && activeTab === 'notices' && (
            <div className="space-y-5">
              <form
                onSubmit={handleNoticeSubmit}
                className="p-5 border space-y-4 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <h2 className="text-sm font-bold">Publish New Official Notice</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold opacity-75 mb-1">Notice Title</label>
                    <input
                      type="text"
                      required
                      value={noticeTitle}
                      onChange={(e) => setNoticeTitle(e.target.value)}
                      placeholder="e.g. Urgent Blood Bank Stock Update"
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold opacity-75 mb-1">Severity</label>
                      <select
                        value={noticeSeverity}
                        onChange={(e) => setNoticeSeverity(e.target.value as NoticeSeverity)}
                        className="w-full px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                      >
                        <option value="info">Info</option>
                        <option value="urgent">Urgent</option>
                        <option value="critical">Critical</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold opacity-75 mb-1">Expires (Optional)</label>
                      <input
                        type="date"
                        value={noticeExpires}
                        onChange={(e) => setNoticeExpires(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold opacity-75 mb-1">Notice Message</label>
                  <textarea
                    rows={2}
                    required
                    value={noticeMessage}
                    onChange={(e) => setNoticeMessage(e.target.value)}
                    placeholder="Write official notice details for donors and visitors..."
                    className="w-full px-3 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={noticeShowBanner}
                        onChange={(e) => setNoticeShowBanner(e.target.checked)}
                      />
                      <span>Show Top Announcement Banner</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={noticePushBell}
                        onChange={(e) => setNoticePushBell(e.target.checked)}
                      />
                      <span>Push to Notification Bell</span>
                    </label>
                  </div>
                  <button type="submit" className="px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold">
                    Publish Notice
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {notices.map((n) => (
                  <div
                    key={n.id}
                    className="p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card)',
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-[#EFECE5] dark:bg-[#192029] text-[#202A29] dark:text-[#E2E6E4] text-[10px] font-bold uppercase">
                          {n.severity}
                        </span>
                        <span className="font-bold text-sm">{n.title}</span>
                      </div>
                      <p className="opacity-80 mt-1">{n.message}</p>
                      <p className="text-[11px] opacity-60 mt-1">
                        Published by {n.createdBy} ({n.createdByRole})
                      </p>
                    </div>
                    <button
                      onClick={() => onToggleNotice(n.id, !n.isActive)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 ${
                        n.isActive
                          ? 'border-[#8CA69A]/60 text-[#234036] dark:text-[#A3D1BD] bg-[#EAF3EF] dark:bg-[#142921]'
                          : 'border-[#E2DDD5] dark:border-[#232B33] opacity-75'
                      }`}
                    >
                      {n.isActive ? 'Active (Click to Pause)' : 'Paused (Click to Activate)'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. CAMPS MANAGER */}
          {activeTab === 'camps' && (
            <div className="space-y-5">
              {caps.canManageCamps ? (
                <form
                  onSubmit={handleCampSubmit}
                  className="p-5 border space-y-3 text-xs"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <h2 className="text-sm font-bold flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-violet-400" />
                    <span>Schedule New Donation Camp</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Camp Name"
                      value={campName}
                      onChange={(e) => setCampName(e.target.value)}
                      className="px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    />
                    <input
                      type="date"
                      required
                      value={campDate}
                      onChange={(e) => setCampDate(e.target.value)}
                      className="px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    />
                    <input
                      type="text"
                      required
                      placeholder="Time window (e.g. 9:00 AM - 4:00 PM)"
                      value={campTime}
                      onChange={(e) => setCampTime(e.target.value)}
                      className="px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    />
                    <input
                      type="text"
                      required
                      placeholder="Location"
                      value={campLocation}
                      onChange={(e) => setCampLocation(e.target.value)}
                      className="px-3 py-2 rounded-lg border"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Camp description and donor preparation notes..."
                    value={campDesc}
                    onChange={(e) => setCampDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                  <div className="flex justify-end">
                    <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-semibold">
                      Create Camp
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-4 rounded-xl border border-white/10 bg-[#181923] text-xs text-slate-400">
                  As Verification Admin, you can open camp rosters and scan/check in arriving donors. Scheduling new camps is reserved for President, General Secretary, and Super Admin.
                </div>
              )}

              <div className="space-y-2.5">
                {camps.map((c) => {
                  const isExpanded = activeRosterCampId === c.id;
                  const attendees = rosterMap[c.id] || [];
                  const rosterError = rosterErrorMap[c.id];
                  const isLoadingRoster = rosterLoadingId === c.id;

                  return (
                    <div
                      key={c.id}
                      className="p-4 border space-y-3 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        borderRadius: 'var(--radius-card)',
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm">{c.name}</div>
                          <div className="opacity-75 mt-0.5">
                            {c.date} • {c.time} • {c.location}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <div className="text-[11px] opacity-75 tabular-nums">
                            {c.registeredDonorsCount} Registered
                          </div>
                          {onLoadCampRoster && (
                            <button
                              type="button"
                              onClick={() => handleToggleRoster(c.id)}
                              className="btn-tactile px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            >
                              <UsersRound className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5]" />
                              <span>{isExpanded ? 'Hide Roster' : 'Roster & Check-In'}</span>
                            </button>
                          )}
                          {caps.canManageCamps && onUpdateCampStatus ? (
                            <select
                              value={c.status}
                              onChange={(e) =>
                                onUpdateCampStatus(c.id, e.target.value as 'upcoming' | 'live' | 'completed')
                              }
                              className="px-2.5 py-1.5 rounded-lg border text-xs font-semibold"
                              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                            >
                              <option value="upcoming">Upcoming</option>
                              <option value="live">Live Now</option>
                              <option value="completed">Completed</option>
                            </select>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 text-[10px] font-bold uppercase">
                              {c.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <div
                          className="p-3.5 rounded-xl border space-y-3 animate-fade-in"
                          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="font-bold flex items-center gap-1.5">
                              <QrCode className="w-4 h-4 text-[#761D32] dark:text-[#F4A5B5]" />
                              <span>Camp Desk QR / Donor ID Check-In</span>
                            </div>
                            {attendees.length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  downloadCsvFile(
                                    `camp-roster-${c.id}.csv`,
                                    ['Donor ID', 'Name', 'Blood Group', 'Batch', 'Area', 'Phone', 'Verified'],
                                    attendees.map((a) => [
                                      a.id,
                                      a.fullName,
                                      a.bloodGroup,
                                      a.batch,
                                      a.districtArea,
                                      a.phoneNumber,
                                      a.isVerifiedDonor ? 'Yes' : 'No',
                                    ])
                                  )
                                }
                                className="btn-tactile px-2.5 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 hover:bg-[#EFECE5] dark:hover:bg-[#192029] self-start sm:self-auto"
                                style={{ borderColor: 'var(--border-subtle)' }}
                              >
                                <Download className="w-3 h-3" />
                                <span>Export Roster CSV</span>
                              </button>
                            )}
                          </div>

                          {onCampCheckIn && (
                            c.status === 'completed' ? (
                              <div className="p-2.5 rounded-lg border border-[#E2DDD5] dark:border-[#232B33] bg-[#EFECE5]/60 dark:bg-[#192029] text-[11px] opacity-80">
                                This camp is marked completed — new check-ins are closed.
                              </div>
                            ) : (
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={checkInInput}
                                  onChange={(e) => setCheckInInput(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && checkInInput.trim() && !checkInBusy) {
                                      e.preventDefault();
                                      handleRunCampCheckIn(c.id, checkInInput);
                                    }
                                  }}
                                  placeholder="Scan/paste Camp QR payload (SONDHANI-SZMC-CAMP|...) or Donor ID..."
                                  className="flex-1 px-3 py-2 rounded-lg border text-xs font-mono"
                                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                                />
                                <button
                                  type="button"
                                  disabled={checkInBusy || !checkInInput.trim()}
                                  onClick={() => handleRunCampCheckIn(c.id, checkInInput)}
                                  className="btn-tactile px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold disabled:opacity-50 shrink-0"
                                >
                                  {checkInBusy ? 'Checking In...' : 'Log Check-In'}
                                </button>
                              </div>
                            )
                          )}

                          {checkInFeedback && (
                            <div
                              className={`p-2 rounded-lg text-[11px] border ${
                                checkInFeedback.ok
                                  ? 'bg-[#EAF3EF] dark:bg-[#142921] border-[#8CA69A]/50 text-[#234036] dark:text-[#A3D1BD]'
                                  : 'bg-[#B92F45]/10 border-[#B92F45]/35 text-[#B92F45] dark:text-[#F4A5B5]'
                              }`}
                            >
                              {checkInFeedback.msg}
                            </div>
                          )}

                          {isLoadingRoster ? (
                            <p className="text-[11px] opacity-65">Loading registered attendees...</p>
                          ) : rosterError ? (
                            <div className="p-2.5 rounded-lg border border-[#B92F45]/35 bg-[#B92F45]/10 text-[#B92F45] dark:text-[#F4A5B5] text-[11px] flex items-center justify-between gap-2">
                              <span>{rosterError}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveRosterCampId(null);
                                  handleToggleRoster(c.id);
                                }}
                                className="px-2 py-0.5 rounded bg-[#761D32] text-white font-semibold shrink-0"
                              >
                                Retry
                              </button>
                            </div>
                          ) : attendees.length === 0 ? (
                            <p className="text-[11px] opacity-65">No registered attendees logged for this camp yet.</p>
                          ) : (
                            <div className="divide-y max-h-48 overflow-y-auto" style={{ borderColor: 'var(--border-subtle)' }}>
                              {attendees.map((att) => {
                                const todayIso = new Date().toISOString().slice(0, 10);
                                const alreadyCheckedInToday = allDonations.some(
                                  (d) =>
                                    d.donorId === att.id &&
                                    d.location === c.name &&
                                    d.date === todayIso &&
                                    d.status !== 'rejected'
                                );
                                return (
                                  <div key={att.id} className="py-2 flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="font-semibold truncate">
                                        {att.fullName}{' '}
                                        <span className="font-mono text-[#761D32] dark:text-[#F4A5B5] font-bold ml-1">
                                          {att.bloodGroup}
                                        </span>
                                      </div>
                                      <div className="text-[11px] opacity-65 truncate">
                                        {att.batch} • {att.id}
                                      </div>
                                    </div>
                                    {onCampCheckIn && c.status !== 'completed' && (
                                      alreadyCheckedInToday ? (
                                        <span className="px-2.5 py-1 rounded-lg bg-[#EAF3EF] dark:bg-[#142921] border border-[#8CA69A]/50 text-[#234036] dark:text-[#A3D1BD] text-[11px] font-semibold shrink-0">
                                          Checked In
                                        </span>
                                      ) : (
                                        <button
                                          type="button"
                                          disabled={checkInBusy}
                                          onClick={() => handleRunCampCheckIn(c.id, att.id)}
                                          className="btn-tactile px-2.5 py-1 rounded-lg bg-[#1B5E44] hover:bg-[#144733] text-white text-[11px] font-semibold shrink-0 disabled:opacity-50"
                                        >
                                          Check In
                                        </button>
                                      )
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. DONORS REGISTRY & VERIFICATION DESK */}
          {activeTab === 'donors' && (
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative max-w-xs w-full">
                  <Search className="w-3.5 h-3.5 opacity-50 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={donorSearch}
                    onChange={(e) => setDonorSearch(e.target.value)}
                    placeholder="Filter donors by name, group, batch..."
                    className="w-full pl-8 pr-3 py-2 rounded-lg border text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {(
                    [
                      { id: 'all', label: `All (${donors.length})` },
                      { id: 'unverified', label: `Pending Verification (${unverifiedDonors.length})` },
                      { id: 'verified', label: `Verified (${donors.length - unverifiedDonors.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setDonorVerificationFilter(f.id)}
                      className={`btn-tactile px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                        donorVerificationFilter === f.id
                          ? 'theme-accent-bg text-white'
                          : 'border opacity-75 hover:opacity-100'
                      }`}
                      style={
                        donorVerificationFilter === f.id
                          ? undefined
                          : { backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }
                      }
                    >
                      {f.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      downloadCsvFile(
                        `sondhani-donors-roster-${new Date().toISOString().slice(0, 10)}.csv`,
                        ['ID', 'Full Name', 'Blood Group', 'Batch', 'Hostel / Area', 'Availability', 'Verified', 'Donations', 'Phone'],
                        filteredDonorsForExport.map((d) => [
                          d.id,
                          d.fullName,
                          d.bloodGroup,
                          d.batch,
                          d.districtArea,
                          d.availabilityStatus,
                          d.isVerifiedDonor ? 'Verified' : 'Pending',
                          d.donationCount,
                          d.phoneNumber,
                        ])
                      )
                    }
                    className="btn-tactile px-3 py-1.5 rounded-lg border font-semibold flex items-center gap-1.5 hover:bg-[#EFECE5] dark:hover:bg-[#192029]"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <Download className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5]" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              <div
                className="border overflow-x-auto"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <table className="w-full text-left text-xs">
                  <thead className="border-b opacity-75" style={{ borderColor: 'var(--border-subtle)' }}>
                    <tr>
                      <th className="py-3 px-4 font-semibold">Donor</th>
                      <th className="py-3 px-4 font-semibold">Blood Group</th>
                      <th className="py-3 px-4 font-semibold">Batch / Area</th>
                      <th className="py-3 px-4 font-semibold">Verification</th>
                      <th className="py-3 px-4 font-semibold">Contact</th>
                      <th className="py-3 px-4 font-semibold text-right">Donations</th>
                      {onVerifyDonor && <th className="py-3 px-4 font-semibold text-right">Action</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {donors
                      .filter((d) => {
                        if (donorVerificationFilter === 'unverified' && d.isVerifiedDonor) return false;
                        if (donorVerificationFilter === 'verified' && !d.isVerifiedDonor) return false;
                        return `${d.fullName} ${d.bloodGroup} ${d.batch} ${d.districtArea}`
                          .toLowerCase()
                          .includes(donorSearch.trim().toLowerCase());
                      })
                      .map((d) => (
                        <tr key={d.id} style={{ borderColor: 'var(--border-subtle)' }}>
                          <td className="py-3 px-4">
                            <div className="font-semibold">{d.fullName}</div>
                            <div className="text-[11px] opacity-65 uppercase">{d.role}</div>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-[#761D32] dark:text-[#F4A5B5]">
                            {d.bloodGroup}
                          </td>
                          <td className="py-3 px-4 opacity-80">
                            {d.batch} • {d.districtArea}
                          </td>
                          <td className="py-3 px-4">
                            {d.isVerifiedDonor ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EAF3EF] dark:bg-[#142921] text-[#234036] dark:text-[#A3D1BD] border border-[#8CA69A]/50 text-[10px] font-bold uppercase">
                                <CheckCircle2 className="w-3 h-3" />
                                Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF7E6] dark:bg-amber-950/40 text-[#92621A] dark:text-amber-300 border border-[#E5C98B] dark:border-amber-700/40 text-[10px] font-bold uppercase">
                                Pending
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-[11px] opacity-75">
                            {d.phoneNumber || 'Hidden'}
                          </td>
                          <td className="py-3 px-4 text-right font-bold tabular-nums">{d.donationCount}</td>
                          {onVerifyDonor && (
                            <td className="py-3 px-4 text-right">
                              <button
                                disabled={verifyingDonorId === d.id}
                                onClick={async () => {
                                  setVerifyingDonorId(d.id);
                                  await onVerifyDonor(d.id, !d.isVerifiedDonor);
                                  setVerifyingDonorId(null);
                                }}
                                className={`px-3 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                                  d.isVerifiedDonor
                                    ? 'border-[#E5C98B] dark:border-amber-700/50 text-[#92621A] dark:text-amber-300 hover:bg-[#FEF7E6] dark:hover:bg-amber-950/30'
                                    : 'border-[#8CA69A]/60 bg-[#EAF3EF] dark:bg-[#142921] text-[#234036] dark:text-[#A3D1BD] hover:opacity-90'
                                }`}
                              >
                                {verifyingDonorId === d.id
                                  ? 'Updating...'
                                  : d.isVerifiedDonor
                                  ? 'Revoke'
                                  : 'Verify Donor'}
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6B. EXECUTIVE PANELS (PRESIDENT, GENERAL SECRETARY, SUPER ADMIN) */}
          {isExecutive && activeTab === 'donor_stories' && onCreateVideoStory && onUpdateVideoStory && onDeleteVideoStory && (
            <DonorStoriesPanel
              posts={posts}
              donors={donors}
              accessToken={accessToken}
              onCreateVideoStory={onCreateVideoStory}
              onUpdateVideoStory={onUpdateVideoStory}
              onDeleteVideoStory={onDeleteVideoStory}
              onNotify={onNotify}
            />
          )}

          {isExecutive && isExecutiveSection(activeTab) && (
            <ExecutiveAdminPanels
              section={activeTab}
              authUser={authUser}
              donors={donors}
              certificates={certificates}
              posts={posts}
              communityReports={communityReports}
              onIssueCertificate={onIssueCertificate}
              onDeletePost={onDeletePost}
              onPinPost={onPinPost}
              onResolveReport={onResolveReport}
              onManageNormalAdminRole={onManageNormalAdminRole}
              certificateTemplate={siteContent.certificateTemplate}
              accessToken={accessToken}
              onSaveCertificateTemplate={onSaveCertificateTemplate}
              onResetCertificateTemplate={onResetCertificateTemplate}
              onNotify={onNotify}
            />
          )}

          {/* 6b. ZERO-CODE STUDIO HUB */}
          {activeTab === 'studio_hub' && hasAnyStudioPerm && studioState && onUpdateStudioDraft && onSaveStudioDraft && onPublishStudio && onOpenInlineEditor && onStudioReplaced && (
            <SuperAdminStudioHub
              studio={studioState}
              donors={donors}
              isSuperAdmin={isSuperAdmin}
              myPermissions={myStudioPermissions}
              accessToken={accessToken}
              onUpdateDraft={onUpdateStudioDraft}
              onSaveDraft={onSaveStudioDraft}
              onPublish={onPublishStudio}
              onOpenInlineEditor={onOpenInlineEditor}
              onStudioReplaced={onStudioReplaced}
              onNotify={onNotify}
            />
          )}

          {/* 7. SUPER ADMIN & BROADCAST SECTIONS */}
          {((isSuperAdmin && isSuperSection(activeTab)) ||
            (isExecutive && activeTab === 'notifications')) && (
            <SuperAdminStudioPanels
              section={activeTab as SuperAdminSection}
              currentDonorId={authUser.donorId}
              donors={donors}
              requests={requests}
              donations={allDonations}
              certificates={certificates}
              posts={posts}
              camps={camps}
              notices={notices}
              notifications={notifications}
              siteSettings={siteSettings}
              siteContent={siteContent}
              accessToken={accessToken}
              userActivityLogs={userActivityLogs}
              adminAuditLogs={adminAuditLogs}
              onPreviewSettings={onPreviewSettings}
              onSaveSiteSettings={onSaveSiteSettings}
              onResetSiteSettings={onResetSiteSettings}
              onPreviewSiteContent={onPreviewSiteContent}
              onSaveSiteContent={onSaveSiteContent}
              onResetSiteContent={onResetSiteContent}
              onChangeUserRole={onChangeUserRole}
              onChangeUserStatus={onChangeUserStatus}
              onBroadcastNotification={onBroadcastNotification}
              onEditRecord={onEditRecord}
              onDeleteRecord={onDeleteRecord}
              onCreateRecord={onCreateRecord}
            />
          )}
        </section>
      </div>

      <Modal
        isOpen={Boolean(proofPreview)}
        onClose={closeProofPreview}
        title="Donation Proof Slip"
        subtitle={proofPreview ? `Record ${proofPreview.donationId} • Donor ${proofPreview.donorId}` : undefined}
        maxWidthClass="max-w-2xl"
        footer={
          <>
            {proofPreview?.blobUrl && (
              <a
                href={proofPreview.blobUrl}
                download={`sondhani-proof-${proofPreview.donationId}${
                  proofPreview.mimeType.includes('pdf') ? '.pdf' : '.jpg'
                }`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#EFECE5] dark:bg-[#192029] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold hover:opacity-90"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </a>
            )}
            <button
              type="button"
              onClick={closeProofPreview}
              className="px-4 py-2 rounded-xl bg-[#761D32] text-white text-xs font-semibold hover:bg-[#5E1627]"
            >
              Close
            </button>
          </>
        }
      >
        {proofPreview?.loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs opacity-75">
            <Loader2 className="w-6 h-6 animate-spin text-[#761D32] dark:text-[#F4A5B5]" />
            <span>Loading protected proof file...</span>
          </div>
        ) : proofPreview?.error ? (
          <div className="p-4 rounded-xl bg-[#FDF2F4] dark:bg-[#221116] border border-[#B92F45]/35 text-xs text-[#641626] dark:text-[#FAD7DD]">
            {proofPreview.error}
          </div>
        ) : proofPreview?.blobUrl ? (
          proofPreview.mimeType.includes('pdf') ? (
            <iframe
              src={proofPreview.blobUrl}
              title={`Proof slip ${proofPreview.donationId}`}
              className="w-full h-[65vh] rounded-xl border border-[#E2DDD5] dark:border-[#232B33] bg-white"
            />
          ) : (
            <div className="rounded-xl overflow-hidden border border-[#E2DDD5] dark:border-[#232B33] bg-[#F7F5F1] dark:bg-[#0B0E11] flex items-center justify-center max-h-[65vh]">
              <img
                src={proofPreview.blobUrl}
                alt={`Donation proof slip for ${proofPreview.donationId}`}
                className="max-h-[64vh] w-auto object-contain"
              />
            </div>
          )
        ) : null}
      </Modal>
    </div>
  );
};
