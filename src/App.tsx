import React, { useCallback, useEffect, useState } from 'react';
import {
  AccountStatus,
  Achievement,
  AdminAuditLog,
  AuthUser,
  AvailabilityStatus,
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
} from './types';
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
} from './data/mockData';

// Layout & Auth components
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { Footer } from './components/common/Footer';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { NoticeBanner } from './components/common/NoticeBanner';
import { AuthModal } from './components/auth/AuthModal';

// Home components
import { EmergencyBanner } from './components/home/EmergencyBanner';
import { HeroSection } from './components/home/HeroSection';
import { LiveStatsSection } from './components/home/LiveStatsSection';
import { JourneySection } from './components/home/JourneySection';

// Blood / Directory components
import { FindBloodView } from './components/blood/FindBloodView';
import { RequestBloodModal } from './components/blood/RequestBloodModal';
import { EmergencyDetailModal } from './components/blood/EmergencyDetailModal';
import { DonorContactModal } from './components/blood/DonorContactModal';

// Donor & Identity components
import { DonorDashboardView } from './components/donor/DonorDashboardView';
import { DonorProfileView } from './components/donor/DonorProfileView';
import { RecordDonationModal } from './components/donor/RecordDonationModal';
import { OnboardingModal } from './components/donor/OnboardingModal';

// Achievement & Certificate components
import { AchievementUnlockModal } from './components/achievements/AchievementUnlockModal';
import { CertificateView } from './components/certificates/CertificateView';
import { VerifyCertificateModal } from './components/certificates/VerifyCertificateModal';

// Community, Leaderboard, Camps & Admin components
import { CommunityView } from './components/community/CommunityView';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { CampsView } from './components/camps/CampsView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';

export default function App() {
  // Navigation & Auth state (access token held exclusively in React memory)
  const [activeTab, setActiveTab] = useState<string>('home');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [bootstrapNeedsSuperAdmin, setBootstrapNeedsSuperAdmin] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Core Data state
  const [donors, setDonors] = useState<Donor[]>(INITIAL_DONORS);
  const [currentDonor, setCurrentDonor] = useState<Donor>(INITIAL_DONORS[0]);
  const [requests, setRequests] = useState<BloodRequest[]>(INITIAL_REQUESTS);
  const [donationRecords, setDonationRecords] = useState<DonationRecord[]>(INITIAL_DONATION_RECORDS);
  const [certificates, setCertificates] = useState<Certificate[]>(INITIAL_CERTIFICATES);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [camps, setCamps] = useState<DonationCamp[]>(INITIAL_CAMPS);
  const [notifications, setNotifications] = useState<InternalNotification[]>(INITIAL_NOTIFICATIONS);
  const [notices, setNotices] = useState<Notice[]>(INITIAL_NOTICES);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [userActivityLogs, setUserActivityLogs] = useState<UserActivityLog[]>(INITIAL_USER_ACTIVITY_LOGS);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminAuditLog[]>(INITIAL_ADMIN_AUDIT_LOGS);

  // Modals state
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [selectedEmergencyRequest, setSelectedEmergencyRequest] = useState<BloodRequest | null>(null);
  const [selectedDonorForContact, setSelectedDonorForContact] = useState<Donor | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyCertId, setVerifyCertId] = useState('SDN-CERT-2026-000142');
  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null);
  const [inspectedDonor, setInspectedDonor] = useState<Donor | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  }, []);

  const authHeaders = useCallback(
    (extra: Record<string, string> = {}): Record<string, string> => ({
      ...extra,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    }),
    [accessToken]
  );

  // Apply live siteSettings CSS custom properties + light/dark mode
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', siteSettings.themeMode === 'dark');
    root.setAttribute('data-theme', siteSettings.themeMode);
    root.style.setProperty('--bg-canvas', siteSettings.bgCanvas);
    root.style.setProperty('--bg-surface', siteSettings.bgSurface);
    root.style.setProperty('--text-primary', siteSettings.textPrimary);
    root.style.setProperty('--text-muted', siteSettings.textMuted);
    root.style.setProperty('--accent-primary', siteSettings.accentPrimary);
    root.style.setProperty('--accent-secondary', siteSettings.accentSecondary);
    root.style.setProperty('--border-subtle', siteSettings.borderSubtle);
    root.style.setProperty('--font-display', `'${siteSettings.displayFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-body', `'${siteSettings.bodyFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-mono', `'${siteSettings.monoFont}', ui-monospace, monospace`);
    root.style.setProperty('--font-scale', String(siteSettings.fontScale || 1));
    root.style.setProperty('--radius-card', `${siteSettings.borderRadius || 16}px`);
  }, [siteSettings]);

  const loadBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap', { headers: authHeaders() });
      if (!res.ok) return;
      const data = await res.json();
      if (!data || !data.persisted) return;

      setBootstrapNeedsSuperAdmin(Boolean(data.bootstrapNeedsSuperAdmin));
      if (Array.isArray(data.donors) && data.donors.length > 0) {
        setDonors(data.donors);
        if (authUser) {
          const matched = data.donors.find((d: Donor) => d.id === authUser.donorId);
          if (matched) setCurrentDonor(matched);
        } else {
          setCurrentDonor(data.donors[0]);
        }
      }
      if (Array.isArray(data.requests)) setRequests(data.requests);
      if (Array.isArray(data.donationRecords)) setDonationRecords(data.donationRecords);
      if (Array.isArray(data.certificates)) setCertificates(data.certificates);
      if (Array.isArray(data.posts)) setPosts(data.posts);
      if (Array.isArray(data.camps)) setCamps(data.camps);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      if (Array.isArray(data.notices)) setNotices(data.notices);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
    } catch {
      // Keep local preview defaults if server is unavailable
    }
  }, [authHeaders, authUser]);

  const loadSuperAdminOverview = useCallback(async () => {
    if (!accessToken || authUser?.role !== 'super_admin') return;
    try {
      const res = await fetch('/api/super-admin/overview', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.donors)) setDonors(data.donors);
      if (Array.isArray(data.requests)) setRequests(data.requests);
      if (Array.isArray(data.donationRecords)) setDonationRecords(data.donationRecords);
      if (Array.isArray(data.certificates)) setCertificates(data.certificates);
      if (Array.isArray(data.posts)) setPosts(data.posts);
      if (Array.isArray(data.camps)) setCamps(data.camps);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      if (Array.isArray(data.notices)) setNotices(data.notices);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      if (Array.isArray(data.userActivityLogs)) setUserActivityLogs(data.userActivityLogs);
      if (Array.isArray(data.adminAuditLogs)) setAdminAuditLogs(data.adminAuditLogs);
    } catch {
      // ignore network error
    }
  }, [accessToken, authUser?.role]);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    if (activeTab === 'admin' && authUser?.role === 'super_admin') {
      loadSuperAdminOverview();
    }
  }, [activeTab, authUser?.role, loadSuperAdminOverview]);

  const handleAuthSuccess = (payload: { accessToken: string; user: AuthUser; donor: Donor }) => {
    setAccessToken(payload.accessToken);
    setAuthUser(payload.user);
    setCurrentDonor(payload.donor);
    setDonors((prev) => {
      const exists = prev.some((d) => d.id === payload.donor.id);
      return exists ? prev.map((d) => (d.id === payload.donor.id ? payload.donor : d)) : [payload.donor, ...prev];
    });
    if (payload.user.role === 'super_admin') {
      setBootstrapNeedsSuperAdmin(false);
    }
    showToast(`Signed in as ${payload.user.fullName} (${payload.user.role.replace('_', ' ')}).`);
  };

  const handleLogout = async () => {
    if (accessToken) {
      fetch('/api/auth/logout', { method: 'POST', headers: authHeaders() }).catch(() => {});
    }
    setAccessToken(null);
    setAuthUser(null);
    setUserActivityLogs([]);
    setAdminAuditLogs([]);
    if (activeTab === 'admin') setActiveTab('home');
    showToast('Signed out.');
  };

  // Emergency request banner calculation
  const criticalRequest = requests.find(
    (r) => r.urgency === 'critical' && (r.status === 'verified' || r.status === 'active')
  );

  // Create Blood Request
  const handleCreateBloodRequest = async (
    newReq: Omit<BloodRequest, 'id' | 'createdAt' | 'responsesCount'>
  ) => {
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ ...newReq, donorId: currentDonor.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setRequests((prev) => [data.request, ...prev]);
        setNotifications((prev) => [data.notification, ...prev]);
        showToast(`Blood requirement for ${newReq.bloodGroup} broadcasted to SZMC donor network.`);
        return;
      }
    } catch {
      // ignore
    }
    showToast('Unable to submit blood request right now.');
  };

  // Pledge Response to Emergency Request
  const handlePledgeEmergency = async (requestId: string) => {
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(requestId)}/pledge`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      if (res.ok) {
        const data = await res.json();
        setRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, responsesCount: data.responsesCount } : r))
        );
      }
    } catch {
      // ignore
    }
    showToast('Thank you! Emergency triage desk and the patient attendant have been alerted.');
    setSelectedEmergencyRequest(null);
  };

  // Submit Donation (Donor)
  const handleSubmitDonation = async (
    newDonation: Omit<DonationRecord, 'id' | 'status' | 'verifiedBy' | 'verifiedDate'>
  ) => {
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newDonation),
      });
      if (res.ok) {
        const data = await res.json();
        setDonationRecords((prev) => [data.record, ...prev]);
        setNotifications((prev) => [data.notification, ...prev]);
        showToast('Donation submitted for Admin verification.');
        return;
      }
    } catch {
      // ignore
    }
    showToast('Unable to submit donation right now.');
  };

  // Admin: Approve Donation (server-authoritative)
  const handleApproveDonation = async (donationId: string, notes: string) => {
    const res = await fetch(`/api/admin/donations/${encodeURIComponent(donationId)}/approve`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ notes }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || 'Failed to verify donation.');
      return;
    }

    setDonationRecords((prev) => prev.map((d) => (d.id === donationId ? data.donation : d)));
    setDonors((prev) => prev.map((d) => (d.id === data.donor.id ? data.donor : d)));
    if (currentDonor.id === data.donor.id) setCurrentDonor(data.donor);
    if (data.certificate) setCertificates((prev) => [data.certificate, ...prev]);
    if (data.notification) setNotifications((prev) => [data.notification, ...prev]);

    if (data.unlockedAchievement) {
      setUnlockedAchievement(data.unlockedAchievement);
    } else {
      showToast(`Donation verified! ${data.donor.fullName} now has ${data.donor.donationCount} verified donations.`);
    }
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Reject Donation
  const handleRejectDonation = async (donationId: string, reason: string) => {
    const res = await fetch(`/api/admin/donations/${encodeURIComponent(donationId)}/reject`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ reason }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err?.error || 'Failed to reject donation.');
      return;
    }
    setDonationRecords((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? { ...d, status: 'rejected', verificationNotes: reason, verifiedBy: authUser?.fullName }
          : d
      )
    );
    showToast('Donation rejected and recorded in audit log.');
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Update Blood Request Status
  const handleUpdateRequestStatus = async (requestId: string, status: RequestStatus) => {
    const res = await fetch(`/api/admin/requests/${encodeURIComponent(requestId)}/status`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err?.error || 'Failed to update blood request status.');
      return;
    }
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status, verifiedBy: authUser?.fullName } : r))
    );
    showToast(`Blood request status updated to ${status}.`);
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Create Camp
  const handleCreateCamp = async (campPayload: {
    name: string;
    date: string;
    time: string;
    location: string;
    organizer: string;
    description: string;
    status: 'upcoming' | 'live' | 'completed';
  }) => {
    const res = await fetch('/api/admin/camps', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(campPayload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || 'Failed to create camp.');
      return;
    }
    setCamps((prev) => [data.camp, ...prev]);
    showToast(`Camp "${data.camp.name}" published.`);
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Publish Notice
  const handlePublishNotice = async (noticePayload: {
    title: string;
    message: string;
    severity: NoticeSeverity;
    showBanner: boolean;
    pushNotification: boolean;
    expiresAt?: string;
  }) => {
    const res = await fetch('/api/admin/notices', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(noticePayload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || 'Failed to publish notice.');
      return;
    }
    setNotices((prev) => [data.notice, ...prev]);
    if (data.notification) setNotifications((prev) => [data.notification, ...prev]);
    showToast('Official notice published.');
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Toggle Notice Active
  const handleToggleNotice = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/notices/${encodeURIComponent(id)}/toggle`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ isActive }),
    });
    if (!res.ok) {
      showToast('Failed to update notice state.');
      return;
    }
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, isActive } : n)));
    showToast(isActive ? 'Notice activated.' : 'Notice paused.');
  };

  // Super Admin: Save / Reset Site Settings
  const handleSaveSiteSettings = async (settings: SiteSettings) => {
    const res = await fetch('/api/super-admin/site-settings', {
      method: 'PUT',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || 'Failed to save site appearance settings.');
      return;
    }
    setSiteSettings(data.siteSettings);
    showToast('Website theme, typography, and institutional settings published live.');
    loadSuperAdminOverview();
  };

  const handleResetSiteSettings = async () => {
    const res = await fetch('/api/super-admin/site-settings/reset', {
      method: 'POST',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || 'Failed to reset site settings.');
      return;
    }
    setSiteSettings(data.siteSettings);
    showToast('Site appearance reset to system defaults.');
    loadSuperAdminOverview();
  };

  // Super Admin: Role & Account Status
  const handleChangeUserRole = async (donorId: string, role: UserRole) => {
    const res = await fetch(`/api/super-admin/users/${encodeURIComponent(donorId)}/role`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to change user role.');
      return;
    }
    setDonors((prev) => prev.map((d) => (d.id === donorId ? { ...d, role } : d)));
    showToast(`Updated user role to ${role}.`);
    loadSuperAdminOverview();
  };

  const handleChangeUserStatus = async (donorId: string, accountStatus: AccountStatus) => {
    const res = await fetch(`/api/super-admin/users/${encodeURIComponent(donorId)}/status`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ accountStatus }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to update account status.');
      return;
    }
    setDonors((prev) => prev.map((d) => (d.id === donorId ? { ...d, accountStatus } : d)));
    showToast(`Account ${accountStatus}.`);
    loadSuperAdminOverview();
  };

  // Super Admin: Broadcast Notification
  const handleBroadcastNotification = async (payload: {
    title: string;
    message: string;
    type: 'system' | 'notice' | 'emergency';
    userId: string;
  }) => {
    const res = await fetch('/api/super-admin/notifications/broadcast', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data?.error || 'Failed to broadcast notification.');
      return;
    }
    setNotifications((prev) => [data.notification, ...prev]);
    showToast('Notification broadcast delivered.');
    loadSuperAdminOverview();
  };

  // Super Admin: Full CRUD Edit & Delete
  const handleEditRecord = async (table: string, id: string, updates: Record<string, unknown>) => {
    const res = await fetch(`/api/super-admin/records/${encodeURIComponent(table)}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(updates),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to update record.');
      return;
    }
    showToast(`Updated record ${id} in ${table}.`);
    loadSuperAdminOverview();
  };

  const handleDeleteRecord = async (table: string, id: string) => {
    const res = await fetch(`/api/super-admin/records/${encodeURIComponent(table)}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to delete record.');
      return;
    }
    showToast(`Deleted record ${id} from ${table}.`);
    loadSuperAdminOverview();
  };

  // Community Posts
  const handleLikePost = (postId: string) => {
    let nextHasLiked = false;
    let nextLikesCount = 0;
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          nextHasLiked = !p.hasLiked;
          nextLikesCount = nextHasLiked ? p.likesCount + 1 : p.likesCount - 1;
          return { ...p, hasLiked: nextHasLiked, likesCount: nextLikesCount };
        }
        return p;
      })
    );
    fetch(`/api/posts/${encodeURIComponent(postId)}/like`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ hasLiked: nextHasLiked, likesCount: nextLikesCount }),
    }).catch(() => {});
  };

  const handleAddComment = (postId: string, text: string) => {
    const newComment = {
      id: `c-${Date.now()}`,
      authorName: currentDonor.fullName,
      authorAvatar: currentDonor.avatarUrl,
      content: text,
      timestamp: 'Just now',
    };
    let updatedComments: CommunityPost['comments'] = [newComment];
    setPosts(
      posts.map((p) => {
        if (p.id === postId) {
          updatedComments = [...p.comments, newComment];
          return { ...p, comments: updatedComments };
        }
        return p;
      })
    );
    fetch(`/api/posts/${encodeURIComponent(postId)}/comments`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ comments: updatedComments }),
    }).catch(() => {});
  };

  const handleCreatePost = async (
    newPost: Omit<CommunityPost, 'id' | 'likesCount' | 'comments' | 'timestamp'>
  ) => {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(newPost),
    });
    if (res.ok) {
      const data = await res.json();
      setPosts((prev) => [data.post, ...prev]);
    }
  };

  // Camp Registration
  const handleToggleCampRegister = (campId: string) => {
    let nextRegistered = false;
    let nextCount = 0;
    setCamps(
      camps.map((c) => {
        if (c.id === campId) {
          nextRegistered = !c.isRegistered;
          nextCount = nextRegistered ? c.registeredDonorsCount + 1 : c.registeredDonorsCount - 1;
          return { ...c, isRegistered: nextRegistered, registeredDonorsCount: nextCount };
        }
        return c;
      })
    );
    fetch(`/api/camps/${encodeURIComponent(campId)}/toggle-register`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ isRegistered: nextRegistered, registeredDonorsCount: nextCount }),
    }).catch(() => {});
  };

  // Change Donor Status
  const handleStatusChange = async (status: AvailabilityStatus) => {
    if (!accessToken) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to update your availability status.');
      return;
    }
    const res = await fetch(`/api/donors/${encodeURIComponent(currentDonor.id)}/status`, {
      method: 'PATCH',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      showToast('Failed to update availability status.');
      return;
    }
    const updated = { ...currentDonor, availabilityStatus: status };
    setCurrentDonor(updated);
    setDonors(donors.map((d) => (d.id === currentDonor.id ? updated : d)));
  };

  // Onboarding Complete
  const handleOnboardingComplete = async (newData: Partial<Donor>) => {
    if (!accessToken) {
      setIsAuthModalOpen(true);
      showToast('Please sign in or create an account to register your donor profile.');
      return;
    }
    const res = await fetch('/api/donors/onboard', {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(newData),
    });
    if (res.ok) {
      const data = await res.json();
      setCurrentDonor(data.donor);
      setDonors((prev) => prev.map((d) => (d.id === data.donor.id ? data.donor : d)));
      setActiveTab('profile');
      showToast('Donor profile updated.');
    }
  };

  return (
    <div
      className="site-shell min-h-screen flex flex-col selection:bg-red-600 selection:text-white"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Top Navbar */}
      <Navbar
        currentTab={activeTab}
        setCurrentTab={(tab) => {
          if (tab === 'emergency_requests') {
            setIsRequestModalOpen(true);
            setActiveTab('find_blood');
          } else {
            setActiveTab(tab);
          }
          setInspectedDonor(null);
        }}
        currentDonor={currentDonor}
        authUser={authUser}
        notifications={notifications}
        siteSettings={siteSettings}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
        onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Official Notices Banner */}
      <NoticeBanner notices={notices} onOpenNotifications={() => setIsNotificationDrawerOpen(true)} />

      {/* Critical Emergency Banner */}
      {siteSettings.showEmergencyBanner && (
        <EmergencyBanner
          urgentRequest={criticalRequest}
          onRespond={(req) => setSelectedEmergencyRequest(req)}
          onViewAll={() => setActiveTab('find_blood')}
        />
      )}

      {/* Main View Area */}
      <main className="flex-1 pb-20 md:pb-8">
        {activeTab === 'home' && (
          <div className="space-y-4">
            <HeroSection
              siteSettings={siteSettings}
              onFindBlood={() => setActiveTab('find_blood')}
              onBecomeDonor={() => {
                if (!authUser) setIsAuthModalOpen(true);
                else setIsOnboardingModalOpen(true);
              }}
            />
            {siteSettings.showLiveStats && <LiveStatsSection />}
            {siteSettings.showJourneySection && (
              <JourneySection
                onStartJourney={() => {
                  if (!authUser) setIsAuthModalOpen(true);
                  else setIsOnboardingModalOpen(true);
                }}
                onExploreCommunity={() => setActiveTab('community')}
              />
            )}
          </div>
        )}

        {(activeTab === 'find-blood' || activeTab === 'find_blood' || activeTab === 'emergency_requests') && (
          <FindBloodView
            donors={donors}
            onRequestBlood={() => setIsRequestModalOpen(true)}
            onSelectDonor={(donor) => {
              setInspectedDonor(donor);
              setActiveTab('profile');
            }}
            onOpenContactModal={(donor) => setSelectedDonorForContact(donor)}
          />
        )}

        {activeTab === 'dashboard' && (
          <DonorDashboardView
            currentDonor={currentDonor}
            donationHistory={donationRecords.filter((d) => d.donorId === currentDonor.id)}
            certificates={certificates.filter((c) => c.donorId === currentDonor.id)}
            onOpenRecordDonation={() => setIsRecordModalOpen(true)}
            onRequestBlood={() => setIsRequestModalOpen(true)}
            onViewCertificates={() => setActiveTab('profile')}
            onViewProfile={() => setActiveTab('profile')}
            onStatusChange={handleStatusChange}
          />
        )}

        {activeTab === 'profile' && (
          <DonorProfileView
            donor={inspectedDonor || currentDonor}
            donationHistory={donationRecords.filter(
              (d) => d.donorId === (inspectedDonor ? inspectedDonor.id : currentDonor.id)
            )}
            certificates={certificates.filter(
              (c) => c.donorId === (inspectedDonor ? inspectedDonor.id : currentDonor.id)
            )}
            onOpenCertificate={(cert) => setSelectedCertificate(cert)}
            onOpenRecordDonation={() => setIsRecordModalOpen(true)}
            isOwner={(!inspectedDonor || inspectedDonor.id === currentDonor.id) && Boolean(authUser)}
          />
        )}

        {activeTab === 'community' && (
          <CommunityView
            posts={posts}
            currentDonor={currentDonor}
            onLikePost={handleLikePost}
            onAddComment={handleAddComment}
            onCreatePost={handleCreatePost}
            onNotify={showToast}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            donors={donors}
            onSelectDonor={(donor) => {
              setInspectedDonor(donor);
              setActiveTab('profile');
            }}
          />
        )}

        {activeTab === 'camps' && <CampsView camps={camps} onToggleRegister={handleToggleCampRegister} />}

        {activeTab === 'admin' && (
          <AdminDashboardView
            authUser={authUser}
            pendingDonations={donationRecords.filter((d) => d.status === 'pending')}
            allDonations={donationRecords}
            requests={requests}
            donors={donors}
            certificates={certificates}
            posts={posts}
            camps={camps}
            notices={notices}
            notifications={notifications}
            siteSettings={siteSettings}
            userActivityLogs={userActivityLogs}
            adminAuditLogs={adminAuditLogs}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onApproveDonation={handleApproveDonation}
            onRejectDonation={handleRejectDonation}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onCreateCamp={handleCreateCamp}
            onPublishNotice={handlePublishNotice}
            onToggleNotice={handleToggleNotice}
            onPreviewSettings={setSiteSettings}
            onSaveSiteSettings={handleSaveSiteSettings}
            onResetSiteSettings={handleResetSiteSettings}
            onChangeUserRole={handleChangeUserRole}
            onChangeUserStatus={handleChangeUserStatus}
            onBroadcastNotification={handleBroadcastNotification}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
          />
        )}
      </main>

      <Footer
        siteSettings={siteSettings}
        setCurrentTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
      />

      <MobileNav
        currentTab={activeTab}
        setCurrentTab={(tab) => {
          if (tab === 'emergency_requests') {
            setIsRequestModalOpen(true);
            setActiveTab('find_blood');
          } else {
            setActiveTab(tab);
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
        notifications={notifications}
        onMarkAllRead={() => {
          setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
          fetch('/api/notifications/read-all', { method: 'PATCH', headers: authHeaders() }).catch(() => {});
        }}
        onMarkAsRead={(id) => {
          setNotifications(notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
          fetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
            method: 'PATCH',
            headers: authHeaders(),
          }).catch(() => {});
        }}
        onSelectNotification={(notif) => {
          if (notif.type === 'emergency') {
            const req = requests.find((r) => r.urgency === 'critical') || requests[0];
            setSelectedEmergencyRequest(req);
          } else if (notif.type === 'certificate') {
            setSelectedCertificate(certificates[0]);
          } else if (notif.type === 'achievement') {
            setActiveTab('profile');
          }
          setIsNotificationDrawerOpen(false);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        bootstrapNeedsSuperAdmin={bootstrapNeedsSuperAdmin}
        onAuthSuccess={handleAuthSuccess}
      />

      <RequestBloodModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmit={handleCreateBloodRequest}
      />

      <EmergencyDetailModal
        request={selectedEmergencyRequest}
        onClose={() => setSelectedEmergencyRequest(null)}
        onPledgeResponse={() => {
          if (selectedEmergencyRequest) handlePledgeEmergency(selectedEmergencyRequest.id);
        }}
      />

      <DonorContactModal
        donor={selectedDonorForContact}
        onClose={() => setSelectedDonorForContact(null)}
      />

      <RecordDonationModal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        currentDonorId={currentDonor.id}
        currentDonationCount={currentDonor.donationCount}
        donorBloodGroup={currentDonor.bloodGroup}
        onSubmit={handleSubmitDonation}
      />

      <OnboardingModal
        isOpen={isOnboardingModalOpen}
        onClose={() => setIsOnboardingModalOpen(false)}
        onComplete={handleOnboardingComplete}
      />

      <CertificateView
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
        onOpenVerify={(certId) => {
          setVerifyCertId(certId);
          setIsVerifyModalOpen(true);
        }}
      />

      <VerifyCertificateModal
        isOpen={isVerifyModalOpen}
        onClose={() => setIsVerifyModalOpen(false)}
        certificateId={verifyCertId}
        certificates={certificates}
      />

      <AchievementUnlockModal
        achievement={unlockedAchievement}
        onClose={() => setUnlockedAchievement(null)}
        onViewCertificate={() => {
          const matchCert =
            certificates.find((c) => c.achievementName === unlockedAchievement?.name) || certificates[0];
          setSelectedCertificate(matchCert);
        }}
      />

      {toastMessage && (
        <div
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 max-w-sm rounded-2xl border px-4 py-3 text-xs font-medium shadow-2xl"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent-primary)',
            color: 'var(--text-primary)',
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
