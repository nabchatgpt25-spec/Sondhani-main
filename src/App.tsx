import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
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
  StatsSummary,
  UserActivityLog,
  UserRole,
} from './types';
import { DEFAULT_SITE_SETTINGS } from './data/mockData';
import { parseAuthCallbackFromUrl, stripAuthCallbackParams } from './utils/authUrl';
import { cacheBootstrap, getCachedBootstrap } from './utils/offlineCache';
import { buildFontFamilyStack } from './utils/designSystem';

// Layout & Auth components
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { Footer } from './components/common/Footer';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { NoticeBanner } from './components/common/NoticeBanner';
import { QuickJumpModal } from './components/common/QuickJumpModal';
import { ToastBanner } from './components/ui';
import { AuthModal, RecoveryCredentials } from './components/auth/AuthModal';

// Home components
import { EmergencyBanner } from './components/home/EmergencyBanner';
import { HeroSection } from './components/home/HeroSection';
import { LiveStatsSection } from './components/home/LiveStatsSection';
import { BloodGroupAvailabilitySection } from './components/home/BloodGroupAvailabilitySection';
import { JourneySection } from './components/home/JourneySection';
import { OurCommunitySection } from './components/home/OurCommunitySection';

// Blood / Directory components
import { FindBloodView } from './components/blood/FindBloodView';
import { BloodRequestsView } from './components/blood/BloodRequestsView';
import { RequestBloodModal, BloodRequestDraft } from './components/blood/RequestBloodModal';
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

// Community, Leaderboard, Camps, Public Info & Admin components
import { CommunityView } from './components/community/CommunityView';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { CampsView } from './components/camps/CampsView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import {
  AboutView,
  ContactHelpView,
  NotFoundView,
  PrivacyPolicyView,
  TermsView,
} from './components/pages/PublicInfoViews';
import { LogIn, Search } from 'lucide-react';

const VALID_TABS = new Set([
  'home',
  'find_blood',
  'blood_requests',
  'camps',
  'leaderboard',
  'community',
  'dashboard',
  'profile',
  'admin',
  'about',
  'contact',
  'privacy',
  'terms',
  'not_found',
]);

function normalizeTab(raw: string | null): string {
  if (!raw || !raw.trim()) return 'home';
  const cleaned = raw.trim();
  if (cleaned === 'find-blood') return 'find_blood';
  if (cleaned === 'emergency_requests') return 'blood_requests';
  return VALID_TABS.has(cleaned) ? cleaned : 'not_found';
}

export default function App() {
  const initialCallbackRef = useRef(
    typeof window !== 'undefined'
      ? parseAuthCallbackFromUrl(window.location.search, window.location.hash)
      : { kind: 'none' as const }
  );
  const initialCallback = initialCallbackRef.current;

  const initialParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const initialDonorParam = initialParams?.get('donor') || null;
  const initialCertParam = initialParams?.get('cert') || null;
  const initialRawTab = initialParams?.get('tab') || null;
  const initialPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isUnknownPathname =
    initialPathname !== '/' && initialPathname !== '/index.html';
  const initialTabParam = initialDonorParam
    ? 'profile'
    : isUnknownPathname
    ? 'not_found'
    : normalizeTab(initialRawTab);
  const initialNotFoundLabel = isUnknownPathname
    ? initialPathname
    : initialTabParam === 'not_found' && initialRawTab
    ? `?tab=${initialRawTab}`
    : '';

  // Navigation & Auth state (access token in memory + HttpOnly session cookie on server)
  const [activeTab, setActiveTab] = useState<string>(initialTabParam);
  const [notFoundLabel, setNotFoundLabel] = useState<string>(initialNotFoundLabel);
  const [findBloodInitialGroup, setFindBloodInitialGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const accessTokenRef = useRef<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(
    initialCallback.kind === 'recovery' || initialCallback.kind === 'signup_confirmed'
  );
  const [authModalInitialMode, setAuthModalInitialMode] = useState<
    'login' | 'signup' | 'forgot' | 'recovery'
  >(initialCallback.kind === 'recovery' ? 'recovery' : 'login');
  const [recoveryCredentials, setRecoveryCredentials] = useState<RecoveryCredentials | null>(
    initialCallback.kind === 'recovery'
      ? {
          accessToken: initialCallback.accessToken,
          tokenHash: initialCallback.tokenHash,
        }
      : null
  );
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // Deep-link tracking refs
  const pendingDonorLinkRef = useRef<string | null>(initialDonorParam);
  const pendingCertLinkRef = useRef<string | null>(initialCertParam);

  // Core Data state (never spoof a signed-in donor profile or flash mock records before bootstrap)
  const [donors, setDonors] = useState<Donor[]>([]);
  const [currentDonor, setCurrentDonor] = useState<Donor | null>(null);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donationRecords, setDonationRecords] = useState<DonationRecord[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [camps, setCamps] = useState<DonationCamp[]>([]);
  const [notifications, setNotifications] = useState<InternalNotification[]>([]);
  const [allNotifications, setAllNotifications] = useState<InternalNotification[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [statsSummary, setStatsSummary] = useState<StatsSummary | undefined>(undefined);
  const [userActivityLogs, setUserActivityLogs] = useState<UserActivityLog[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminAuditLog[]>([]);

  // Modals state
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isOnboardingModalOpen, setIsOnboardingModalOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [isQuickJumpOpen, setIsQuickJumpOpen] = useState(false);
  const [selectedEmergencyRequest, setSelectedEmergencyRequest] = useState<BloodRequest | null>(null);
  const [selectedDonorForContact, setSelectedDonorForContact] = useState<Donor | null>(null);
  const [contactedDonorIds, setContactedDonorIds] = useState<string[]>([]);
  const [selectedCertificate, setSelectedCertificate] = useState<Certificate | null>(null);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(Boolean(initialCertParam));
  const [verifyCertId, setVerifyCertId] = useState(initialCertParam || 'SDN-CERT-2026-000142');
  const [unlockedAchievement, setUnlockedAchievement] = useState<Achievement | null>(null);
  const [inspectedDonor, setInspectedDonor] = useState<Donor | null>(null);
  const [findBloodSearchQuery, setFindBloodSearchQuery] = useState<string>('');
  const findBloodSearchInputRef = useRef<HTMLInputElement | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [showHomeEmergencyPopup, setShowHomeEmergencyPopup] = useState(false);
  const [showHomeNoticePopup, setShowHomeNoticePopup] = useState(false);
  const [dismissedEmergencyId, setDismissedEmergencyId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== 'home') {
      setShowHomeEmergencyPopup(false);
      setShowHomeNoticePopup(false);
      return;
    }

    setShowHomeEmergencyPopup(false);
    setShowHomeNoticePopup(false);

    const firstPopupTimer = window.setTimeout(() => {
      setShowHomeEmergencyPopup(true);
    }, 10_000);

    const secondPopupTimer = window.setTimeout(() => {
      setShowHomeNoticePopup(true);
    }, 15_000);

    return () => {
      window.clearTimeout(firstPopupTimer);
      window.clearTimeout(secondPopupTimer);
    };
  }, [activeTab]);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (
          (activeTab === 'find_blood' || activeTab === 'find-blood') &&
          findBloodSearchInputRef.current &&
          findBloodSearchInputRef.current.offsetParent !== null
        ) {
          findBloodSearchInputRef.current.focus();
          return;
        }
        setIsQuickJumpOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [activeTab]);

  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  const authHeaders = useCallback(
    (extra: Record<string, string> = {}): Record<string, string> => {
      const tok = accessTokenRef.current;
      return {
        ...extra,
        ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
      };
    },
    []
  );

  const navigateTab = useCallback(
    (rawTab: string, options?: { donor?: Donor | null }) => {
      const targetTab = normalizeTab(rawTab);
      setActiveTab(targetTab);
      setNotFoundLabel(targetTab === 'not_found' ? `?tab=${rawTab}` : '');
      if (options && 'donor' in options) {
        setInspectedDonor(options.donor ?? null);
      } else {
        setInspectedDonor(null);
      }

      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('cert');
        if (options?.donor) {
          url.searchParams.delete('tab');
          url.searchParams.set('donor', options.donor.id);
        } else {
          url.searchParams.delete('donor');
          if (targetTab === 'home') {
            url.searchParams.delete('tab');
          } else {
            url.searchParams.set('tab', targetTab);
          }
        }
        const nextPathname = url.pathname === '/' || url.pathname === '/index.html' ? url.pathname : '/';
        window.history.replaceState({}, '', `${nextPathname}${url.search}`);
        window.scrollTo(0, 0);
      }
    },
    []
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
    root.style.setProperty('--font-display', buildFontFamilyStack(siteSettings.displayFont, 'display'));
    root.style.setProperty('--font-body', buildFontFamilyStack(siteSettings.bodyFont, 'body'));
    root.style.setProperty('--font-mono', buildFontFamilyStack(siteSettings.monoFont, 'mono'));
    root.style.setProperty('--font-scale', String(siteSettings.fontScale || 1));
    root.style.setProperty('--radius-card', `${siteSettings.borderRadius || 12}px`);
  }, [siteSettings]);

  const refreshStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats/summary', { credentials: 'same-origin' });
      if (!res.ok) return;
      const summary: StatsSummary = await res.json();
      setStatsSummary(summary);
    } catch {
      // ignore network error
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadBootstrap = useCallback(async (tokenOverride?: string | null) => {
    try {
      const tok = tokenOverride !== undefined ? tokenOverride : accessTokenRef.current;
      const headers: Record<string, string> = tok ? { Authorization: `Bearer ${tok}` } : {};
      const res = await fetch('/api/bootstrap', {
        credentials: 'same-origin',
        headers,
      });
      if (!res.ok) throw new Error('Bootstrap failed');
      const data = await res.json();
      if (!data || !data.persisted) throw new Error('Bootstrap data invalid');

      cacheBootstrap(data);

      if (data.sessionUser && data.sessionDonor) {
        setAuthUser(data.sessionUser);
        setCurrentDonor(data.sessionDonor);
      } else {
        setAuthUser(null);
        setCurrentDonor(null);
      }

      if (Array.isArray(data.donors)) {
        setDonors(data.donors);
        if (pendingDonorLinkRef.current) {
          const requestedDonorId = pendingDonorLinkRef.current;
          const target = data.donors.find((d: Donor) => d.id === requestedDonorId);
          pendingDonorLinkRef.current = null;
          if (target) {
            setInspectedDonor(target);
            setActiveTab('profile');
          } else {
            setNotFoundLabel(`?donor=${requestedDonorId}`);
            setActiveTab('not_found');
            showToast('Donor profile not found or set to private.');
          }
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
      if (data.statsSummary) setStatsSummary(data.statsSummary);

      if (pendingCertLinkRef.current) {
        setVerifyCertId(pendingCertLinkRef.current);
        setIsVerifyModalOpen(true);
        pendingCertLinkRef.current = null;
      }
    } catch {
      const cached = await getCachedBootstrap();
      if (cached) {
        if (Array.isArray(cached.donors)) setDonors(cached.donors);
        if (Array.isArray(cached.requests)) setRequests(cached.requests);
        if (cached.siteSettings) setSiteSettings(cached.siteSettings);
        if (cached.statsSummary) setStatsSummary(cached.statsSummary);
        showToast('Offline: Showing cached data.');
      }
    } finally {
      setIsBootstrapping(false);
    }
  }, [showToast]);

  const loadSuperAdminOverview = useCallback(async () => {
    if (authUser?.role !== 'super_admin') return;
    try {
      const res = await fetch('/api/super-admin/overview', {
        credentials: 'same-origin',
        headers: authHeaders(),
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
      if (Array.isArray(data.allNotifications)) setAllNotifications(data.allNotifications);
      if (Array.isArray(data.notices)) setNotices(data.notices);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      if (Array.isArray(data.userActivityLogs)) setUserActivityLogs(data.userActivityLogs);
      if (Array.isArray(data.adminAuditLogs)) setAdminAuditLogs(data.adminAuditLogs);
      refreshStats();
    } catch {
      // ignore network error
    }
  }, [authHeaders, authUser?.role, refreshStats]);

  // Clean sensitive Supabase callback params from the address bar and surface confirmation/error toasts
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initial = initialCallbackRef.current;
    if (initial.kind === 'none') return;

    const cleanedUrl = stripAuthCallbackParams(window.location.href);
    window.history.replaceState({}, '', cleanedUrl);

    if (initial.kind === 'signup_confirmed') {
      showToast('Email confirmed! You can now sign in.');
    } else if (initial.kind === 'error') {
      showToast(initial.errorMessage || 'Authentication link has expired or is invalid.');
    }
  }, [showToast]);

  // Load bootstrap once on mount (including HttpOnly cookie session restoration)
  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    if (activeTab === 'admin' && authUser?.role === 'super_admin') {
      loadSuperAdminOverview();
    }
  }, [activeTab, authUser?.role, loadSuperAdminOverview]);

  const handleAuthSuccess = (payload: { accessToken: string; user: AuthUser; donor: Donor }) => {
    accessTokenRef.current = payload.accessToken;
    setAccessToken(payload.accessToken);
    setAuthUser(payload.user);
    setCurrentDonor(payload.donor);
    setRecoveryCredentials(null);
    setAuthModalInitialMode('login');
    setDonors((prev) => {
      const exists = prev.some((d) => d.id === payload.donor.id);
      return exists ? prev.map((d) => (d.id === payload.donor.id ? payload.donor : d)) : [payload.donor, ...prev];
    });
    showToast(`Signed in as ${payload.user.fullName} (${payload.user.role.replace('_', ' ')}).`);
    loadBootstrap(payload.accessToken);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders(),
    }).catch(() => {});
    accessTokenRef.current = null;
    setAccessToken(null);
    setAuthUser(null);
    setCurrentDonor(null);
    setDonationRecords([]);
    setAllNotifications([]);
    setUserActivityLogs([]);
    setAdminAuditLogs([]);
    if (activeTab === 'admin' || activeTab === 'dashboard') {
      navigateTab('home');
    }
    showToast('Signed out securely.');
    loadBootstrap(null);
  };

  // Emergency request banner calculation (exclude pending unverified or closed requests)
  const criticalRequest = requests.find(
    (r) =>
      r.urgency === 'critical' &&
      (r.status === 'verified' || r.status === 'active' || r.status === 'partially_fulfilled')
  );

  // Create Blood Request
  const handleCreateBloodRequest = async (
    newReq: BloodRequestDraft
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/requests', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newReq),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Unable to submit blood request right now.' };
      }
      setRequests((prev) => [data.request, ...prev]);
      if (data.notification) setNotifications((prev) => [data.notification, ...prev]);
      refreshStats();
      showToast(`Blood requirement for ${newReq.bloodGroup} logged and queued with SZMC triage.`);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while submitting blood request.' };
    }
  };

  // Pledge Response to Emergency Request
  const handlePledgeEmergency = async (
    requestId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setSelectedEmergencyRequest(null);
      setIsAuthModalOpen(true);
      showToast('Please sign in to pledge as a blood donor.');
      return { ok: false, error: 'Please sign in to pledge as a donor.' };
    }
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(requestId)}/pledge`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Unable to record emergency pledge.' };
      }
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? data.request
              ? { ...r, ...data.request, hasPledged: true }
              : { ...r, responsesCount: data.responsesCount, hasPledged: true }
            : r
        )
      );
      setSelectedEmergencyRequest((prev) =>
        prev && prev.id === requestId
          ? data.request
            ? { ...prev, ...data.request, hasPledged: true }
            : { ...prev, responsesCount: data.responsesCount, hasPledged: true }
          : prev
      );
      showToast('Thank you! Emergency triage desk alerted and attendant contact unlocked.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while recording pledge.' };
    }
  };

  const handleWithdrawPledge = async (
    requestId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const res = await fetch(`/api/requests/${encodeURIComponent(requestId)}/pledge`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Unable to withdraw emergency pledge.' };
      }
      setRequests((prev) =>
        prev.map((r) =>
          r.id === requestId
            ? data.request
              ? { ...r, ...data.request, hasPledged: false }
              : { ...r, responsesCount: data.responsesCount, hasPledged: false }
            : r
        )
      );
      setSelectedEmergencyRequest((prev) =>
        prev && prev.id === requestId
          ? data.request
            ? { ...prev, ...data.request, hasPledged: false }
            : { ...prev, responsesCount: data.responsesCount, hasPledged: false }
          : prev
      );
      showToast('Your pledge has been withdrawn.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while withdrawing pledge.' };
    }
  };

  // Submit Donation (Donor)
  const handleSubmitDonation = async (
    newDonation: Omit<DonationRecord, 'id' | 'status' | 'verifiedBy' | 'verifiedDate'>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return { ok: false, error: 'Please sign in before logging a donation.' };
    }
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newDonation),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Unable to submit donation right now.' };
      }
      setDonationRecords((prev) => [data.record, ...prev]);
      if (data.notification) setNotifications((prev) => [data.notification, ...prev]);
      refreshStats();
      showToast('Donation submitted for Admin verification.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while submitting donation.' };
    }
  };

  // Update Donor Profile & Privacy
  const handleUpdateProfile = async (
    updates: Partial<Donor>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return { ok: false, error: 'Please sign in to update your profile.' };
    }
    try {
      const res = await fetch('/api/donors/me', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(updates),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Failed to update donor profile.' };
      }
      setCurrentDonor(data.donor);
      setDonors((prev) => prev.map((d) => (d.id === data.donor.id ? data.donor : d)));
      setInspectedDonor((prev) => (prev && prev.id === data.donor.id ? data.donor : prev));
      refreshStats();
      showToast('Profile and privacy settings saved.');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while saving profile.' };
    }
  };

  // Admin: Approve Donation (server-authoritative)
  const handleApproveDonation = async (donationId: string, notes: string) => {
    const res = await fetch(`/api/admin/donations/${encodeURIComponent(donationId)}/approve`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ notes }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to verify donation.');
      return;
    }

    if (data.donation) {
      setDonationRecords((prev) => prev.map((d) => (d.id === donationId ? data.donation : d)));
    }
    if (data.donor) {
      setDonors((prev) => prev.map((d) => (d.id === data.donor.id ? data.donor : d)));
      if (currentDonor?.id === data.donor.id) setCurrentDonor(data.donor);
    }
    if (data.certificate) {
      setCertificates((prev) => (prev.some((c) => c.id === data.certificate.id) ? prev : [data.certificate, ...prev]));
    }
    if (data.notification && (data.notification.userId === 'all' || data.notification.userId === currentDonor?.id || data.notification.userId === authUser?.id)) {
      setNotifications((prev) => (prev.some((n) => n.id === data.notification.id) ? prev : [data.notification, ...prev]));
    }

    if (data.unlockedAchievement) {
      setUnlockedAchievement(data.unlockedAchievement);
    } else if (data.donor) {
      showToast(`Donation verified! ${data.donor.fullName} now has ${data.donor.donationCount} verified donations.`);
    }
    refreshStats();
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Reject Donation
  const handleRejectDonation = async (donationId: string, reason: string) => {
    const res = await fetch(`/api/admin/donations/${encodeURIComponent(donationId)}/reject`, {
      method: 'PATCH',
      credentials: 'same-origin',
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
    refreshStats();
    showToast('Donation rejected and recorded in audit log.');
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Update Blood Request Status
  const handleUpdateRequestStatus = async (requestId: string, status: RequestStatus) => {
    const res = await fetch(`/api/admin/requests/${encodeURIComponent(requestId)}/status`, {
      method: 'PATCH',
      credentials: 'same-origin',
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
    refreshStats();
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
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(campPayload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to create camp.');
      return;
    }
    setCamps((prev) => [data.camp, ...prev]);
    showToast(`Camp "${data.camp.name}" published.`);
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Update Camp Status
  const handleUpdateCampStatus = async (
    campId: string,
    status: 'upcoming' | 'live' | 'completed'
  ) => {
    const res = await fetch(`/api/admin/camps/${encodeURIComponent(campId)}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to update camp status.');
      return;
    }
    setCamps((prev) => prev.map((c) => (c.id === campId ? { ...c, status } : c)));
    showToast(`Camp status updated to ${status}.`);
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
  };

  // Admin: Load Camp Roster
  const handleLoadCampRoster = async (campId: string) => {
    const res = await fetch(`/api/admin/camps/${encodeURIComponent(campId)}/roster`, {
      credentials: 'same-origin',
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data?.error || 'Failed to load camp roster.' };
    }
    return { ok: true, attendees: (data.attendees || []) as Donor[] };
  };

  // Admin: Camp QR Check-In
  const handleCampCheckIn = async (campId: string, donorIdOrPass: string, notes?: string) => {
    const res = await fetch(`/api/admin/camps/${encodeURIComponent(campId)}/check-in`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ donorIdOrPass, notes }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data?.error || 'Failed to check in donor.' };
    }
    if (data.donation) {
      setDonationRecords((prev) => (prev.some((d) => d.id === data.donation.id) ? prev : [data.donation, ...prev]));
    }
    if (data.donor) {
      setCamps((prev) =>
        prev.map((c) => {
          if (c.id !== campId) return c;
          const already = c.registeredDonorIds?.includes(data.donor.id);
          const nextCount =
            typeof data.registeredDonorsCount === 'number'
              ? data.registeredDonorsCount
              : already
              ? c.registeredDonorsCount
              : c.registeredDonorsCount + 1;
          return {
            ...c,
            registeredDonorsCount: nextCount,
            registeredDonorIds: already
              ? c.registeredDonorIds
              : [...(c.registeredDonorIds || []), data.donor.id],
          };
        })
      );
    }
    refreshStats();
    showToast(`Checked in ${data.donor?.fullName || 'donor'} — queued in Verification Desk.`);
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
    return { ok: true };
  };

  // Admin & Super Admin Exclusive: Verify or Revoke Donor Account Verification
  const handleVerifyDonor = async (donorId: string, verified: boolean, notes?: string) => {
    const res = await fetch(`/api/admin/donors/${encodeURIComponent(donorId)}/verify`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ verified, notes }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Only Admin or Super Admin can verify donors.');
      return;
    }
    if (data.donor) {
      setDonors((prev) => prev.map((d) => (d.id === donorId ? data.donor : d)));
      if (currentDonor?.id === donorId) setCurrentDonor(data.donor);
      if (inspectedDonor?.id === donorId) setInspectedDonor(data.donor);
    }
    refreshStats();
    showToast(
      verified
        ? `${data.donor?.fullName || 'Donor'} is now a Verified SZMC Donor.`
        : `Verification revoked for ${data.donor?.fullName || 'Donor'}.`
    );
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
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(noticePayload),
    });
    const data = await res.json().catch(() => ({}));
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
      credentials: 'same-origin',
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
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(settings),
    });
    const data = await res.json().catch(() => ({}));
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
      credentials: 'same-origin',
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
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
      credentials: 'same-origin',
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
      credentials: 'same-origin',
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
    refreshStats();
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
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to broadcast notification.');
      return;
    }
    if (
      data.notification &&
      (data.notification.userId === 'all' ||
        data.notification.userId === currentDonor?.id ||
        data.notification.userId === authUser?.id)
    ) {
      setNotifications((prev) =>
        prev.some((n) => n.id === data.notification.id) ? prev : [data.notification, ...prev]
      );
    }
    showToast('Notification broadcast delivered.');
    loadSuperAdminOverview();
  };

  // Super Admin: Full CRUD Edit & Delete
  const handleEditRecord = async (table: string, id: string, updates: Record<string, unknown>) => {
    const res = await fetch(`/api/super-admin/records/${encodeURIComponent(table)}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(updates),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to update record.');
      return;
    }
    showToast(`Updated record ${id} in ${table}.`);
    refreshStats();
    loadSuperAdminOverview();
  };

  const handleDeleteRecord = async (table: string, id: string) => {
    const res = await fetch(`/api/super-admin/records/${encodeURIComponent(table)}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to delete record.');
      return;
    }
    showToast(`Deleted record ${id} from ${table}.`);
    refreshStats();
    loadSuperAdminOverview();
  };

  // Community Posts (server-authoritative & authenticated)
  const handleLikePost = async (postId: string) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to like community posts.');
      return;
    }
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/like`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update like right now.');
        return;
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, hasLiked: Boolean(data.hasLiked), likesCount: Number(data.likesCount ?? p.likesCount) }
            : p
        )
      );
    } catch {
      showToast('Network error while liking post.');
    }
  };

  const handleAddComment = async (postId: string, text: string) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to comment on posts.');
      return;
    }
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/comments`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to publish comment.');
        return;
      }
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: data.comments || p.comments } : p))
      );
    } catch {
      showToast('Network error while posting comment.');
    }
  };

  const handleCreatePost = async (
    newPost: Omit<CommunityPost, 'id' | 'likesCount' | 'comments' | 'timestamp'>
  ) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to share a community post.');
      return;
    }
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newPost),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Failed to publish post.');
        return;
      }
      setPosts((prev) => [data.post, ...prev]);
      showToast('Community story published!');
    } catch {
      showToast('Network error while publishing post.');
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Failed to delete post.');
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      showToast('Community post deleted.');
    } catch {
      showToast('Network error while deleting post.');
    }
  };

  // Camp Registration (server-authoritative & authenticated)
  const handleToggleCampRegister = async (campId: string) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to register for a donation camp.');
      return;
    }
    try {
      const res = await fetch(`/api/camps/${encodeURIComponent(campId)}/toggle-register`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update camp registration.');
        return;
      }
      setCamps((prev) =>
        prev.map((c) =>
          c.id === campId
            ? {
                ...c,
                isRegistered: Boolean(data.isRegistered),
                registeredDonorsCount: Number(data.registeredDonorsCount ?? c.registeredDonorsCount),
              }
            : c
        )
      );
      showToast(
        data.isRegistered ? 'Registered for donation camp!' : 'Camp registration cancelled.'
      );
    } catch {
      showToast('Network error while updating camp registration.');
    }
  };

  // Change Donor Status
  const handleStatusChange = async (status: AvailabilityStatus) => {
    if (!authUser || !currentDonor) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to update your availability status.');
      return;
    }
    const res = await fetch(`/api/donors/${encodeURIComponent(currentDonor.id)}/status`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      showToast('Failed to update availability status.');
      return;
    }
    const updated: Donor = {
      ...currentDonor,
      availabilityStatus: status,
      ...(status === 'available' ? { estimatedNextEligibility: 'Ready' } : {}),
    };
    setCurrentDonor(updated);
    setDonors((prev) => prev.map((d) => (d.id === currentDonor.id ? updated : d)));
    setInspectedDonor((prev) => (prev && prev.id === currentDonor.id ? updated : prev));
    refreshStats();
  };

  // Onboarding Complete
  const handleOnboardingComplete = async (
    newData: Partial<Donor>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      const msg = 'Please sign in or create an account to register your donor profile.';
      showToast(msg);
      return { ok: false, error: msg };
    }
    try {
      const res = await fetch('/api/donors/onboard', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newData),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentDonor(data.donor);
        setDonors((prev) => {
          const exists = prev.some((d) => d.id === data.donor.id);
          return exists
            ? prev.map((d) => (d.id === data.donor.id ? data.donor : d))
            : [data.donor, ...prev];
        });
        navigateTab('profile');
        refreshStats();
        showToast('Donor profile updated.');
        return { ok: true };
      }
      const err = await res.json().catch(() => ({}));
      const msg = err?.error || 'Failed to save donor onboarding details.';
      showToast(msg);
      return { ok: false, error: msg };
    } catch {
      const msg = 'Network error while saving donor onboarding details.';
      showToast(msg);
      return { ok: false, error: msg };
    }
  };

  const targetProfileDonor = inspectedDonor || currentDonor;
  const isFindBloodPage = activeTab === 'find-blood' || activeTab === 'find_blood';
  const isBloodRequestsPage = activeTab === 'blood_requests' || activeTab === 'emergency_requests';

  const handleToggleTheme = useCallback(() => {
    setSiteSettings((prev) => ({
      ...prev,
      themeMode: prev.themeMode === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div
      className={`site-shell relative min-h-screen flex flex-col selection:bg-[#761D32] selection:text-white ${
        isFindBloodPage
          ? 'overflow-x-clip bg-[#F7F2F4] dark:bg-[#0B0E11]'
          : isBloodRequestsPage
          ? 'overflow-x-clip bg-[#FDF7F8] dark:bg-[#0B0E11]'
          : ''
      }`}
      style={
        isFindBloodPage || isBloodRequestsPage
          ? { color: 'var(--text-primary)' }
          : { backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }
      }
    >
      {/* Continuous Full-Bleed Atmospheric Backdrop behind Header + FindBloodView */}
      {isFindBloodPage && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          {/* Base Pearlescent-to-Blush-to-Wine Canvas */}
          <div
            className="absolute inset-0 dark:opacity-25"
            style={{
              background:
                'linear-gradient(118deg, #FAF7F8 0%, #F7F2F4 34%, #F2D7DF 64%, #C8324D 88%, #8F1127 100%)',
            }}
          />
          {/* Animated Blood-Color Plasma Cloud Layers (upper-right header & hero atmosphere) */}
          <div
            className="blood-cloud-drift-a absolute -top-28 -right-20 w-[440px] h-[380px] sm:w-[780px] sm:h-[520px] rounded-full blur-3xl opacity-95 dark:opacity-45"
            style={{
              background:
                'radial-gradient(ellipse at 65% 32%, rgba(145, 13, 35, 0.94) 0%, rgba(196, 36, 62, 0.68) 46%, rgba(243, 198, 209, 0.28) 72%, transparent 88%)',
            }}
          />
          <div
            className="blood-cloud-drift-b md:hidden absolute -top-12 right-[4%] w-[320px] h-[240px] rounded-full blur-2xl opacity-85 dark:opacity-35"
            style={{
              background:
                'radial-gradient(ellipse at 55% 40%, rgba(225, 29, 72, 0.42) 0%, rgba(251, 182, 206, 0.34) 48%, rgba(255, 255, 255, 0.45) 74%, transparent 90%)',
            }}
          />
          {/* Soft White Luminous Mist behind Top-Left Logo & Center Cards */}
          <div
            className="dark:hidden absolute -top-24 -left-24 w-[82%] sm:w-[62%] h-[50%] sm:h-[62%] rounded-full blur-3xl opacity-92"
            style={{
              background:
                'radial-gradient(circle at 38% 36%, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.6) 54%, transparent 82%)',
            }}
          />
          {/* Subtle Atmospheric Glass Bokeh Circles in Upper-Right */}
          <div
            className="hidden md:block absolute top-14 right-[22%] w-28 h-28 rounded-full blur-xl opacity-35 dark:opacity-15"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, transparent 70%)',
            }}
          />
        </div>
      )}

      {/* Continuous Full-Bleed Soft Blush-Rose Atmospheric Backdrop for BloodRequestsView */}
      {isBloodRequestsPage && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <div
            className="absolute inset-0 dark:opacity-25"
            style={{
              background:
                'linear-gradient(125deg, #FDF8FA 0%, #FAF0F3 34%, #F7DCE5 68%, #EEBFD0 100%)',
            }}
          />
          <div
            className="dark:hidden absolute -top-24 -left-20 w-[64%] h-[58%] rounded-full blur-3xl opacity-95"
            style={{
              background:
                'radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.98) 0%, rgba(255, 255, 255, 0.58) 55%, transparent 82%)',
            }}
          />
          <div
            className="blood-cloud-drift-a absolute -bottom-24 right-[-10%] w-[620px] h-[440px] rounded-full blur-3xl opacity-80 dark:opacity-30"
            style={{
              background:
                'radial-gradient(ellipse at 60% 60%, rgba(217, 102, 134, 0.48) 0%, rgba(244, 186, 204, 0.32) 52%, transparent 80%)',
            }}
          />
          <div
            className="blood-cloud-drift-b absolute top-[35%] -left-24 w-[420px] h-[420px] rounded-full blur-3xl opacity-70 dark:opacity-20"
            style={{
              background:
                'radial-gradient(circle, rgba(242, 175, 196, 0.45) 0%, rgba(255, 232, 239, 0.25) 55%, transparent 80%)',
            }}
          />
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        currentTab={activeTab}
        setCurrentTab={(tab) => navigateTab(tab)}
        currentDonor={currentDonor}
        authUser={authUser}
        notifications={notifications}
        siteSettings={siteSettings}
        variant={isFindBloodPage ? 'atmospheric' : isBloodRequestsPage ? 'requests' : 'default'}
        themeMode={siteSettings.themeMode}
        onToggleTheme={handleToggleTheme}
        donorSearchQuery={findBloodSearchQuery}
        onDonorSearchChange={setFindBloodSearchQuery}
        donorSearchInputRef={findBloodSearchInputRef}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
        onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
        onOpenVerifyCert={() => {
          setVerifyCertId('');
          setIsVerifyModalOpen(true);
        }}
        onOpenQuickJump={() => setIsQuickJumpOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Official Notices & Emergency Banners */}
      {!isFindBloodPage && !isBloodRequestsPage && (
        activeTab === 'home' ? (
          <div className="fixed top-[66px] sm:top-[76px] inset-x-0 z-40 px-3 sm:px-6 pointer-events-none flex flex-col gap-2.5">
            <AnimatePresence>
              {siteSettings.showEmergencyBanner &&
                showHomeEmergencyPopup &&
                criticalRequest &&
                dismissedEmergencyId !== criticalRequest.id && (
                  <motion.div
                    key="home-emergency-popup"
                    initial={{ opacity: 0, y: -18, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    className="pointer-events-auto"
                  >
                    <EmergencyBanner
                      urgentRequest={criticalRequest}
                      isPopup
                      onDismiss={() => setDismissedEmergencyId(criticalRequest.id)}
                      onRespond={(req) => setSelectedEmergencyRequest(req)}
                      onViewAll={() => navigateTab('blood_requests')}
                    />
                  </motion.div>
                )}

              {showHomeNoticePopup && (
                <motion.div
                  key="home-notice-popup"
                  initial={{ opacity: 0, y: -18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="pointer-events-auto"
                >
                  <NoticeBanner
                    notices={notices}
                    isPopup
                    onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="relative z-20">
            <NoticeBanner notices={notices} onOpenNotifications={() => setIsNotificationDrawerOpen(true)} />

            {/* Critical Emergency Banner */}
            {siteSettings.showEmergencyBanner && (
              <EmergencyBanner
                urgentRequest={criticalRequest}
                onRespond={(req) => setSelectedEmergencyRequest(req)}
                onViewAll={() => navigateTab('blood_requests')}
              />
            )}
          </div>
        )
      )}

      {/* Main View Area */}
      <main className={`relative z-10 flex-1 flex flex-col ${isFindBloodPage || isBloodRequestsPage ? 'pb-0' : 'pb-20 md:pb-8'}`}>
        {activeTab === 'home' && (
          <div>
            <HeroSection
              siteSettings={siteSettings}
              statsSummary={statsSummary}
              onFindBlood={() => {
                setFindBloodInitialGroup('ALL');
                navigateTab('find_blood');
              }}
              onBecomeDonor={() => {
                if (!authUser) {
                  setAuthModalInitialMode('signup');
                  setIsAuthModalOpen(true);
                } else if (currentDonor) {
                  navigateTab('dashboard');
                  showToast('Showing your Sondhani Donor Portal.');
                } else {
                  setIsOnboardingModalOpen(true);
                }
              }}
            />
            {siteSettings.showLiveStats && (
              <LiveStatsSection
                statsSummary={statsSummary}
                isLoading={isBootstrapping}
              />
            )}
            <BloodGroupAvailabilitySection
              statsSummary={statsSummary}
              isLoading={isBootstrapping}
              onSelectBloodGroup={(bg) => {
                setFindBloodInitialGroup(bg);
                navigateTab('find_blood');
              }}
            />
            {siteSettings.showJourneySection && (
              <JourneySection
                onStartJourney={() => {
                  if (!authUser) {
                    setAuthModalInitialMode('signup');
                    setIsAuthModalOpen(true);
                  } else if (currentDonor) {
                    navigateTab('dashboard');
                    showToast('Showing your Sondhani Donor Portal.');
                  } else {
                    setIsOnboardingModalOpen(true);
                  }
                }}
                onExploreCommunity={() => navigateTab('community')}
              />
            )}
            <OurCommunitySection
              campsCount={camps.length}
              postsCount={posts.length}
              verifiedDonationsCount={statsSummary?.totalVerifiedDonations ?? 0}
              onNavigate={(tab) => navigateTab(tab)}
            />
          </div>
        )}

        {(activeTab === 'find-blood' || activeTab === 'find_blood') && (
          <FindBloodView
            donors={donors}
            isLoading={isBootstrapping}
            initialBloodGroup={findBloodInitialGroup}
            searchQuery={findBloodSearchQuery}
            onSearchQueryChange={setFindBloodSearchQuery}
            onRequestBlood={() => setIsRequestModalOpen(true)}
            onSelectDonor={(donor) => navigateTab('profile', { donor })}
            onOpenContactModal={(donor) => setSelectedDonorForContact(donor)}
            contactedDonorIds={contactedDonorIds}
            onNavigate={(tab) => navigateTab(tab)}
          />
        )}

        {(activeTab === 'blood_requests' || activeTab === 'emergency_requests') && (
          <BloodRequestsView
            requests={requests}
            isLoading={isBootstrapping}
            isSignedIn={Boolean(authUser)}
            onSelectRequest={(req) => setSelectedEmergencyRequest(req)}
            onPostRequest={() => setIsRequestModalOpen(true)}
            onNotify={showToast}
          />
        )}

        {activeTab === 'dashboard' &&
          (currentDonor ? (
            <DonorDashboardView
              currentDonor={currentDonor}
              donationHistory={donationRecords.filter((d) => d.donorId === currentDonor.id)}
              certificates={certificates.filter((c) => c.donorId === currentDonor.id)}
              onOpenRecordDonation={() => setIsRecordModalOpen(true)}
              onRequestBlood={() => setIsRequestModalOpen(true)}
              onViewCertificates={() => navigateTab('profile')}
              onViewProfile={() => navigateTab('profile')}
              onStatusChange={handleStatusChange}
            />
          ) : (
            <div className="max-w-md mx-auto my-16 p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                Donor Portal Sign-In Required
              </h2>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
                Sign in with your Sondhani SZMC account to view your personal dashboard, toggle availability, and record verified donations.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </button>
                <button
                  onClick={() => navigateTab('find_blood')}
                  className="px-4 py-2.5 rounded-xl bg-[#EFECE5] dark:bg-[#192029] hover:bg-[#E2DDD5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>Browse Donors</span>
                </button>
              </div>
            </div>
          ))}

        {activeTab === 'profile' &&
          (targetProfileDonor ? (
            <DonorProfileView
              donor={targetProfileDonor}
              donationHistory={donationRecords.filter((d) => d.donorId === targetProfileDonor.id)}
              certificates={certificates.filter((c) => c.donorId === targetProfileDonor.id)}
              onOpenCertificate={(cert) => setSelectedCertificate(cert)}
              onOpenRecordDonation={() => {
                if (!authUser || !currentDonor) {
                  setIsAuthModalOpen(true);
                  showToast('Please sign in to record a donation.');
                  return;
                }
                setIsRecordModalOpen(true);
              }}
              onOpenDashboard={() => navigateTab('dashboard')}
              onUpdateProfile={handleUpdateProfile}
              accessToken={accessToken}
              isOwner={Boolean(authUser && currentDonor && targetProfileDonor.id === currentDonor.id)}
            />
          ) : (
            <div className="max-w-md mx-auto my-16 p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#12171E] border border-[#E2DDD5] dark:border-[#232B33] text-center space-y-4 shadow-sm">
              <h2 className="font-display text-xl font-semibold text-[#202A29] dark:text-[#F4F2ED]">
                Your Digital Donor Passport
              </h2>
              <p className="text-xs text-[#525E5C] dark:text-[#9BA6A3] leading-relaxed">
                Sign in to access your personal donor profile, digital passport link, and official verified certificates, or select a donor from the SZMC directory.
              </p>
              <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                <button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#761D32] hover:bg-[#5E1628] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </button>
                <button
                  onClick={() => navigateTab('find_blood')}
                  className="px-4 py-2.5 rounded-xl bg-[#EFECE5] dark:bg-[#192029] hover:bg-[#E2DDD5] dark:hover:bg-[#232B33] text-[#202A29] dark:text-[#F4F2ED] text-xs font-semibold flex items-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  <span>Donor Directory</span>
                </button>
              </div>
            </div>
          ))}

        {activeTab === 'community' && (
          <CommunityView
            posts={posts}
            currentDonor={currentDonor}
            authUser={authUser}
            onLikePost={handleLikePost}
            onAddComment={handleAddComment}
            onCreatePost={handleCreatePost}
            onDeletePost={handleDeletePost}
            onRequireAuth={() => {
              setIsAuthModalOpen(true);
              showToast('Please sign in to publish, like, or comment on stories.');
            }}
            onNotify={showToast}
            accessToken={accessToken}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            donors={donors}
            statsSummary={statsSummary}
            accessToken={accessToken}
            onSelectDonor={(donor) => navigateTab('profile', { donor })}
          />
        )}

        {activeTab === 'camps' && (
          <CampsView
            camps={camps}
            currentDonor={currentDonor}
            onToggleRegister={handleToggleCampRegister}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView
            authUser={authUser}
            accessToken={accessToken}
            pendingDonations={donationRecords.filter((d) => d.status === 'pending')}
            allDonations={donationRecords}
            requests={requests}
            donors={donors}
            certificates={certificates}
            posts={posts}
            camps={camps}
            notices={notices}
            notifications={allNotifications.length > 0 ? allNotifications : notifications}
            siteSettings={siteSettings}
            userActivityLogs={userActivityLogs}
            adminAuditLogs={adminAuditLogs}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onApproveDonation={handleApproveDonation}
            onRejectDonation={handleRejectDonation}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            onCreateCamp={handleCreateCamp}
            onUpdateCampStatus={handleUpdateCampStatus}
            onLoadCampRoster={handleLoadCampRoster}
            onCampCheckIn={handleCampCheckIn}
            onVerifyDonor={handleVerifyDonor}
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

        {activeTab === 'about' && (
          <AboutView
            siteSettings={siteSettings}
            onNavigate={(tab) => navigateTab(tab)}
            onBecomeDonor={() => {
              if (!authUser) {
                setAuthModalInitialMode('signup');
                setIsAuthModalOpen(true);
              } else if (currentDonor) {
                navigateTab('dashboard');
              } else {
                setIsOnboardingModalOpen(true);
              }
            }}
          />
        )}

        {activeTab === 'contact' && (
          <ContactHelpView
            siteSettings={siteSettings}
            onPostEmergency={() => setIsRequestModalOpen(true)}
            onNavigate={(tab) => navigateTab(tab)}
            onNotify={showToast}
          />
        )}

        {activeTab === 'privacy' && (
          <PrivacyPolicyView onNavigate={(tab) => navigateTab(tab)} />
        )}

        {activeTab === 'terms' && (
          <TermsView onNavigate={(tab) => navigateTab(tab)} />
        )}

        {activeTab === 'not_found' && (
          <NotFoundView
            requestedPath={notFoundLabel}
            onNavigate={(tab) => navigateTab(tab)}
          />
        )}
      </main>

      {!isFindBloodPage && !isBloodRequestsPage && (
        <Footer
          siteSettings={siteSettings}
          setCurrentTab={(tab) => {
            navigateTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
          onOpenVerifyCert={() => {
            setVerifyCertId('');
            setIsVerifyModalOpen(true);
          }}
          onOpenQuickJump={() => setIsQuickJumpOpen(true)}
        />
      )}

      <MobileNav
        currentTab={activeTab}
        variant={isFindBloodPage || isBloodRequestsPage ? 'atmospheric' : 'default'}
        setCurrentTab={(tab) => {
          navigateTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
      />

      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
        notifications={notifications}
        onMarkAllRead={() => {
          if (!authUser) {
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
            return;
          }
          setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
          fetch('/api/notifications/read-all', {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: authHeaders(),
          }).catch(() => {});
        }}
        onMarkAsRead={(id) => {
          setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
          if (!authUser) return;
          fetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: authHeaders(),
          }).catch(() => {});
        }}
        onSelectNotification={(notif) => {
          if (notif.type === 'emergency') {
            const req =
              (notif.entityId ? requests.find((r) => r.id === notif.entityId) : undefined) ||
              requests.find((r) => r.urgency === 'critical') ||
              requests[0];
            if (req) setSelectedEmergencyRequest(req);
            else navigateTab('blood_requests');
          } else if (notif.type === 'certificate' || notif.type === 'donation_verified') {
            const cert =
              (notif.entityId ? certificates.find((c) => c.id === notif.entityId) : undefined) ||
              (currentDonor ? certificates.find((c) => c.donorId === currentDonor.id) : undefined) ||
              certificates[0];
            if (cert) setSelectedCertificate(cert);
            else navigateTab('profile');
          } else if (notif.type === 'achievement') {
            navigateTab('profile');
          }
          setIsNotificationDrawerOpen(false);
        }}
      />

      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          initialMode={authModalInitialMode}
          recoveryCredentials={recoveryCredentials}
          onClose={() => {
            setIsAuthModalOpen(false);
            setRecoveryCredentials(null);
            setAuthModalInitialMode('login');
          }}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

      <RequestBloodModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmit={handleCreateBloodRequest}
      />

      <EmergencyDetailModal
        request={selectedEmergencyRequest}
        onClose={() => setSelectedEmergencyRequest(null)}
        onPledgeResponse={handlePledgeEmergency}
        onWithdrawPledge={handleWithdrawPledge}
        accessToken={accessToken}
        isSignedIn={Boolean(authUser)}
        canInspectResponders={Boolean(
          authUser &&
            selectedEmergencyRequest &&
            (authUser.role === 'admin' ||
              authUser.role === 'super_admin' ||
              (selectedEmergencyRequest.requesterDonorId &&
                selectedEmergencyRequest.requesterDonorId === authUser.donorId))
        )}
      />

      <DonorContactModal
        donor={selectedDonorForContact}
        accessToken={accessToken}
        defaultRequesterName={currentDonor?.fullName || ''}
        onClose={() => setSelectedDonorForContact(null)}
        onDispatched={(msg) => {
          if (selectedDonorForContact) {
            const targetId = selectedDonorForContact.id;
            setContactedDonorIds((prev) => (prev.includes(targetId) ? prev : [...prev, targetId]));
          }
          showToast(msg);
        }}
      />

      {currentDonor && (
        <RecordDonationModal
          isOpen={isRecordModalOpen}
          onClose={() => setIsRecordModalOpen(false)}
          currentDonorId={currentDonor.id}
          currentDonationCount={currentDonor.donationCount}
          donorBloodGroup={currentDonor.bloodGroup}
          accessToken={accessToken}
          onSubmit={handleSubmitDonation}
        />
      )}

      <OnboardingModal
        isOpen={isOnboardingModalOpen}
        initialDonor={currentDonor}
        accessToken={accessToken}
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
            (currentDonor
              ? certificates.find(
                  (c) => c.donorId === currentDonor.id && c.achievementName === unlockedAchievement?.name
                )
              : undefined) ||
            (currentDonor ? certificates.find((c) => c.donorId === currentDonor.id) : undefined) ||
            certificates.find((c) => c.achievementName === unlockedAchievement?.name) ||
            certificates[0];
          if (matchCert) setSelectedCertificate(matchCert);
        }}
      />

      <QuickJumpModal
        isOpen={isQuickJumpOpen}
        onClose={() => setIsQuickJumpOpen(false)}
        onNavigateTab={(tab) => {
          navigateTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectBloodGroup={(bg) => {
          setFindBloodInitialGroup(bg);
          navigateTab('find_blood');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
        onOpenVerifyCert={() => {
          setVerifyCertId('');
          setIsVerifyModalOpen(true);
        }}
        onSelectDonor={(donor) => navigateTab('profile', { donor })}
        onSelectRequest={(req) => setSelectedEmergencyRequest(req)}
        isStaff={authUser?.role === 'admin' || authUser?.role === 'super_admin'}
        isSignedIn={Boolean(authUser)}
        camps={camps}
        donors={donors}
        requests={requests}
      />

      {toastMessage && (
        <ToastBanner
          message={toastMessage}
          onDismiss={() => setToastMessage(null)}
        />
      )}
    </div>
    </MotionConfig>
  );
}
