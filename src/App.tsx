import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  AccountStatus,
  Achievement,
  AdminAuditLog,
  AuthUser,
  AvailabilityStatus,
  BloodGroup,
  BloodRequest,
  BrandNameLanguage,
  Certificate,
  CommunityPost,
  CommunityPostType,
  CommunitySocialState,
  DonationCamp,
  DonationRecord,
  Donor,
  InternalNotification,
  Notice,
  NoticeSeverity,
  PostVisibility,
  ReactionType,
  HeroViewVariant,
  ImpactHubVariant,
  ReportReason,
  RequestStatus,
  SiteContent,
  CertificateTemplateConfig,
  SiteSettings,
  StatsSummary,
  UserActivityLog,
  UserRole,
} from './types';
import { DEFAULT_SITE_SETTINGS } from './data/mockData';
import { DEFAULT_SITE_CONTENT, getActiveUnitName, mergeSiteContent } from './data/defaultSiteContent';
import { parseAuthCallbackFromUrl, stripAuthCallbackParams } from './utils/authUrl';
import { cacheBootstrap, getCachedBootstrap } from './utils/offlineCache';
import { clearSavedAuthSession, loadSavedAuthToken, saveAuthSession } from './utils/authSession';
import { buildFontFamilyStack } from './utils/designSystem';
import { canSwitchHeroView, isExecutiveRole, isStaffRole } from './utils/rolePermissions';

// Layout & Auth components
import { Navbar } from './components/common/Navbar';
import { MobileNav } from './components/common/MobileNav';
import { MobileBackChip, SubpageBackBar } from './components/common/SmartBackNav';
import { Footer } from './components/common/Footer';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { NoticeBanner } from './components/common/NoticeBanner';
import { QuickJumpModal } from './components/common/QuickJumpModal';
import {
  buildHistoryEntryKey,
  getTabDisplayLabel,
  MAX_HISTORY_ENTRIES,
  type NavHistoryEntry,
} from './utils/navigationHistory';
import { ToastBanner } from './components/ui';
import { AuthModal, RecoveryCredentials } from './components/auth/AuthModal';

// Home components
import { EmergencyBanner } from './components/home/EmergencyBanner';
import { HeroSection } from './components/home/HeroSection';
import { LiveStatsSection } from './components/home/LiveStatsSection';
import { WaveHeroCounterSection } from './components/home/WaveHeroCounterSection';
import { BloodGroupAvailabilitySection } from './components/home/BloodGroupAvailabilitySection';
import { OurCommunitySection } from './components/home/OurCommunitySection';
import { LeadershipSections } from './components/home/LeadershipSections';
import { OnGoingProjectsSection } from './components/home/OnGoingProjectsSection';
import { EventsNewsSection } from './components/home/EventsNewsSection';
import { NoticeBoardSection } from './components/home/NoticeBoardSection';
import { DonationCampaignsSection } from './components/home/DonationCampaignsSection';
import { CompactImpactHubSection } from './components/home/CompactImpactHubSection';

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
import { DonorStoriesPage } from './components/stories/DonorStoriesPage';
import { VideoStoryModal } from './components/community/SondhaniOriginalsSection';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { CampsView } from './components/camps/CampsView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import type { VideoStoryPayload } from './components/admin/DonorStoriesPanel';
import { InlineLiveEditor } from './components/studio/InlineLiveEditor';
import { resolveNormalizedHomepageOrder } from './components/studio/HomepageLayoutPanel';
import {
  ModuleMaintenanceNotice,
  PageBlockRenderer,
  ScheduledCampaignOverlays,
} from './components/studio/StudioPublicRenderers';
import type {
  CollectionItem,
  CrudTableName,
  PermissionActions,
  PermissionModuleKey,
  StudioContentBundle,
  StudioFullState,
  StudioPublicPayload,
} from './types/studio';
import {
  AboutView,
  ContactHelpView,
  NotFoundView,
  PrivacyPolicyView,
  TermsView,
  type AboutSectionKey,
} from './components/pages/PublicInfoViews';
import { OurWorksView } from './components/pages/OurWorksView';
import { CommitteeDirectoryView } from './components/pages/CommitteeDirectoryView';
import { PastLeadershipView } from './components/pages/PastLeadershipView';
import { OurFoundersView } from './components/pages/OurFoundersView';
import { EventsNewsArchiveView } from './components/pages/EventsNewsArchiveView';
import type { WorkPillarId } from './data/sondhaniWorks';
import type { CommitteeType } from './data/leadershipData';
import { buildStoryShareUrl, isValidYouTubeId } from './utils/youtubeUtils';
import { LogIn, Search } from 'lucide-react';

function createTransientWatchStory(videoId: string, rawTitle: string): CommunityPost {
  const safeTitle = rawTitle.trim().slice(0, 140) || 'Shared Video Story';
  return {
    id: `shared-watch-${videoId}`,
    authorId: 'shared-watch',
    authorName: 'Shared Video',
    authorBatch: 'Sondhani Network',
    authorBloodGroup: 'O+',
    authorAvatar: '',
    postType: 'video_story',
    content: 'Watch this shared video directly on Sondhani.',
    likesCount: 0,
    comments: [],
    timestamp: 'Just now',
    videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
    videoId,
    videoTitle: safeTitle,
    videoCategory: 'Impact Stories',
    videoDonorName: 'Shared Video',
    videoDonorBatch: 'Sondhani Network',
    videoSeriesLabel: 'Shared Video',
    isPublished: true,
    showInFeed: false,
  };
}

const VALID_TABS = new Set([
  'home',
  'find_blood',
  'blood_requests',
  'camps',
  'leaderboard',
  'donor_stories',
  'community',
  'dashboard',
  'profile',
  'admin',
  'our_works',
  'leadership',
  'past_leadership',
  'founders',
  'events_news',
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
  if (cleaned.startsWith('page:') && cleaned.length > 5) return cleaned;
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
  const initialPostParam = initialParams?.get('post') || null;
  const initialStoryParam = initialParams?.get('story') || null;
  const initialWatchParam = initialParams?.get('watch') || null;
  const initialWatchTitleParam = initialParams?.get('wt') || '';
  const initialValidWatchId =
    initialWatchParam && isValidYouTubeId(initialWatchParam) ? initialWatchParam : null;
  const initialWorkParam = initialParams?.get('work') || null;
  const initialCommitteeParam =
    initialParams?.get('committee') === 'advisory' ? 'advisory' : 'executive';
  const initialRawTab = initialParams?.get('tab') || null;
  const initialPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  const isUnknownPathname =
    initialPathname !== '/' && initialPathname !== '/index.html';
  const initialTabParam = initialDonorParam
    ? 'profile'
    : initialStoryParam || initialValidWatchId
    ? 'donor_stories'
    : initialPostParam
    ? 'community'
    : initialWorkParam
    ? 'our_works'
    : isUnknownPathname
    ? 'not_found'
    : normalizeTab(initialRawTab);
  const initialNotFoundLabel = isUnknownPathname
    ? initialPathname
    : initialTabParam === 'not_found' && initialRawTab
    ? `?tab=${initialRawTab}`
    : '';

  // Navigation & Auth state (restores saved session token + HttpOnly cookie)
  const initialSavedToken = useMemo(() => loadSavedAuthToken(), []);
  const [activeTab, setActiveTab] = useState<string>(initialTabParam);
  const [selectedWorkPillar, setSelectedWorkPillar] = useState<WorkPillarId | 'all'>('all');
  const [focusedWorkId, setFocusedWorkId] = useState<string | null>(initialWorkParam);
  const [selectedCommittee, setSelectedCommittee] = useState<CommitteeType>(initialCommitteeParam);
  const [focusedAboutSection, setFocusedAboutSection] = useState<AboutSectionKey | null>(null);
  const [notFoundLabel, setNotFoundLabel] = useState<string>(initialNotFoundLabel);
  const [findBloodInitialGroup, setFindBloodInitialGroup] = useState<BloodGroup | 'ALL'>('ALL');
  const [accessToken, setAccessToken] = useState<string | null>(initialSavedToken);
  const accessTokenRef = useRef<string | null>(initialSavedToken);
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
  const pendingStoryLinkRef = useRef<string | null>(initialStoryParam);

  // Core Data state (never spoof a signed-in donor profile or flash mock records before bootstrap)
  const [donors, setDonors] = useState<Donor[]>([]);
  const [currentDonor, setCurrentDonor] = useState<Donor | null>(null);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [donationRecords, setDonationRecords] = useState<DonationRecord[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [focusedCommunityPostId, setFocusedCommunityPostId] = useState<string | null>(initialPostParam);
  const [activeStoryModalId, setActiveStoryModalId] = useState<string | null>(null);
  const [transientWatchStory, setTransientWatchStory] = useState<CommunityPost | null>(() =>
    initialValidWatchId
      ? createTransientWatchStory(initialValidWatchId, initialWatchTitleParam)
      : null
  );
  const [adminInitialTab, setAdminInitialTab] = useState<'overview' | 'donor_stories' | undefined>(undefined);
  const [adminInitialTabNonce, setAdminInitialTabNonce] = useState(0);
  const [communitySocial, setCommunitySocial] = useState<CommunitySocialState>({
    followingIds: [],
    followerIds: [],
    followerCounts: {},
    followingMap: {},
    bookmarkedPostIds: [],
    blockedDonorIds: [],
    reports: [],
  });
  const [camps, setCamps] = useState<DonationCamp[]>([]);
  const [notifications, setNotifications] = useState<InternalNotification[]>([]);
  const [allNotifications, setAllNotifications] = useState<InternalNotification[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [isSwitchingHeroView, setIsSwitchingHeroView] = useState(false);
  const [isSwitchingImpactHubView, setIsSwitchingImpactHubView] = useState(false);
  const [isUpdatingUnitName, setIsUpdatingUnitName] = useState(false);
  const [statsSummary, setStatsSummary] = useState<StatsSummary | undefined>(undefined);
  const [userActivityLogs, setUserActivityLogs] = useState<UserActivityLog[]>([]);
  const [adminAuditLogs, setAdminAuditLogs] = useState<AdminAuditLog[]>([]);
  const [studioPublic, setStudioPublic] = useState<StudioPublicPayload | null>(null);
  const [studioState, setStudioState] = useState<StudioFullState | null>(null);
  const [myStudioPermissions, setMyStudioPermissions] = useState<
    Partial<Record<PermissionModuleKey, PermissionActions>>
  >({});
  const [studioUndoStack, setStudioUndoStack] = useState<StudioContentBundle[]>([]);
  const [studioRedoStack, setStudioRedoStack] = useState<StudioContentBundle[]>([]);
  const [inlineEditorOpen, setInlineEditorOpen] = useState(false);
  const [inlineEditorSlug, setInlineEditorSlug] = useState<string | undefined>(undefined);
  const [studioPreviewOverride, setStudioPreviewOverride] = useState<{
    published: StudioContentBundle;
    collectionItems: CollectionItem[];
  } | null>(null);
  const isStudioPreviewFrame =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('studio_preview') === '1';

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
  const [dismissedEmergencyId, setDismissedEmergencyId] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab !== 'home') {
      setShowHomeEmergencyPopup(false);
      return;
    }

    setShowHomeEmergencyPopup(false);

    const firstPopupTimer = window.setTimeout(() => {
      setShowHomeEmergencyPopup(true);
    }, 10_000);

    return () => {
      window.clearTimeout(firstPopupTimer);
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

  const historyStackRef = useRef<NavHistoryEntry[]>([]);
  const historyIndexRef = useRef<number>(0);
  const historyCounterRef = useRef<number>(1);
  const modalGuardActiveRef = useRef<boolean>(false);
  const ignoreNextPopRef = useRef<boolean>(false);
  const donorsRef = useRef<Donor[]>(donors);
  const focusedWorkIdRef = useRef<string | null>(focusedWorkId);
  const selectedCommitteeRef = useRef<CommitteeType>(selectedCommittee);
  const activeOverlayRef = useRef<{ label: string; close: () => void } | null>(null);
  const [, setHistoryVersion] = useState(0);

  useEffect(() => {
    donorsRef.current = donors;
  }, [donors]);

  useEffect(() => {
    focusedWorkIdRef.current = focusedWorkId;
  }, [focusedWorkId]);

  useEffect(() => {
    selectedCommitteeRef.current = selectedCommittee;
  }, [selectedCommittee]);

  // Seed the initial browser history entry on first mount so Back never leaves Sondhani unexpectedly
  useEffect(() => {
    if (typeof window === 'undefined' || historyStackRef.current.length > 0) return;
    const initialUrl = `${window.location.pathname}${window.location.search}`;
    const entry: NavHistoryEntry = {
      id: `nav-0`,
      tab: initialTabParam,
      label: getTabDisplayLabel(initialTabParam),
      donorId: initialDonorParam,
      workId: initialWorkParam,
      committee: initialTabParam === 'leadership' ? initialCommitteeParam : null,
      scrollY: 0,
      url: initialUrl,
    };
    historyStackRef.current = [entry];
    historyIndexRef.current = 0;
    if (!window.history.state?.sondhaniNav) {
      window.history.replaceState(
        {
          sondhaniNav: true,
          entryId: entry.id,
          tab: entry.tab,
          donorId: entry.donorId || null,
          workId: entry.workId || null,
          committee: entry.committee || null,
        },
        '',
        initialUrl
      );
    }
    setHistoryVersion((v) => v + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const navigateTab = useCallback(
    (rawTab: string, options?: { donor?: Donor | null }) => {
      const targetTab = normalizeTab(rawTab);
      const nextDonor = options && 'donor' in options ? (options.donor ?? null) : null;
      const nextWorkId = targetTab === 'our_works' ? focusedWorkIdRef.current : null;
      const nextCommittee = targetTab === 'leadership' ? selectedCommitteeRef.current : null;

      setActiveTab(targetTab);
      setNotFoundLabel(targetTab === 'not_found' ? `?tab=${rawTab}` : '');
      setInspectedDonor(nextDonor);

      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('cert');
        if (targetTab !== 'our_works') {
          url.searchParams.delete('work');
        }
        if (targetTab !== 'leadership') {
          url.searchParams.delete('committee');
        }
        if (nextDonor) {
          url.searchParams.delete('tab');
          url.searchParams.set('donor', nextDonor.id);
        } else {
          url.searchParams.delete('donor');
          if (targetTab === 'home') {
            url.searchParams.delete('tab');
          } else {
            url.searchParams.set('tab', targetTab);
          }
        }
        const nextPathname = url.pathname === '/' || url.pathname === '/index.html' ? url.pathname : '/';
        const nextUrl = `${nextPathname}${url.search}`;

        const stack = historyStackRef.current;
        const curIdx = historyIndexRef.current;
        const curEntry = stack[curIdx];
        if (curEntry) {
          curEntry.scrollY = window.scrollY;
        }

        const nextKey = buildHistoryEntryKey(targetTab, nextDonor?.id, nextWorkId, nextCommittee);
        const curKey = curEntry
          ? buildHistoryEntryKey(curEntry.tab, curEntry.donorId, curEntry.workId, curEntry.committee)
          : '';

        const replacingModalGuard =
          modalGuardActiveRef.current || window.history.state?.sondhaniModalGuard === true;

        if (nextKey === curKey && curEntry) {
          curEntry.url = nextUrl;
          window.history.replaceState(
            {
              sondhaniNav: true,
              entryId: curEntry.id,
              tab: curEntry.tab,
              donorId: curEntry.donorId || null,
              workId: curEntry.workId || null,
              committee: curEntry.committee || null,
            },
            '',
            nextUrl
          );
          modalGuardActiveRef.current = false;
        } else {
          const nextEntry: NavHistoryEntry = {
            id: `nav-${historyCounterRef.current++}`,
            tab: targetTab,
            label: getTabDisplayLabel(targetTab, { donorName: nextDonor?.fullName || null }),
            donorId: nextDonor?.id || null,
            workId: nextWorkId,
            committee: nextCommittee,
            scrollY: 0,
            url: nextUrl,
          };
          const trimmed = stack.slice(0, curIdx + 1);
          trimmed.push(nextEntry);
          if (trimmed.length > MAX_HISTORY_ENTRIES) {
            trimmed.splice(0, trimmed.length - MAX_HISTORY_ENTRIES);
          }
          historyStackRef.current = trimmed;
          historyIndexRef.current = trimmed.length - 1;
          const historyState = {
            sondhaniNav: true,
            entryId: nextEntry.id,
            tab: nextEntry.tab,
            donorId: nextEntry.donorId || null,
            workId: nextEntry.workId || null,
            committee: nextEntry.committee || null,
          };
          if (replacingModalGuard) {
            window.history.replaceState(historyState, '', nextUrl);
            modalGuardActiveRef.current = false;
          } else {
            window.history.pushState(historyState, '', nextUrl);
          }
          setHistoryVersion((v) => v + 1);
        }

        window.scrollTo(0, 0);
      }
    },
    []
  );

  // Sync browser/phone Back & Forward buttons with in-app history and topmost open overlay
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (event: PopStateEvent) => {
      if (ignoreNextPopRef.current) {
        ignoreNextPopRef.current = false;
        return;
      }

      if (activeOverlayRef.current) {
        modalGuardActiveRef.current = false;
        activeOverlayRef.current.close();
        return;
      }

      const stack = historyStackRef.current;
      const state = event.state;
      let targetIdx = -1;
      if (state?.entryId) {
        targetIdx = stack.findIndex((e) => e.id === state.entryId);
      }
      if (targetIdx === -1) {
        const params = new URLSearchParams(window.location.search);
        const urlDonor = params.get('donor');
        const urlTab = urlDonor ? 'profile' : normalizeTab(params.get('tab'));
        const urlWork = params.get('work');
        const urlCommittee =
          params.get('committee') === 'advisory' ? 'advisory' : 'executive';
        if (historyIndexRef.current > 0) {
          historyIndexRef.current -= 1;
        }
        setActiveTab(urlTab);
        setNotFoundLabel(urlTab === 'not_found' ? `?tab=${params.get('tab') || ''}` : '');
        setFocusedWorkId(urlWork);
        if (urlTab === 'leadership') {
          setSelectedCommittee(urlCommittee);
        }
        setInspectedDonor(
          urlDonor ? donorsRef.current.find((d) => d.id === urlDonor) ?? null : null
        );
        setHistoryVersion((v) => v + 1);
        return;
      }

      historyIndexRef.current = targetIdx;
      const entry = stack[targetIdx];
      setActiveTab(entry.tab);
      setNotFoundLabel(entry.tab === 'not_found' ? `?tab=${entry.tab}` : '');
      setFocusedWorkId(entry.workId || null);
      if (entry.committee) {
        setSelectedCommittee(entry.committee);
      }
      setInspectedDonor(
        entry.donorId ? donorsRef.current.find((d) => d.id === entry.donorId) ?? null : null
      );
      setHistoryVersion((v) => v + 1);

      const restoreY = typeof entry.scrollY === 'number' ? entry.scrollY : 0;
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: restoreY, behavior: 'auto' });
      });
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
        if (tok) {
          clearSavedAuthSession();
          accessTokenRef.current = null;
          setAccessToken(null);
        }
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
      if (Array.isArray(data.posts)) {
        setPosts(data.posts);
        if (pendingStoryLinkRef.current) {
          const requestedStoryId = pendingStoryLinkRef.current;
          const story = data.posts.find(
            (p: CommunityPost) =>
              p.id === requestedStoryId && p.postType === 'video_story' && p.isPublished !== false
          );
          pendingStoryLinkRef.current = null;
          if (story) {
            setActiveStoryModalId(story.id);
          } else {
            showToast('Video story not found or unpublished.');
          }
        }
      }
      if (data.communitySocial && typeof data.communitySocial === 'object') {
        setCommunitySocial({
          followingIds: Array.isArray(data.communitySocial.followingIds) ? data.communitySocial.followingIds : [],
          followerIds: Array.isArray(data.communitySocial.followerIds) ? data.communitySocial.followerIds : [],
          followerCounts: data.communitySocial.followerCounts ?? {},
          followingMap: data.communitySocial.followingMap ?? {},
          bookmarkedPostIds: Array.isArray(data.communitySocial.bookmarkedPostIds)
            ? data.communitySocial.bookmarkedPostIds
            : [],
          blockedDonorIds: Array.isArray(data.communitySocial.blockedDonorIds)
            ? data.communitySocial.blockedDonorIds
            : [],
          reports: Array.isArray(data.communitySocial.reports) ? data.communitySocial.reports : [],
        });
      }
      if (Array.isArray(data.camps)) setCamps(data.camps);
      if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      if (Array.isArray(data.notices)) setNotices(data.notices);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      if ('siteContent' in data) setSiteContent(mergeSiteContent(data.siteContent));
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
        if ('siteContent' in cached) setSiteContent(mergeSiteContent((cached as any).siteContent));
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
      if ('siteContent' in data) setSiteContent(mergeSiteContent(data.siteContent));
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

  // Real-time WebSocket synchronization with auto-reconnect and state reconciliation
  const realtimeCallbacksRef = useRef({
    loadBootstrap,
    loadSuperAdminOverview,
    activeTab,
    isSuperAdmin: authUser?.role === 'super_admin',
  });
  useEffect(() => {
    realtimeCallbacksRef.current = {
      loadBootstrap,
      loadSuperAdminOverview,
      activeTab,
      isSuperAdmin: authUser?.role === 'super_admin',
    };
  }, [loadBootstrap, loadSuperAdminOverview, activeTab, authUser?.role]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;

    let socket: WebSocket | null = null;
    let disposed = false;
    let reconnectAttempt = 0;
    let reconnectTimer: number | null = null;
    let syncDebounceTimer: number | null = null;
    let hasConnectedOnce = false;

    const triggerLiveSync = () => {
      if (syncDebounceTimer !== null) {
        window.clearTimeout(syncDebounceTimer);
      }
      syncDebounceTimer = window.setTimeout(() => {
        syncDebounceTimer = null;
        const {
          loadBootstrap: syncBootstrap,
          loadSuperAdminOverview: syncAdmin,
          activeTab: currentTab,
          isSuperAdmin,
        } = realtimeCallbacksRef.current;
        void syncBootstrap();
        if (currentTab === 'admin' && isSuperAdmin) {
          void syncAdmin();
        }
      }, 220);
    };

    const scheduleReconnect = () => {
      if (disposed || reconnectTimer !== null) return;
      const delay = Math.min(1000 * Math.pow(2, reconnectAttempt), 15000);
      reconnectAttempt += 1;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        connect();
      }, delay);
    };

    const connect = () => {
      if (disposed) return;
      if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
        return;
      }
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      try {
        socket = new WebSocket(wsUrl);
      } catch {
        scheduleReconnect();
        return;
      }

      socket.onopen = () => {
        reconnectAttempt = 0;
        if (hasConnectedOnce) {
          triggerLiveSync();
        }
        hasConnectedOnce = true;
      };

      socket.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data));
          if (msg?.type === 'sync:changed') {
            triggerLiveSync();
          }
        } catch {
          // Ignore non-JSON frames
        }
      };

      socket.onclose = () => {
        socket = null;
        if (!disposed) {
          scheduleReconnect();
        }
      };

      socket.onerror = () => {
        // onclose will trigger reconnect with backoff
      };
    };

    const handleOnlineReconnect = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      reconnectAttempt = 0;
      connect();
      triggerLiveSync();
    };

    const handleVisibilityReconnect = () => {
      if (document.visibilityState === 'visible') {
        if (!socket || socket.readyState !== WebSocket.OPEN) {
          handleOnlineReconnect();
        }
      }
    };

    connect();
    window.addEventListener('online', handleOnlineReconnect);
    document.addEventListener('visibilitychange', handleVisibilityReconnect);

    return () => {
      disposed = true;
      window.removeEventListener('online', handleOnlineReconnect);
      document.removeEventListener('visibilitychange', handleVisibilityReconnect);
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      if (syncDebounceTimer !== null) window.clearTimeout(syncDebounceTimer);
      if (socket) {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onclose = null;
        socket.onerror = null;
        try {
          socket.close();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleAuthSuccess = (payload: {
    accessToken: string;
    user: AuthUser;
    donor: Donor;
    rememberMe?: boolean;
  }) => {
    const shouldRemember = payload.rememberMe !== false;
    saveAuthSession(payload.accessToken, shouldRemember, payload.user.email);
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
    clearSavedAuthSession();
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

  // Executive (President / Secretary / Super Admin): Issue Official Certificate
  const handleIssueCertificate = async (payload: {
    donorId: string;
    achievementName: string;
    authorizedSigner?: string;
    notes?: string;
  }) => {
    const res = await fetch('/api/admin/certificates/issue', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to issue certificate.');
      return { ok: false, error: data?.error || 'Failed to issue certificate.' };
    }
    if (data.certificate) {
      setCertificates((prev) =>
        prev.some((c) => c.id === data.certificate.id) ? prev : [data.certificate, ...prev]
      );
    }
    if (data.donor) {
      setDonors((prev) => prev.map((d) => (d.id === data.donor.id ? data.donor : d)));
      if (currentDonor?.id === data.donor.id) setCurrentDonor(data.donor);
    }
    if (data.notification && (data.notification.userId === 'all' || data.notification.userId === currentDonor?.id)) {
      setNotifications((prev) => [data.notification, ...prev]);
    }
    showToast(`Official certificate ${data.certificate?.id || ''} issued.`);
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
    return { ok: true, certificate: data.certificate as Certificate | undefined };
  };

  // Executive (President / Secretary / Super Admin): Make / Revoke Normal Verification Admin
  const handleManageNormalAdminRole = async (donorId: string, role: 'donor' | 'admin') => {
    const res = await fetch(`/api/admin/team/${encodeURIComponent(donorId)}/role`, {
      method: 'PATCH',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to update admin role.');
      return { ok: false, error: data?.error || 'Failed to update admin role.' };
    }
    setDonors((prev) => prev.map((d) => (d.id === donorId ? { ...d, role } : d)));
    showToast(
      role === 'admin'
        ? 'Member appointed as Verification Admin.'
        : 'Verification Admin access revoked.'
    );
    if (authUser?.role === 'super_admin') loadSuperAdminOverview();
    return { ok: true };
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

  // Super Admin: Save / Reset Full-Website CMS Content
  const handleSaveSiteContent = async (content: SiteContent): Promise<boolean> => {
    try {
      const res = await fetch('/api/super-admin/site-content', {
        method: 'PUT',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(content),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Failed to save website content changes.');
        return false;
      }
      setSiteContent(mergeSiteContent(data.siteContent));
      showToast('Website content published live across all pages.');
      loadSuperAdminOverview();
      return true;
    } catch {
      showToast('Network error while saving website content.');
      return false;
    }
  };

  const handleResetSiteContent = async () => {
    const res = await fetch('/api/super-admin/site-content/reset', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to reset website content.');
      return;
    }
    setSiteContent(DEFAULT_SITE_CONTENT);
    showToast('Website content reset to built-in defaults.');
    loadSuperAdminOverview();
  };

  // Executive & Super Admin: Save / Reset Custom Certificate Template
  const handleSaveCertificateTemplate = async (
    template: CertificateTemplateConfig
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/certificate-template', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ certificateTemplate: template }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data?.error || 'Failed to save certificate template.';
        showToast(errMsg);
        return { ok: false, error: errMsg };
      }
      setSiteContent(mergeSiteContent(data.siteContent));
      showToast('Certificate template published live across Sondhani.');
      return { ok: true };
    } catch {
      const errMsg = 'Network error while saving certificate template.';
      showToast(errMsg);
      return { ok: false, error: errMsg };
    }
  };

  const handleResetCertificateTemplate = async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    try {
      const res = await fetch('/api/admin/certificate-template/reset', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data?.error || 'Failed to reset certificate template.';
        showToast(errMsg);
        return { ok: false, error: errMsg };
      }
      setSiteContent(mergeSiteContent(data.siteContent));
      showToast('Certificate design reset to Sondhani default.');
      return { ok: true };
    } catch {
      const errMsg = 'Network error while resetting certificate template.';
      showToast(errMsg);
      return { ok: false, error: errMsg };
    }
  };

  // Super Admin & General Secretary: Toggle Hero Section between Present and Previous views
  const handleSwitchHeroView = async (variant: HeroViewVariant) => {
    setIsSwitchingHeroView(true);
    try {
      const res = await fetch('/api/admin/hero-view', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ variant }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to switch homepage hero view.');
        return;
      }
      setSiteContent((prev) =>
        mergeSiteContent(
          data.siteContent ?? {
            ...prev,
            homepage: {
              ...prev.homepage,
              heroViewVariant: variant,
            },
          }
        )
      );
      showToast(
        variant === 'editorial_split'
          ? 'Hero view switched to Previous (Editorial Split Photo).'
          : 'Hero view switched to Present (Centered Spotlight).'
      );
    } catch {
      showToast('Network error while switching homepage hero view.');
    } finally {
      setIsSwitchingHeroView(false);
    }
  };

  // Super Admin & General Secretary: Toggle Compact Impact Hub vs Classic 4-Section Stack
  const handleSwitchImpactHubView = async (variant: ImpactHubVariant) => {
    setIsSwitchingImpactHubView(true);
    try {
      const res = await fetch('/api/admin/impact-hub-view', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ variant }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to switch impact hub view.');
        return;
      }
      setSiteContent((prev) =>
        mergeSiteContent(
          data.siteContent ?? {
            ...prev,
            homepage: {
              ...prev.homepage,
              impactHubVariant: variant,
            },
          }
        )
      );
      showToast(
        variant === 'compact_hub'
          ? 'Switched to Compact Impact Hub (consolidated 4-tab view).'
          : 'Switched to Classic 4-section homepage layout.'
      );
    } catch {
      showToast('Network error while switching impact hub view.');
    } finally {
      setIsSwitchingImpactHubView(false);
    }
  };

  // Super Admin & General Secretary: Update Official Unit Name (Bangla/English) & Active Language
  const handleUpdateUnitName = async (payload: {
    language?: BrandNameLanguage;
    unitNameBn?: string;
    unitNameEn?: string;
  }): Promise<boolean> => {
    setIsUpdatingUnitName(true);
    try {
      const res = await fetch('/api/admin/unit-name', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update official unit name.');
        return false;
      }
      setSiteContent((prev) =>
        mergeSiteContent(
          data.siteContent ?? {
            ...prev,
            homepage: {
              ...prev.homepage,
              ...(payload.language ? { unitNameLanguage: payload.language } : {}),
              ...(payload.unitNameBn !== undefined ? { unitNameBn: payload.unitNameBn } : {}),
              ...(payload.unitNameEn !== undefined ? { unitNameEn: payload.unitNameEn } : {}),
            },
          }
        )
      );
      if (payload.unitNameBn !== undefined || payload.unitNameEn !== undefined) {
        showToast('Official unit names saved.');
      } else if (payload.language === 'bn') {
        showToast('Unit name language switched to Bangla.');
      } else if (payload.language === 'en') {
        showToast('Unit name language switched to English.');
      }
      return true;
    } catch {
      showToast('Network error while updating official unit name.');
      return false;
    } finally {
      setIsUpdatingUnitName(false);
    }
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

  const handleCreateRecord = async (
    table: CrudTableName,
    payload: Record<string, unknown>
  ): Promise<boolean> => {
    const res = await fetch(`/api/super-admin/records/${encodeURIComponent(table)}`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      showToast(data?.error || 'Failed to create record.');
      return false;
    }
    showToast(`Created new record in ${table}.`);
    refreshStats();
    loadSuperAdminOverview();
    return true;
  };

  const handleDeleteRecord = async (table: string, id: string) => {
    // Prefer soft-delete into Recycle Bin so deletions remain recoverable for 30 days
    const softRes = await fetch('/api/studio/recycle-bin/soft-delete', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ table, id }),
    });
    if (softRes.ok) {
      const softData = await softRes.json().catch(() => ({}));
      if (softData?.studio) setStudioState(softData.studio);
      showToast(`Moved record ${id} to Recycle Bin (recoverable for 30 days).`);
      refreshStats();
      loadSuperAdminOverview();
      return;
    }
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

  // Load Zero-Code Studio public config & full state for staff
  const refreshStudioPublic = useCallback(async () => {
    try {
      const res = await fetch('/api/studio/public', { credentials: 'same-origin' });
      if (res.ok) {
        const data = await res.json();
        setStudioPublic(data);
      }
    } catch {
      // Non-fatal
    }
  }, []);

  const refreshStudioState = useCallback(async () => {
    if (!authUser || !isStaffRole(authUser.role)) return;
    try {
      const res = await fetch('/api/studio/state', {
        credentials: 'same-origin',
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.studio) setStudioState(data.studio);
        if (data.myPermissions) setMyStudioPermissions(data.myPermissions);
      }
    } catch {
      // Non-fatal
    }
  }, [authUser, accessToken]);

  useEffect(() => {
    void refreshStudioPublic();
  }, [refreshStudioPublic]);

  useEffect(() => {
    if (authUser && isStaffRole(authUser.role)) {
      void refreshStudioState();
    } else {
      setStudioState(null);
      setMyStudioPermissions({});
    }
  }, [authUser, refreshStudioState]);

  const handleUpdateStudioDraft = (updater: (prev: StudioContentBundle) => StudioContentBundle) => {
    setStudioState((prev) => {
      if (!prev) return prev;
      const nextDraft = updater(prev.draft);
      setStudioUndoStack((stk) => [...stk.slice(-24), prev.draft]);
      setStudioRedoStack([]);
      return {
        ...prev,
        draft: nextDraft,
        hasUnpublishedChanges: true,
      };
    });
  };

  const handleStudioUndo = () => {
    setStudioUndoStack((stk) => {
      if (stk.length === 0 || !studioState) return stk;
      const previous = stk[stk.length - 1];
      setStudioRedoStack((r) => [...r, studioState.draft]);
      setStudioState((cur) => (cur ? { ...cur, draft: previous, hasUnpublishedChanges: true } : cur));
      return stk.slice(0, -1);
    });
  };

  const handleStudioRedo = () => {
    setStudioRedoStack((stk) => {
      if (stk.length === 0 || !studioState) return stk;
      const next = stk[stk.length - 1];
      setStudioUndoStack((u) => [...u, studioState.draft]);
      setStudioState((cur) => (cur ? { ...cur, draft: next, hasUnpublishedChanges: true } : cur));
      return stk.slice(0, -1);
    });
  };

  const handleSaveStudioDraft = async () => {
    if (!studioState) return;
    const res = await fetch('/api/studio/draft', {
      method: 'PUT',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ draft: studioState.draft }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.studio) {
      setStudioState(data.studio);
      showToast('Draft saved safely.');
    } else {
      showToast(data?.error || 'Could not save draft.');
    }
  };

  const handlePublishStudio = async (note?: string) => {
    if (!studioState) return;
    const res = await fetch('/api/studio/publish', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ draft: studioState.draft, note }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.studio) {
      setStudioState(data.studio);
      void refreshStudioPublic();
      showToast(`Published live v${data.studio.publishedVersionNumber}.`);
    } else {
      showToast(data?.error || 'Publish failed.');
    }
  };

  useEffect(() => {
    if (!isStudioPreviewFrame) return;
    const handlePreviewMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'sondhani:studio-preview' && event.data?.draft) {
        setStudioPreviewOverride({
          published: event.data.draft as StudioContentBundle,
          collectionItems: Array.isArray(event.data.collectionItems)
            ? (event.data.collectionItems as CollectionItem[])
            : [],
        });
        if (typeof event.data.target === 'string' && event.data.target.length > 0) {
          setActiveTab(event.data.target);
        }
      }
    };
    window.addEventListener('message', handlePreviewMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'sondhani:studio-preview-ready' }, window.location.origin);
    }
    return () => window.removeEventListener('message', handlePreviewMessage);
  }, [isStudioPreviewFrame]);

  const effectiveStudioPublished = studioPreviewOverride?.published ?? studioPublic?.published;
  const effectiveStudioCollectionItems =
    studioPreviewOverride?.collectionItems ?? studioPublic?.collectionItems ?? [];

  const activeFeatureFlag = effectiveStudioPublished?.featureFlags.find((f) => f.key === activeTab);
  const isBlockedByFeatureFlag =
    !isStudioPreviewFrame &&
    Boolean(activeFeatureFlag) &&
    authUser?.role !== 'super_admin' &&
    (activeFeatureFlag!.mode === 'maintenance' ||
      activeFeatureFlag!.mode === 'hidden' ||
      (activeFeatureFlag!.mode === 'staff_only' && !isStaffRole(authUser?.role)));
  const activeCustomPage = activeTab.startsWith('page:')
    ? effectiveStudioPublished?.customPages.find((p) => p.slug === activeTab.slice(5)) || null
    : null;

  // Community Social Network (server-authoritative & authenticated)
  const handleReactPost = async (postId: string, reactionType: ReactionType) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to react to community posts.');
      return;
    }
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/react`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ reactionType }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update reaction right now.');
        return;
      }
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                hasLiked: Boolean(data.hasLiked),
                userReaction: data.userReaction ?? null,
                reactions: data.reactions ?? p.reactions,
                likesCount: Number(data.likesCount ?? p.likesCount),
              }
            : p
        )
      );
    } catch {
      showToast('Network error while reacting to post.');
    }
  };

  const handleBookmarkPost = async (postId: string) => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to save posts.');
      return;
    }
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/bookmark`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to save post.');
        return;
      }
      const nextSaved = Boolean(data.isBookmarked);
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, isBookmarked: nextSaved } : p))
      );
      setCommunitySocial((prev) => ({
        ...prev,
        bookmarkedPostIds: nextSaved
          ? Array.from(new Set([...prev.bookmarkedPostIds, postId]))
          : prev.bookmarkedPostIds.filter((id) => id !== postId),
      }));
      showToast(nextSaved ? 'Saved to your bookmarked posts.' : 'Removed from saved posts.');
    } catch {
      showToast('Network error while saving post.');
    }
  };

  const handlePinPost = async (postId: string) => {
    if (!authUser) return;
    try {
      const res = await fetch(`/api/posts/${encodeURIComponent(postId)}/pin`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update pinned status.');
        return;
      }
      const nextPinned = Boolean(data.isPinned);
      setPosts((prev) =>
        prev
          .map((p) => (p.id === postId ? { ...p, isPinned: nextPinned } : p))
          .sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)))
      );
      showToast(nextPinned ? 'Post pinned to top of Community.' : 'Post unpinned.');
    } catch {
      showToast('Network error while pinning post.');
    }
  };

  const handleAddComment = async (postId: string, text: string, parentId?: string) => {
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
        body: JSON.stringify({ text, parentId }),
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

  const handleDeleteComment = async (postId: string, commentId: string) => {
    if (!authUser) return;
    try {
      const res = await fetch(
        `/api/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
        {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: authHeaders(),
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to delete comment.');
        return;
      }
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: data.comments || p.comments } : p))
      );
      showToast('Comment removed.');
    } catch {
      showToast('Network error while deleting comment.');
    }
  };

  const handleCreatePost = async (payload: {
    postType: CommunityPostType;
    content: string;
    imageUrl?: string;
    visibility: PostVisibility;
    isPinned?: boolean;
  }): Promise<boolean> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to share a community post.');
      return false;
    }
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Failed to publish post.');
        return false;
      }
      setPosts((prev) =>
        [data.post, ...prev].sort((a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)))
      );
      showToast('Published to Sondhani Community!');
      return true;
    } catch {
      showToast('Network error while publishing post.');
      return false;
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

  const handleRecordVideoView = useCallback(async (storyId: string) => {
    if (!storyId || storyId.startsWith('shared-watch-')) return;
    const storageKey = `sondhani_vview_${storyId}`;
    try {
      if (typeof window !== 'undefined' && window.sessionStorage.getItem(storageKey)) {
        return;
      }
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(storageKey, '1');
      }
    } catch {
      // sessionStorage unavailable
    }
    try {
      const res = await fetch(`/api/video-stories/${encodeURIComponent(storyId)}/view`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => ({}));
      if (typeof data?.viewsCount === 'number') {
        setPosts((prev) =>
          prev.map((p) => (p.id === storyId ? { ...p, viewsCount: data.viewsCount } : p))
        );
      }
    } catch {
      // non-fatal view counter failure
    }
  }, []);

  const handleShareVideoStory = useCallback((story: CommunityPost) => {
    if (typeof window === 'undefined') return;
    const shareUrl = buildStoryShareUrl(window.location.origin, story.id);
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => showToast('Facebook share link copied!'))
        .catch(() => showToast('Could not copy link.'));
    } else {
      showToast('Copy link from your browser address bar.');
    }
  }, []);

  const handleCreateVideoStory = async (
    payload: VideoStoryPayload
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const res = await fetch('/api/video-stories', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.story) {
        const error = data?.error || 'Failed to save video story.';
        showToast(error);
        return { ok: false, error };
      }
      const created: CommunityPost = data.story;
      setPosts((prev) => [
        created,
        ...prev.map((p) =>
          created.isFeaturedStory && p.postType === 'video_story'
            ? { ...p, isFeaturedStory: false }
            : p
        ),
      ]);
      showToast(created.isPublished === false ? 'Video story saved as draft.' : 'Donor video story published!');
      return { ok: true };
    } catch {
      const error = 'Network error while saving video story.';
      showToast(error);
      return { ok: false, error };
    }
  };

  const handleUpdateVideoStory = async (
    storyId: string,
    payload: Partial<VideoStoryPayload>
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const res = await fetch(`/api/video-stories/${encodeURIComponent(storyId)}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.story) {
        const error = data?.error || 'Failed to update video story.';
        showToast(error);
        return { ok: false, error };
      }
      const updated: CommunityPost = data.story;
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === storyId) return updated;
          if (updated.isFeaturedStory && p.postType === 'video_story') {
            return { ...p, isFeaturedStory: false };
          }
          return p;
        })
      );
      showToast('Video story updated.');
      return { ok: true };
    } catch {
      const error = 'Network error while updating video story.';
      showToast(error);
      return { ok: false, error };
    }
  };

  const handleDeleteVideoStory = async (
    storyId: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return { ok: false, error: 'Please sign in first.' };
    }
    try {
      const res = await fetch(`/api/video-stories/${encodeURIComponent(storyId)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: authHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const error = data?.error || 'Failed to delete video story.';
        showToast(error);
        return { ok: false, error };
      }
      setPosts((prev) => prev.filter((p) => p.id !== storyId));
      showToast('Video story deleted.');
      return { ok: true };
    } catch {
      const error = 'Network error while deleting video story.';
      showToast(error);
      return { ok: false, error };
    }
  };

  const handleFollowToggle = async (targetDonorId: string) => {
    if (!authUser || !currentDonor) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to follow SZMC members.');
      return;
    }
    try {
      const res = await fetch(`/api/community/follow/${encodeURIComponent(targetDonorId)}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update follow status.');
        return;
      }
      const isFollowing = Boolean(data.isFollowing);
      setCommunitySocial((prev) => {
        const nextFollowing = isFollowing
          ? Array.from(new Set([...prev.followingIds, targetDonorId]))
          : prev.followingIds.filter((id) => id !== targetDonorId);
        const prevCount = prev.followerCounts[targetDonorId] ?? 0;
        return {
          ...prev,
          followingIds: nextFollowing,
          followerCounts: {
            ...prev.followerCounts,
            [targetDonorId]: Math.max(0, prevCount + (isFollowing ? 1 : -1)),
          },
          followingMap: {
            ...prev.followingMap,
            [currentDonor.id]: nextFollowing,
          },
        };
      });
      const targetName = donors.find((d) => d.id === targetDonorId)?.fullName ?? 'member';
      showToast(isFollowing ? `Following ${targetName}.` : `Unfollowed ${targetName}.`);
    } catch {
      showToast('Network error while updating connection.');
    }
  };

  const handleBlockToggle = async (targetDonorId: string, donorName: string) => {
    if (!authUser || !currentDonor) {
      setIsAuthModalOpen(true);
      return;
    }
    try {
      const res = await fetch(`/api/community/block/${encodeURIComponent(targetDonorId)}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to update block setting.');
        return;
      }
      const isBlocked = Boolean(data.isBlocked);
      setCommunitySocial((prev) => {
        const nextBlocked = isBlocked
          ? Array.from(new Set([...prev.blockedDonorIds, targetDonorId]))
          : prev.blockedDonorIds.filter((id) => id !== targetDonorId);
        const nextFollowing = isBlocked
          ? prev.followingIds.filter((id) => id !== targetDonorId)
          : prev.followingIds;
        return {
          ...prev,
          blockedDonorIds: nextBlocked,
          followingIds: nextFollowing,
          followingMap: {
            ...prev.followingMap,
            [currentDonor.id]: nextFollowing,
          },
        };
      });
      if (isBlocked) {
        setPosts((prev) => prev.filter((p) => p.authorId !== targetDonorId));
        showToast(`${donorName} blocked. Their posts are hidden from your feed.`);
      } else {
        showToast(`${donorName} unblocked.`);
        loadBootstrap();
      }
    } catch {
      showToast('Network error while updating block setting.');
    }
  };

  const handleReportPost = async (payload: {
    postId: string;
    commentId?: string;
    reason: ReportReason;
    details?: string;
  }): Promise<boolean> => {
    if (!authUser) {
      setIsAuthModalOpen(true);
      return false;
    }
    try {
      const res = await fetch('/api/community/report', {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to submit report.');
        return false;
      }
      showToast('Report submitted to Sondhani moderators. Thank you.');
      return true;
    } catch {
      showToast('Network error while submitting report.');
      return false;
    }
  };

  const handleResolveReport = async (
    reportId: string,
    action: 'dismiss' | 'resolve' | 'remove_post'
  ) => {
    if (!authUser) return;
    try {
      const res = await fetch(`/api/community/reports/${encodeURIComponent(reportId)}/resolve`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(data?.error || 'Unable to moderate report.');
        return;
      }
      setCommunitySocial((prev) => ({
        ...prev,
        reports: (prev.reports ?? []).map((r) =>
          r.id === reportId ? { ...r, status: data.status ?? 'resolved' } : r
        ),
      }));
      if (data.removedPostId) {
        setPosts((prev) => prev.filter((p) => p.id !== data.removedPostId));
      }
      showToast(
        action === 'remove_post'
          ? 'Reported post removed and report resolved.'
          : 'Moderation report updated.'
      );
    } catch {
      showToast('Network error while moderating report.');
    }
  };

  const handleSharePost = async (post: CommunityPost) => {
    if (typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/?tab=community&post=${encodeURIComponent(post.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${post.authorName} on Sondhani SZMC Community`,
          text: post.content.slice(0, 140),
          url: shareUrl,
        });
        return;
      }
    } catch {
      // fall through to clipboard copy
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Community post link copied to clipboard.');
    } catch {
      showToast('Unable to copy link in this browser.');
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
  const isDonorStoriesPage = activeTab === 'donor_stories';
  const activeModalStory = useMemo(
    () =>
      transientWatchStory ??
      (activeStoryModalId ? posts.find((p) => p.id === activeStoryModalId) ?? null : null),
    [transientWatchStory, activeStoryModalId, posts]
  );
  const openAdminDonorStories = useCallback(() => {
    setAdminInitialTab('donor_stories');
    setAdminInitialTabNonce((n) => n + 1);
    navigateTab('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigateTab]);

  const activeOverlay = useMemo<{ label: string; close: () => void } | null>(() => {
    if (activeModalStory) {
      return {
        label: 'Close Video',
        close: () => {
          setActiveStoryModalId(null);
          setTransientWatchStory(null);
        },
      };
    }
    if (selectedCertificate) {
      return {
        label: 'Close Certificate',
        close: () => setSelectedCertificate(null),
      };
    }
    if (isVerifyModalOpen) {
      return {
        label: 'Close Verification',
        close: () => setIsVerifyModalOpen(false),
      };
    }
    if (selectedDonorForContact) {
      return {
        label: 'Close Contact',
        close: () => setSelectedDonorForContact(null),
      };
    }
    if (selectedEmergencyRequest) {
      return {
        label: 'Close Request',
        close: () => setSelectedEmergencyRequest(null),
      };
    }
    if (isRecordModalOpen) {
      return {
        label: 'Close Form',
        close: () => setIsRecordModalOpen(false),
      };
    }
    if (isOnboardingModalOpen) {
      return {
        label: 'Close Setup',
        close: () => setIsOnboardingModalOpen(false),
      };
    }
    if (isRequestModalOpen) {
      return {
        label: 'Close Request',
        close: () => setIsRequestModalOpen(false),
      };
    }
    if (isAuthModalOpen) {
      return {
        label: 'Close Sign In',
        close: () => {
          setIsAuthModalOpen(false);
          setRecoveryCredentials(null);
          setAuthModalInitialMode('login');
        },
      };
    }
    if (isQuickJumpOpen) {
      return {
        label: 'Close Search',
        close: () => setIsQuickJumpOpen(false),
      };
    }
    if (isNotificationDrawerOpen) {
      return {
        label: 'Close Notifications',
        close: () => setIsNotificationDrawerOpen(false),
      };
    }
    return null;
  }, [
    activeModalStory,
    selectedCertificate,
    isVerifyModalOpen,
    selectedDonorForContact,
    selectedEmergencyRequest,
    isRecordModalOpen,
    isOnboardingModalOpen,
    isRequestModalOpen,
    isAuthModalOpen,
    isQuickJumpOpen,
    isNotificationDrawerOpen,
  ]);

  useEffect(() => {
    activeOverlayRef.current = activeOverlay;
  }, [activeOverlay]);

  // Keep a single reversible browser history guard entry while any overlay is open
  // so phone/browser Back dismisses the modal before leaving the page.
  const hasActiveOverlay = Boolean(activeOverlay);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (hasActiveOverlay) {
      if (!modalGuardActiveRef.current && window.history.state?.sondhaniModalGuard !== true) {
        window.history.pushState(
          { ...(window.history.state || {}), sondhaniModalGuard: true },
          '',
          window.location.href
        );
        modalGuardActiveRef.current = true;
      }
    } else if (modalGuardActiveRef.current) {
      modalGuardActiveRef.current = false;
      if (window.history.state?.sondhaniModalGuard === true) {
        ignoreNextPopRef.current = true;
        window.history.back();
      }
    }
  }, [hasActiveOverlay]);

  const previousHistoryEntry =
    historyIndexRef.current > 0 ? historyStackRef.current[historyIndexRef.current - 1] ?? null : null;
  const pageBackLabel = previousHistoryEntry?.label || 'Home';
  const showSubpageBack = activeTab !== 'home';
  const showMobileBack = Boolean(activeOverlay) || showSubpageBack;
  const mobileBackLabel = activeOverlay ? activeOverlay.label : pageBackLabel;

  const handleGoBack = useCallback(() => {
    if (activeOverlayRef.current) {
      activeOverlayRef.current.close();
      return;
    }
    if (historyIndexRef.current > 0 && typeof window !== 'undefined') {
      window.history.back();
      return;
    }
    if (activeTab !== 'home') {
      navigateTab('home');
    }
  }, [activeTab, navigateTab]);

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

      {/* Top Navbar (hidden on Donor Stories page which renders its overlaid dark header inside the hero) */}
      {!isDonorStoriesPage && (
        <Navbar
          currentTab={activeTab}
          setCurrentTab={(tab) => navigateTab(tab)}
        onSelectWork={(workId, pillarId = 'all') => {
          setSelectedWorkPillar(workId ? 'all' : pillarId);
          setFocusedWorkId(workId || null);
          navigateTab('our_works');
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.set('tab', 'our_works');
            if (workId) {
              url.searchParams.set('work', workId);
            } else {
              url.searchParams.delete('work');
            }
            window.history.replaceState({}, '', `${url.pathname}${url.search}`);
            if (!workId) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }
        }}
        onSelectAboutSection={(section) => {
          setFocusedAboutSection(section);
          navigateTab('about');
        }}
        currentDonor={currentDonor}
        authUser={authUser}
        notifications={notifications}
        notices={notices}
        siteSettings={siteSettings}
        variant={isFindBloodPage ? 'atmospheric' : isBloodRequestsPage ? 'requests' : 'default'}
        themeMode={siteSettings.themeMode}
        onToggleTheme={handleToggleTheme}
        donorSearchQuery={findBloodSearchQuery}
        onDonorSearchChange={setFindBloodSearchQuery}
        donorSearchInputRef={findBloodSearchInputRef}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
        onOpenNoticeBoard={() => {
          const scrollToBoard = () => {
            const el = document.getElementById('notice-board');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          };
          if (activeTab === 'home') {
            scrollToBoard();
          } else {
            navigateTab('home');
            window.setTimeout(scrollToBoard, 120);
          }
        }}
        onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
        onOpenVerifyCert={() => {
          setVerifyCertId('');
          setIsVerifyModalOpen(true);
        }}
        onOpenQuickJump={() => setIsQuickJumpOpen(true)}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          onLogout={handleLogout}
        />
      )}

      {/* Critical Emergency Banner (Notice now scrolls in the top crimson bar above navbar) */}
      {!isFindBloodPage && !isBloodRequestsPage && !isDonorStoriesPage && (
        activeTab === 'home' ? (
          <div className="fixed top-4 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none flex flex-col gap-2.5">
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
            </AnimatePresence>
          </div>
        ) : (
          <div className="relative z-20">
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

      {/* Scheduled Studio Banners / Slide-Ins / Modals */}
      {!isStudioPreviewFrame && effectiveStudioPublished?.scheduledCampaigns && activeTab !== 'admin' && (
        <ScheduledCampaignOverlays
          campaigns={effectiveStudioPublished.scheduledCampaigns}
          currentTab={activeTab}
          isSignedIn={Boolean(authUser)}
          onNavigate={(tab) => navigateTab(tab)}
        />
      )}

      {/* Main View Area */}
      <main className={`relative z-10 flex-1 flex flex-col ${isFindBloodPage || isBloodRequestsPage ? 'pb-0' : activeTab === 'home' ? 'pb-16 md:pb-0' : 'pb-20 md:pb-8'}`}>
        {showSubpageBack && !isDonorStoriesPage && (
          <SubpageBackBar
            visible={showSubpageBack}
            label={pageBackLabel}
            variant={isFindBloodPage || isBloodRequestsPage ? 'atmospheric' : 'default'}
            onBack={handleGoBack}
          />
        )}

        {isBlockedByFeatureFlag && activeFeatureFlag && (
          <ModuleMaintenanceNotice
            title={activeFeatureFlag.label}
            message={
              activeFeatureFlag.mode === 'staff_only'
                ? 'This module is currently restricted to authorized Sondhani staff.'
                : activeFeatureFlag.mode === 'hidden'
                  ? 'This section is currently hidden.'
                  : activeFeatureFlag.maintenanceMessage || 'This module is temporarily under maintenance.'
            }
            mode={activeFeatureFlag.mode as 'maintenance' | 'staff_only' | 'hidden'}
            onGoHome={() => navigateTab('home')}
          />
        )}

        {activeTab.startsWith('page:') && (
          activeCustomPage ? (
            <PageBlockRenderer
              page={activeCustomPage}
              forms={effectiveStudioPublished?.customForms || []}
              collections={effectiveStudioPublished?.customCollections || []}
              collectionItems={effectiveStudioCollectionItems}
              accessToken={accessToken}
              isSignedIn={Boolean(authUser)}
              onNavigate={(tab) => navigateTab(tab)}
              onRequireAuth={() => setIsAuthModalOpen(true)}
            />
          ) : (
            <NotFoundView
              requestedPath={`?tab=${activeTab}`}
              onNavigate={(tab) => navigateTab(tab)}
            />
          )
        )}

        {!isBlockedByFeatureFlag && activeTab === 'home' && (() => {
          const orderedHomeSections = resolveNormalizedHomepageOrder(
            effectiveStudioPublished?.homepageSectionOrder
          );
          const hiddenHomeSections = new Set(
            effectiveStudioPublished?.hiddenHomepageSections || []
          );
          const isCompactImpactHub = siteContent.homepage?.impactHubVariant !== 'classic';
          const consolidatedImpactKeys = new Set([
            'ongoing_projects',
            'community',
            'events_news',
            'donation_campaigns',
          ]);
          let compactImpactHubRendered = false;
          const canToggleImpactHub = canSwitchHeroView(authUser?.role);

          const renderCompactImpactHub = () => (
            <CompactImpactHubSection
              key="compact_impact_hub"
              events={siteContent.eventsAndNews}
              projects={siteContent.ongoingProjects}
              campaigns={siteContent.donationCampaigns}
              achievements={siteContent.achievements}
              camps={camps}
              onDonateBlood={() => {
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
              onNavigateTab={(tab) => navigateTab(tab)}
              switcherControl={
                canToggleImpactHub ? (
                  <div
                    role="group"
                    aria-label="Switch impact sections layout"
                    className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 inline-flex items-center gap-1 p-1 rounded-full border border-[#E7CFD3] bg-white/90 dark:bg-[#1E1218]/90 backdrop-blur-md shadow-[0_6px_18px_-6px_rgba(11,21,38,0.18)]"
                  >
                    <button
                      type="button"
                      disabled={isSwitchingImpactHubView}
                      onClick={() => void handleSwitchImpactHubView('compact_hub')}
                      aria-pressed={true}
                      className="px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold bg-[#BE123C] text-white shadow-sm cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      Compact Hub
                    </button>
                    <button
                      type="button"
                      disabled={isSwitchingImpactHubView}
                      onClick={() => void handleSwitchImpactHubView('classic')}
                      aria-pressed={false}
                      className="px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold text-[#4B5563] dark:text-rose-100/80 hover:bg-[#FFF1F2] dark:hover:bg-white/10 cursor-pointer whitespace-nowrap disabled:opacity-60"
                    >
                      Classic 4
                    </button>
                  </div>
                ) : undefined
              }
            />
          );

          const renderHomeSection = (sectionKey: string): React.ReactNode => {
            if (hiddenHomeSections.has(sectionKey)) return null;
            if (isCompactImpactHub && consolidatedImpactKeys.has(sectionKey)) {
              if (compactImpactHubRendered) return null;
              compactImpactHubRendered = true;
              return renderCompactImpactHub();
            }
            switch (sectionKey) {
              case 'hero':
                if (siteContent.homepage?.heroViewVariant === 'alternate_wave') {
                  const canSwitch = canSwitchHeroView(authUser?.role);
                  const activeLang = siteContent.homepage?.unitNameLanguage === 'en' ? 'en' : 'bn';
                  return (
                    <WaveHeroCounterSection
                      key="hero"
                      statsSummary={statsSummary}
                      isLoading={isBootstrapping}
                      showStats={siteSettings.showLiveStats && !hiddenHomeSections.has('live_stats')}
                      showBloodGroups={!hiddenHomeSections.has('blood_groups')}
                      onSelectBloodGroup={(bg) => {
                        setFindBloodInitialGroup(bg);
                        navigateTab('find_blood');
                      }}
                      switcherControl={
                        canSwitch ? (
                          <div
                            role="group"
                            aria-label="Switch homepage hero view"
                            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 inline-flex items-center gap-1 p-1 rounded-full border border-[#E7CFD3] bg-white/90 backdrop-blur-md shadow-[0_6px_18px_-6px_rgba(11,21,38,0.18)]"
                          >
                            <button
                              type="button"
                              disabled={isSwitchingHeroView}
                              onClick={() => void handleSwitchHeroView('centered')}
                              aria-pressed={false}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold text-[#4B5563] hover:bg-[#FFF1F2] cursor-pointer whitespace-nowrap disabled:opacity-60"
                            >
                              Present
                            </button>
                            <button
                              type="button"
                              disabled={isSwitchingHeroView}
                              onClick={() => void handleSwitchHeroView('editorial_split')}
                              aria-pressed={false}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold text-[#4B5563] hover:bg-[#FFF1F2] cursor-pointer whitespace-nowrap disabled:opacity-60"
                            >
                              Previous
                            </button>
                            <button
                              type="button"
                              disabled={isSwitchingHeroView}
                              aria-pressed={true}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold bg-[#BE123C] text-white shadow-sm cursor-pointer whitespace-nowrap disabled:opacity-60"
                            >
                              Alternate
                            </button>
                            <span aria-hidden="true" className="w-px h-4 bg-[#E7CFD3] mx-0.5" />
                            <button
                              type="button"
                              disabled={isSwitchingHeroView}
                              onClick={() => {
                                if (activeLang !== 'bn') void handleUpdateUnitName({ language: 'bn' });
                              }}
                              className={`px-2 py-1 rounded-full text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                                activeLang === 'bn' ? 'bg-[#BE123C] text-white' : 'text-[#4B5563] hover:bg-[#FFF1F2]'
                              }`}
                            >
                              বাংলা
                            </button>
                            <button
                              type="button"
                              disabled={isSwitchingHeroView}
                              onClick={() => {
                                if (activeLang !== 'en') void handleUpdateUnitName({ language: 'en' });
                              }}
                              className={`px-2 py-1 rounded-full text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                                activeLang === 'en' ? 'bg-[#0F172A] text-white' : 'text-[#4B5563] hover:bg-[#FFF1F2]'
                              }`}
                            >
                              EN
                            </button>
                          </div>
                        ) : undefined
                      }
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
                  );
                }
                return (
                  <HeroSection
                    key="hero"
                    siteSettings={siteSettings}
                    homepageContent={siteContent.homepage}
                    statsSummary={statsSummary}
                    canSwitchView={canSwitchHeroView(authUser?.role)}
                    isSwitchingView={isSwitchingHeroView}
                    onSwitchView={(variant) => {
                      void handleSwitchHeroView(variant);
                    }}
                    onSwitchLanguage={(lang) => {
                      void handleUpdateUnitName({ language: lang });
                    }}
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
                );
              case 'live_stats':
                if (siteContent.homepage?.heroViewVariant === 'alternate_wave') {
                  return null;
                }
                return siteSettings.showLiveStats ? (
                  <LiveStatsSection
                    key="live_stats"
                    statsSummary={statsSummary}
                    isLoading={isBootstrapping}
                  />
                ) : null;
              case 'blood_groups':
                if (siteContent.homepage?.heroViewVariant === 'alternate_wave') {
                  return null;
                }
                return (
                  <BloodGroupAvailabilitySection
                    key="blood_groups"
                    statsSummary={statsSummary}
                    isLoading={isBootstrapping}
                    onSelectBloodGroup={(bg) => {
                      setFindBloodInitialGroup(bg);
                      navigateTab('find_blood');
                    }}
                  />
                );
              case 'ongoing_projects':
                return (
                  <OnGoingProjectsSection
                    key="ongoing_projects"
                    projects={siteContent.ongoingProjects}
                    homepageContent={siteContent.homepage}
                    onSeeAllProjects={() => {
                      setSelectedWorkPillar('all');
                      setFocusedWorkId(null);
                      navigateTab('our_works');
                    }}
                    onNavigateTab={(tab) => navigateTab(tab)}
                    onSelectWork={(workId) => {
                      setSelectedWorkPillar('all');
                      setFocusedWorkId(workId);
                      navigateTab('our_works');
                    }}
                  />
                );
              case 'community':
                return (
                  <OurCommunitySection
                    key="community"
                    campsCount={camps.length}
                    postsCount={posts.length}
                    verifiedDonationsCount={statsSummary?.totalVerifiedDonations ?? 0}
                    homepageContent={siteContent.homepage}
                    onNavigate={(tab) => navigateTab(tab)}
                  />
                );
              case 'leadership':
                return (
                  <LeadershipSections
                    key="leadership"
                    executiveMembers={siteContent.executiveCommittee}
                    advisoryMembers={siteContent.advisoryCommittee}
                    homepageContent={siteContent.homepage}
                    onSeeAllCommittee={(committee) => {
                      setSelectedCommittee(committee);
                      navigateTab('leadership');
                      if (typeof window !== 'undefined') {
                        const url = new URL(window.location.href);
                        url.searchParams.set('tab', 'leadership');
                        url.searchParams.set('committee', committee);
                        window.history.replaceState({}, '', `${url.pathname}${url.search}`);
                      }
                    }}
                    onOpenPastLeadership={() => navigateTab('past_leadership')}
                    onOpenFounders={() => navigateTab('founders')}
                  />
                );
              case 'events_news':
                return (
                  <div key="events_news" className="relative">
                    {canToggleImpactHub && (
                      <div
                        role="group"
                        aria-label="Switch impact sections layout"
                        className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 inline-flex items-center gap-1 p-1 rounded-full border border-[#E7CFD3] bg-white/95 dark:bg-[#1E1218]/95 backdrop-blur-md shadow-[0_6px_18px_-6px_rgba(11,21,38,0.18)]"
                      >
                        <button
                          type="button"
                          disabled={isSwitchingImpactHubView}
                          onClick={() => void handleSwitchImpactHubView('compact_hub')}
                          aria-pressed={false}
                          className="px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold text-[#4B5563] dark:text-rose-100/80 hover:bg-[#FFF1F2] dark:hover:bg-white/10 cursor-pointer whitespace-nowrap disabled:opacity-60"
                        >
                          Compact Hub
                        </button>
                        <button
                          type="button"
                          disabled={isSwitchingImpactHubView}
                          onClick={() => void handleSwitchImpactHubView('classic')}
                          aria-pressed={true}
                          className="px-2.5 py-1 rounded-full font-inter text-[11px] font-semibold bg-[#BE123C] text-white shadow-sm cursor-pointer whitespace-nowrap disabled:opacity-60"
                        >
                          Classic 4
                        </button>
                      </div>
                    )}
                    <EventsNewsSection
                      events={siteContent.eventsAndNews}
                      homepageContent={siteContent.homepage}
                      onSeeAllEvents={() => navigateTab('events_news')}
                    />
                  </div>
                );
              case 'notice_board':
                return (
                  <NoticeBoardSection
                    key="notice_board"
                    notices={notices}
                    siteSettings={siteSettings}
                    homepageContent={siteContent.homepage}
                    onNotify={showToast}
                  />
                );
              case 'donation_campaigns':
                return (
                  <DonationCampaignsSection
                    key="donation_campaigns"
                    campaigns={siteContent.donationCampaigns}
                    homepageContent={siteContent.homepage}
                    siteSettings={siteSettings}
                    onNavigateContact={() => navigateTab('contact')}
                    onNotify={showToast}
                  />
                );
              default:
                return null;
            }
          };

          return (
            <div className="overflow-x-clip">
              {orderedHomeSections.map((key) => renderHomeSection(key))}
            </div>
          );
        })()}

        {!isBlockedByFeatureFlag && (activeTab === 'find-blood' || activeTab === 'find_blood') && (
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

        {!isBlockedByFeatureFlag && (activeTab === 'blood_requests' || activeTab === 'emergency_requests') && (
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
              accessToken={accessToken}
              onOpenRecordDonation={() => setIsRecordModalOpen(true)}
              onRequestBlood={() => setIsRequestModalOpen(true)}
              onViewCertificates={() => navigateTab('profile')}
              onViewProfile={() => navigateTab('profile')}
              onStatusChange={handleStatusChange}
              onUpdateProfile={handleUpdateProfile}
              onCreatePost={handleCreatePost}
              onNotify={showToast}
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
              posts={posts.filter((p) => p.authorId === targetProfileDonor.id)}
              featuredVideos={posts.filter(
                (p) =>
                  p.postType === 'video_story' &&
                  p.isPublished !== false &&
                  (p.featuredDonorId === targetProfileDonor.id ||
                    p.authorId === targetProfileDonor.id)
              )}
              followerCount={communitySocial.followerCounts[targetProfileDonor.id] ?? 0}
              isFollowing={communitySocial.followingIds.includes(targetProfileDonor.id)}
              onToggleFollow={() => {
                void handleFollowToggle(targetProfileDonor.id);
              }}
              onContactDonor={() => setSelectedDonorForContact(targetProfileDonor)}
              onOpenPost={(postId) => {
                setFocusedCommunityPostId(postId);
                navigateTab('community');
              }}
              onPlayVideoStory={(story) => {
                setTransientWatchStory(null);
                setActiveStoryModalId(story.id);
              }}
              onNavigateTab={(tab) => navigateTab(tab)}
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

        {!isBlockedByFeatureFlag && activeTab === 'donor_stories' && (
          <DonorStoriesPage
            posts={posts}
            donors={donors}
            currentDonor={currentDonor}
            isExecutive={isExecutiveRole(authUser?.role)}
            darkMode={siteSettings.themeMode === 'dark'}
            onToggleDarkMode={handleToggleTheme}
            onNavigateTab={(tab) => {
              navigateTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenRequestModal={() => setIsRequestModalOpen(true)}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onPlayStory={(story) => {
              setTransientWatchStory(null);
              setActiveStoryModalId(story.id);
            }}
            onToggleLike={(storyId) => handleReactPost(storyId, 'like')}
            onOpenAdminStories={openAdminDonorStories}
            onPreviewCustomVideo={(videoId, title) => {
              setActiveStoryModalId(null);
              setTransientWatchStory(createTransientWatchStory(videoId, title));
            }}
            onNotify={showToast}
            backLabel={pageBackLabel}
            onBack={handleGoBack}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'community' && (
          <CommunityView
            posts={posts}
            donors={donors}
            certificates={certificates}
            currentDonor={currentDonor}
            social={communitySocial}
            focusedPostId={focusedCommunityPostId}
            onClearFocusedPost={() => setFocusedCommunityPostId(null)}
            authToken={accessToken}
            onSelectDonor={(donor) => navigateTab('profile', { donor })}
            onGoToBloodRequests={() => {
              navigateTab('blood_requests');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onReactPost={handleReactPost}
            onBookmarkPost={handleBookmarkPost}
            onPinPost={handlePinPost}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
            onCreatePost={handleCreatePost}
            onDeletePost={handleDeletePost}
            onFollowToggle={handleFollowToggle}
            onBlockToggle={handleBlockToggle}
            onReportPost={handleReportPost}
            onResolveReport={handleResolveReport}
            onSharePost={handleSharePost}
            onOpenAdminStories={openAdminDonorStories}
            onOpenFullGallery={() => {
              navigateTab('donor_stories');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRecordVideoView={handleRecordVideoView}
            onShareVideoStory={handleShareVideoStory}
            onRequireAuth={() => {
              setIsAuthModalOpen(true);
              showToast('Please sign in to connect, react, or share in Sondhani Community.');
            }}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'leaderboard' && (
          <LeaderboardView
            donors={donors}
            statsSummary={statsSummary}
            accessToken={accessToken}
            onSelectDonor={(donor) => navigateTab('profile', { donor })}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'camps' && (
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
            initialTab={adminInitialTab}
            initialTabNonce={adminInitialTabNonce}
            pendingDonations={donationRecords.filter((d) => d.status === 'pending')}
            allDonations={donationRecords}
            requests={requests}
            donors={donors}
            certificates={certificates}
            posts={posts}
            communityReports={communitySocial.reports || []}
            camps={camps}
            notices={notices}
            notifications={allNotifications.length > 0 ? allNotifications : notifications}
            siteSettings={siteSettings}
            siteContent={siteContent}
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
            onIssueCertificate={handleIssueCertificate}
            onSaveCertificateTemplate={handleSaveCertificateTemplate}
            onResetCertificateTemplate={handleResetCertificateTemplate}
            onDeletePost={handleDeletePost}
            onPinPost={handlePinPost}
            onCreateVideoStory={handleCreateVideoStory}
            onUpdateVideoStory={handleUpdateVideoStory}
            onDeleteVideoStory={handleDeleteVideoStory}
            onResolveReport={handleResolveReport}
            onManageNormalAdminRole={handleManageNormalAdminRole}
            onPreviewSettings={setSiteSettings}
            onSaveSiteSettings={handleSaveSiteSettings}
            onResetSiteSettings={handleResetSiteSettings}
            onPreviewSiteContent={setSiteContent}
            onSaveSiteContent={handleSaveSiteContent}
            onResetSiteContent={handleResetSiteContent}
            onSwitchHeroView={handleSwitchHeroView}
            isSwitchingHeroView={isSwitchingHeroView}
            onUpdateUnitName={handleUpdateUnitName}
            isUpdatingUnitName={isUpdatingUnitName}
            onChangeUserRole={handleChangeUserRole}
            onChangeUserStatus={handleChangeUserStatus}
            onBroadcastNotification={handleBroadcastNotification}
            onEditRecord={handleEditRecord}
            onDeleteRecord={handleDeleteRecord}
            onCreateRecord={handleCreateRecord}
            studioState={studioState}
            myStudioPermissions={myStudioPermissions}
            onUpdateStudioDraft={handleUpdateStudioDraft}
            onSaveStudioDraft={handleSaveStudioDraft}
            onPublishStudio={handlePublishStudio}
            onOpenInlineEditor={(slug) => {
              setInlineEditorSlug(slug);
              setInlineEditorOpen(true);
            }}
            onStudioReplaced={(next) => {
              setStudioState(next);
              void refreshStudioPublic();
            }}
            onNotify={showToast}
          />
        )}

        {inlineEditorOpen && studioState && (
          <InlineLiveEditor
            draft={studioState.draft}
            collectionItems={studioState.collectionItems}
            initialPageSlug={inlineEditorSlug}
            hasUnsavedChanges={studioState.hasUnpublishedChanges}
            publishedVersionNumber={studioState.publishedVersionNumber}
            canUndo={studioUndoStack.length > 0}
            canRedo={studioRedoStack.length > 0}
            onUndo={handleStudioUndo}
            onRedo={handleStudioRedo}
            onUpdateDraft={handleUpdateStudioDraft}
            onSaveDraft={handleSaveStudioDraft}
            onPublish={handlePublishStudio}
            onExit={() => setInlineEditorOpen(false)}
            accessToken={accessToken}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'our_works' && (
          <OurWorksView
            initialPillar={selectedWorkPillar}
            focusedWorkId={focusedWorkId}
            statsSummary={statsSummary}
            onClearFocus={() => setFocusedWorkId(null)}
            onNavigate={(tab) => navigateTab(tab)}
            onOpenEmergencyModal={() => setIsRequestModalOpen(true)}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'leadership' && (
          <CommitteeDirectoryView
            initialCommittee={selectedCommittee}
            executiveMembers={siteContent.executiveCommittee}
            advisoryMembers={siteContent.advisoryCommittee}
            pastPresidents={siteContent.pastPresidents}
            onCommitteeChange={(committee) => {
              setSelectedCommittee(committee);
              if (typeof window !== 'undefined') {
                const url = new URL(window.location.href);
                url.searchParams.set('tab', 'leadership');
                url.searchParams.set('committee', committee);
                window.history.replaceState({}, '', `${url.pathname}${url.search}`);
              }
            }}
            onNavigate={(tab) => navigateTab(tab)}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'past_leadership' && (
          <PastLeadershipView
            statsSummary={statsSummary}
            pastPresidents={siteContent.pastPresidents}
            isSuperAdmin={authUser?.role === 'super_admin'}
            accessToken={accessToken}
            onSavePastPresidents={(nextList) =>
              handleSaveSiteContent({ ...siteContent, pastPresidents: nextList })
            }
            onNavigate={(tab) => navigateTab(tab)}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'founders' && (
          <OurFoundersView onNavigate={(tab) => navigateTab(tab)} />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'events_news' && (
          <EventsNewsArchiveView
            events={siteContent.eventsAndNews}
            onNavigate={(tab) => navigateTab(tab)}
          />
        )}

        {!isBlockedByFeatureFlag && activeTab === 'about' && (
          <AboutView
            siteSettings={siteSettings}
            siteContent={siteContent}
            statsSummary={statsSummary}
            focusSection={focusedAboutSection}
            onClearFocusSection={() => setFocusedAboutSection(null)}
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

        {!isBlockedByFeatureFlag && activeTab === 'contact' && (
          <ContactHelpView
            siteSettings={siteSettings}
            siteContent={siteContent}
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
          unitName={getActiveUnitName(siteContent.homepage)}
          customFooterColumns={effectiveStudioPublished?.navigation.footerColumns}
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

      <MobileBackChip
        visible={showMobileBack}
        label={mobileBackLabel}
        isOverlayAction={Boolean(activeOverlay)}
        onBack={handleGoBack}
      />

      {/* Shared Donor Video Story Modal (handles Donor Stories page + ?story=<id> / ?watch=<id> deep links) */}
      <VideoStoryModal
        story={activeModalStory}
        onClose={() => {
          setActiveStoryModalId(null);
          setTransientWatchStory(null);
        }}
        currentDonor={currentDonor}
        onRequireAuth={() => {
          setIsAuthModalOpen(true);
          showToast('Please sign in to like Sondhani donor stories.');
        }}
        onRecordView={handleRecordVideoView}
        onToggleLike={(storyId) => handleReactPost(storyId, 'like')}
        onShareStory={handleShareVideoStory}
        onJumpToFeedPost={
          activeModalStory &&
          !activeModalStory.id.startsWith('shared-watch-') &&
          activeModalStory.showInFeed !== false
            ? (postId) => {
                setActiveStoryModalId(null);
                setTransientWatchStory(null);
                setFocusedCommunityPostId(postId);
                navigateTab('community');
              }
            : undefined
        }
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
          } else if (notif.type === 'community') {
            if (notif.entityId && donors.some((d) => d.id === notif.entityId)) {
              const target = donors.find((d) => d.id === notif.entityId);
              if (target) navigateTab('profile', { donor: target });
              else navigateTab('community');
            } else {
              if (notif.entityId) setFocusedCommunityPostId(notif.entityId);
              navigateTab('community');
            }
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
            (isStaffRole(authUser.role) ||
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
        template={siteContent.certificateTemplate}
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
        isStaff={isStaffRole(authUser?.role)}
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
