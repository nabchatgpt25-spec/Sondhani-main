import React, { useState } from 'react';
import {
  ShieldCheck,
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
  Lock,
  Crown,
  Plus,
  Search,
} from 'lucide-react';
import {
  AccountStatus,
  AdminAuditLog,
  AuthUser,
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
  UserActivityLog,
  UserRole,
} from '../../types';
import { SuperAdminSection, SuperAdminStudioPanels } from './SuperAdminStudioPanels';

type AdminTab =
  | 'overview'
  | 'verification'
  | 'requests'
  | 'notices'
  | 'camps'
  | 'donors'
  | SuperAdminSection;

interface AdminDashboardViewProps {
  authUser: AuthUser | null;
  pendingDonations: DonationRecord[];
  allDonations: DonationRecord[];
  requests: BloodRequest[];
  donors: Donor[];
  certificates: Certificate[];
  posts: CommunityPost[];
  camps: DonationCamp[];
  notices: Notice[];
  notifications: InternalNotification[];
  siteSettings: SiteSettings;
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
  onPreviewSettings: (settings: SiteSettings) => void;
  onSaveSiteSettings: (settings: SiteSettings) => Promise<void>;
  onResetSiteSettings: () => Promise<void>;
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
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  authUser,
  pendingDonations = [],
  allDonations = [],
  requests = [],
  donors = [],
  certificates = [],
  posts = [],
  camps = [],
  notices = [],
  notifications = [],
  siteSettings,
  userActivityLogs = [],
  adminAuditLogs = [],
  onOpenAuth,
  onApproveDonation,
  onRejectDonation,
  onUpdateRequestStatus,
  onCreateCamp,
  onUpdateCampStatus,
  onVerifyDonor,
  onPublishNotice,
  onToggleNotice,
  onPreviewSettings,
  onSaveSiteSettings,
  onResetSiteSettings,
  onChangeUserRole,
  onChangeUserStatus,
  onBroadcastNotification,
  onEditRecord,
  onDeleteRecord,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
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

  // Camp composer form
  const [campName, setCampName] = useState('');
  const [campDate, setCampDate] = useState('');
  const [campTime, setCampTime] = useState('9:00 AM - 4:00 PM');
  const [campLocation, setCampLocation] = useState('SZMC Campus, Bogura');
  const [campDesc, setCampDesc] = useState('');

  const isAdminOrSuper = authUser?.role === 'admin' || authUser?.role === 'super_admin';
  const isSuperAdmin = authUser?.role === 'super_admin';

  if (!authUser || !isAdminOrSuper) {
    return (
      <div className="py-16 max-w-xl mx-auto px-4 text-center space-y-5">
        <div
          className="p-8 border space-y-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="w-12 h-12 rounded-2xl theme-accent-gradient text-white flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold">Restricted Admin & Governance Portal</h1>
          <p className="text-xs opacity-75 leading-relaxed">
            {authUser
              ? `You are currently signed in as ${authUser.email} (role: ${authUser.role}). Only authorized Admin or Super Admin accounts can access this portal.`
              : 'Sign in with an authorized Admin or Super Admin email and password via Supabase Auth to access verification, notices, and site controls.'}
          </p>
          {!authUser && (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl theme-accent-bg text-white text-xs font-semibold"
            >
              Sign In with Email & Password
            </button>
          )}
        </div>
      </div>
    );
  }

  const verifiedDonationsCount = allDonations.filter((d) => d.status === 'verified').length;
  const activeDonorsCount = donors.filter((d) => d.availabilityStatus === 'available').length;
  const openRequestsCount = requests.filter((r) => r.status !== 'fulfilled' && r.status !== 'rejected').length;
  const unverifiedDonors = donors.filter((d) => !d.isVerifiedDonor && d.accountStatus !== 'suspended');

  const adminNavItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'verification',
      label: 'Pending Verifications',
      icon: <CheckCircle2 className="w-4 h-4" />,
      badge: pendingDonations.length + unverifiedDonors.length,
    },
    { id: 'requests', label: 'Blood Requests', icon: <Droplet className="w-4 h-4" /> },
    { id: 'notices', label: 'Official Notices', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'camps', label: 'Donation Camps', icon: <Tent className="w-4 h-4" /> },
    { id: 'donors', label: 'Donors Registry', icon: <Users className="w-4 h-4" /> },
  ];

  const superAdminNavItems: Array<{ id: SuperAdminSection; label: string; icon: React.ReactNode }> = [
    { id: 'data_explorer', label: 'Full Data CRUD', icon: <Database className="w-4 h-4" /> },
    { id: 'roles_access', label: 'Roles & Access', icon: <UserCog className="w-4 h-4" /> },
    { id: 'appearance', label: 'Colors, Fonts & Site', icon: <Palette className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notification Broadcast', icon: <Send className="w-4 h-4" /> },
    { id: 'tracking', label: 'User Tracking & Audits', icon: <Activity className="w-4 h-4" /> },
  ];

  const isSuperSection = (tab: AdminTab): tab is SuperAdminSection =>
    ['data_explorer', 'roles_access', 'appearance', 'notifications', 'tracking'].includes(tab);

  const activeLabel =
    adminNavItems.find((i) => i.id === activeTab)?.label ||
    superAdminNavItems.find((i) => i.id === activeTab)?.label ||
    'Overview';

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* 260px Sidebar Navigation */}
        <aside className="w-full lg:w-[260px] shrink-0 space-y-4">
          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl theme-accent-gradient text-white flex items-center justify-center shrink-0">
                {isSuperAdmin ? <Crown className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{authUser.fullName}</div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-red-400">
                  {isSuperAdmin ? 'Super Admin' : 'Admin Desk'}
                </div>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="text-[10px] font-bold uppercase tracking-wider opacity-55 px-2 pb-1">
                Operations
              </div>
              {adminNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                    activeTab === item.id ? 'theme-accent-bg text-white font-semibold' : 'opacity-80 hover:bg-white/5'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-black/30 text-[10px] font-bold tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {isSuperAdmin && (
              <div className="space-y-1 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 px-2 pb-1">
                  Super Admin Controls
                </div>
                {superAdminNavItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
                      activeTab === item.id ? 'theme-accent-bg text-white font-semibold' : 'opacity-80 hover:bg-white/5'
                    }`}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Main Workspace */}
        <section className="flex-1 min-w-0 space-y-6">
          {/* Breadcrumb Header */}
          <div
            className="px-5 py-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <div>
              <div className="text-[11px] opacity-65 font-medium">
                Governance / {isSuperAdmin ? 'Super Admin' : 'Admin'} / {activeLabel}
              </div>
              <h1 className="text-xl font-bold tracking-tight mt-0.5">{activeLabel}</h1>
            </div>
            <div className="text-xs opacity-75">
              Access Scope:{' '}
              <strong className="font-semibold text-red-400">
                {isSuperAdmin
                  ? 'Full Unrestricted Access'
                  : 'Verification, Requests, Camps & Notices'}
              </strong>
            </div>
          </div>

          {/* 1. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div
                  className="p-4 border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div className="text-[11px] uppercase tracking-wider opacity-70 font-semibold">Total Donors</div>
                  <div className="text-2xl font-bold mt-1 tabular-nums">{donors.length}</div>
                  <div className="text-[11px] text-emerald-400 mt-0.5 tabular-nums">{activeDonorsCount} Available</div>
                </div>
                <div
                  className="p-4 border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div className="text-[11px] uppercase tracking-wider opacity-70 font-semibold">Pending Queue</div>
                  <div className="text-2xl font-bold text-amber-400 mt-1 tabular-nums">
                    {pendingDonations.length + unverifiedDonors.length}
                  </div>
                  <div className="text-[11px] opacity-65 mt-0.5 tabular-nums">
                    {pendingDonations.length} donations • {unverifiedDonors.length} donors
                  </div>
                </div>
                <div
                  className="p-4 border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div className="text-[11px] uppercase tracking-wider opacity-70 font-semibold">Verified Donations</div>
                  <div className="text-2xl font-bold mt-1 tabular-nums">{verifiedDonationsCount}</div>
                  <div className="text-[11px] opacity-65 mt-0.5">Audit compliant</div>
                </div>
                <div
                  className="p-4 border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div className="text-[11px] uppercase tracking-wider opacity-70 font-semibold">Active Requests</div>
                  <div className="text-2xl font-bold text-red-400 mt-1 tabular-nums">{openRequestsCount}</div>
                  <div className="text-[11px] opacity-65 mt-0.5 tabular-nums">{notices.filter((n) => n.isActive).length} Live Notices</div>
                </div>
              </div>

              <div
                className="p-5 border space-y-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <h2 className="text-sm font-bold">Role Capabilities Summary</h2>
                <p className="text-xs opacity-75 leading-relaxed">
                  {isSuperAdmin
                    ? 'As Super Admin, you hold unrestricted authority over all platform tables, user role assignments, account suspensions, live color/font/copy customization, notification broadcasts, and legal session & admin audit trails.'
                    : 'As Admin, you can verify or reject pending donations, update blood request fulfillment statuses, organize blood donation camps, publish official notices, and inspect the SZMC donor registry.'}
                </p>
              </div>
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
                          <span className="px-2 py-0.5 rounded bg-red-600/20 text-red-400 font-bold">
                            {d.bloodGroup}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-bold uppercase">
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
                          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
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
                    <CheckCircle2 className="w-9 h-9 text-emerald-400 mx-auto mb-2" />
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
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-bold uppercase">
                            Pending
                          </span>
                          <p className="opacity-75 mt-1">
                            {don.location} • Group: <strong className="text-red-400">{don.bloodGroup}</strong> • Date: {don.date}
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
                          className="px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-white/5"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <XCircle className="w-3.5 h-3.5 text-rose-400" />
                          <span>Reject</span>
                        </button>
                        <button
                          onClick={() =>
                            onApproveDonation(don.id, verificationNotes[don.id] || 'Verified by Sondhani Admin Desk')
                          }
                          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Issue Certificate</span>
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
                            ? 'bg-red-600'
                            : req.urgency === 'urgent'
                            ? 'bg-amber-600'
                            : 'bg-emerald-600'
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
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 4. OFFICIAL NOTICES PUBLISHER */}
          {activeTab === 'notices' && (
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
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold uppercase">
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
                          ? 'border-emerald-500/40 text-emerald-400'
                          : 'border-neutral-500/40 opacity-70'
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
                  <Plus className="w-4 h-4 text-red-400" />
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
                  <button type="submit" className="px-4 py-2 rounded-lg theme-accent-bg text-white font-semibold">
                    Create Camp
                  </button>
                </div>
              </form>

              <div className="space-y-2.5">
                {camps.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 border flex items-center justify-between gap-3 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: 'var(--radius-card)',
                    }}
                  >
                    <div>
                      <div className="font-bold text-sm">{c.name}</div>
                      <div className="opacity-75 mt-0.5">
                        {c.date} • {c.time} • {c.location}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-[11px] opacity-75 tabular-nums">
                          {c.registeredDonorsCount} Registered
                        </div>
                      </div>
                      {onUpdateCampStatus ? (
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
                        <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-bold uppercase">
                          {c.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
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
                      className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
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
                          <td className="py-3 px-4 font-bold text-red-400">{d.bloodGroup}</td>
                          <td className="py-3 px-4 opacity-80">
                            {d.batch} • {d.districtArea}
                          </td>
                          <td className="py-3 px-4">
                            {d.isVerifiedDonor ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase">
                                <CheckCircle2 className="w-3 h-3" />
                                Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-bold uppercase">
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
                                    ? 'border-amber-500/40 text-amber-300 hover:bg-amber-500/10'
                                    : 'border-emerald-500/40 bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30'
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

          {/* 7. SUPER ADMIN EXCLUSIVE SECTIONS */}
          {isSuperAdmin && isSuperSection(activeTab) && (
            <SuperAdminStudioPanels
              section={activeTab}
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
              userActivityLogs={userActivityLogs}
              adminAuditLogs={adminAuditLogs}
              onPreviewSettings={onPreviewSettings}
              onSaveSiteSettings={onSaveSiteSettings}
              onResetSiteSettings={onResetSiteSettings}
              onChangeUserRole={onChangeUserRole}
              onChangeUserStatus={onChangeUserStatus}
              onBroadcastNotification={onBroadcastNotification}
              onEditRecord={onEditRecord}
              onDeleteRecord={onDeleteRecord}
            />
          )}
        </section>
      </div>
    </div>
  );
};
