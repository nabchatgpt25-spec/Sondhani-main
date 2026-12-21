import React, { useEffect, useRef, useState } from 'react';
import {
  Droplet,
  Bell,
  Search,
  ShieldAlert,
  Users,
  Trophy,
  Tent,
  ShieldCheck,
  LogIn,
  LogOut,
  Crown,
  Menu,
  X,
  Home,
  LayoutDashboard,
  User,
  BadgeCheck,
  ListChecks,
  Command,
  ChevronDown,
  Info,
  HelpCircle,
  LayoutGrid,
  Moon,
  Sun,
  ArrowRight,
  Stethoscope,
  HeartHandshake,
  BookOpen,
  FileText,
  Mail,
  Target,
  History,
  Newspaper,
} from 'lucide-react';
import { AuthUser, Donor, InternalNotification, Notice, SiteSettings } from '../../types';
import { getRoleDeskTitle, getRoleShortBadge, isStaffRole } from '../../utils/rolePermissions';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import {
  WORK_PILLARS,
  getWorksByPillar,
  type WorkPillarId,
} from '../../data/sondhaniWorks';
import { DonorAvatar } from './DonorAvatar';
import { SondhaniLogo } from './SondhaniLogo';
import { Button } from '../ui';

interface NavbarProps {
  currentTab?: string;
  setCurrentTab: (tab: string) => void;
  onSelectWork?: (workId?: string, pillarId?: WorkPillarId | 'all') => void;
  onSelectAboutSection?: (section: 'background' | 'mission' | 'committee') => void;
  currentDonor?: Donor | null;
  authUser: AuthUser | null;
  notifications?: InternalNotification[];
  notices?: Notice[];
  siteSettings?: SiteSettings;
  variant?: 'default' | 'atmospheric' | 'requests';
  themeMode?: 'light' | 'dark';
  onToggleTheme?: () => void;
  donorSearchQuery?: string;
  onDonorSearchChange?: (query: string) => void;
  donorSearchInputRef?: React.RefObject<HTMLInputElement | null>;
  onOpenNotifications: () => void;
  onOpenNoticeBoard?: () => void;
  onOpenEmergencyModal: () => void;
  onOpenVerifyCert?: () => void;
  onOpenQuickJump?: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

type DesktopMenuKey = 'blood' | 'works' | 'about' | 'explore' | null;

const PILLAR_ICONS: Record<WorkPillarId, React.ComponentType<{ className?: string }>> = {
  blood_emergency: Droplet,
  health_screening: Stethoscope,
  humanitarian_relief: HeartHandshake,
  campus_awareness: Users,
};

export const Navbar: React.FC<NavbarProps> = ({
  currentTab = 'home',
  setCurrentTab,
  onSelectWork,
  onSelectAboutSection,
  currentDonor,
  authUser,
  notifications = [],
  notices = [],
  siteSettings = DEFAULT_SITE_SETTINGS,
  variant = 'default',
  themeMode = 'light',
  onToggleTheme,
  donorSearchQuery = '',
  onDonorSearchChange,
  donorSearchInputRef,
  onOpenNotifications,
  onOpenNoticeBoard,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onOpenQuickJump,
  onOpenAuth,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedSection, setMobileExpandedSection] = useState<'blood' | 'works' | 'about' | null>(null);
  const [openMenu, setOpenMenu] = useState<DesktopMenuKey>(null);

  const headerRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const unreadCount = (notifications || []).filter((n) => !n?.isRead).length;
  const isStaff = isStaffRole(authUser?.role);
  const roleShortBadge = getRoleShortBadge(authUser?.role);
  const roleDeskTitle = getRoleDeskTitle(authUser?.role);
  const isAtmospheric = variant === 'atmospheric';
  const isRequestsVariant = variant === 'requests';
  const isCrystalDefault = !isAtmospheric && !isRequestsVariant;

  const isBloodServicesActive = [
    'find_blood',
    'find-blood',
    'blood_requests',
    'emergency_requests',
    'camps',
    'leaderboard',
  ].includes(currentTab);

  const isWhoWeAreActive = ['about', 'leadership', 'events_news', 'contact', 'privacy', 'terms'].includes(currentTab);
  const isOurWorksActive = currentTab === 'our_works';

  const nowTs = Date.now();
  const activeNotices = (notices || []).filter((n) => {
    if (!n || !n.isActive) return false;
    if (n.expiresAt) {
      const exp = new Date(n.expiresAt).getTime();
      if (!Number.isNaN(exp) && exp < nowTs) return false;
    }
    return true;
  });
  const handleNoticeBoardClick = () => {
    setMobileMenuOpen(false);
    setOpenMenu(null);
    if (onOpenNoticeBoard) {
      onOpenNoticeBoard();
    } else {
      onOpenNotifications();
    }
  };
  const tickerText =
    activeNotices.length > 0
      ? activeNotices
          .map((n) => (n.message ? `${n.title} — ${n.message}` : n.title))
          .join('   •   ')
      : `${siteSettings.brandName} — ${siteSettings.heroHeadline} ${siteSettings.heroHighlight} • 24/7 Voluntary Blood & Humanitarian Support at SZMC Bogura`;

  // Outside click and Escape key handling for dropdowns & mobile drawer
  useEffect(() => {
    if (!openMenu && !mobileMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu, mobileMenuOpen]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const cancelPendingClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleMenuClose = () => {
    cancelPendingClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
      closeTimerRef.current = null;
    }, 170);
  };

  const openMenuImmediate = (key: DesktopMenuKey) => {
    cancelPendingClose();
    setOpenMenu(key);
  };

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
    setOpenMenu(null);
  };

  const handleWorkNavigate = (workId?: string, pillarId: WorkPillarId | 'all' = 'all') => {
    setMobileMenuOpen(false);
    setOpenMenu(null);
    if (onSelectWork) {
      onSelectWork(workId, pillarId);
    } else {
      setCurrentTab('our_works');
    }
  };

  const crystalNavLinkClass = (active: boolean) =>
    `group relative min-h-[40px] px-2 py-1.5 text-[13.5px] whitespace-nowrap shrink-0 transition-colors duration-150 inline-flex items-center gap-1 ${
      active
        ? 'text-[#DC2323] dark:text-[#FF6B81] font-bold'
        : 'font-semibold text-[#1D2524] dark:text-[#E5E7EB] hover:text-[#DC2323] dark:hover:text-[#FF6B81]'
    }`;

  const renderActiveUnderline = (active: boolean) => (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-2 right-2 bottom-1 h-[2px] rounded-full bg-gradient-to-r from-[#DC2323] via-[#B92F45] to-[#DC2323] dark:from-[#FF6B81] dark:via-[#F4A5B5] dark:to-[#FF6B81] transition-all duration-200 origin-center ${
        active ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0 group-hover:opacity-60 group-hover:scale-x-75'
      }`}
    />
  );

  const liquidPanelClass =
    'bg-[linear-gradient(155deg,#FFFFFF_0%,#FFF8FA_60%,#FFFFFF_100%)] dark:bg-[linear-gradient(155deg,#131A26_0%,#0E131D_100%)] border border-white/95 dark:border-white/12 shadow-[0_24px_60px_-14px_rgba(15,23,42,0.28),0_8px_24px_-8px_rgba(118,29,50,0.16)] dark:shadow-[0_28px_64px_-12px_rgba(0,0,0,0.78)]';

  const proPopoverInnerClass =
    'relative z-10 w-full rounded-[20px] bg-[linear-gradient(155deg,#FFFFFF_0%,#FFF8FA_65%,#FFFFFF_100%)] dark:bg-[linear-gradient(155deg,#131A26_0%,#0D121B_100%)] text-[#171E26] dark:text-[#F4F2ED] shadow-[0_24px_56px_-12px_rgba(15,23,42,0.28),0_10px_28px_-8px_rgba(118,29,50,0.18)] dark:shadow-[0_28px_64px_-12px_rgba(0,0,0,0.82)]';

  return (
    <header
      ref={headerRef}
      className={`z-40 w-full transition-[background-color,box-shadow,border-color] duration-300 ${
        isAtmospheric
          ? 'relative bg-transparent border-b border-transparent'
          : isRequestsVariant
          ? 'sticky top-0 rounded-b-[20px] border-b border-white/85 dark:border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.88)_0%,rgba(255,247,249,0.72)_100%)] dark:bg-[#12171E]/88 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_10px_28px_-12px_rgba(128,20,44,0.14),inset_0_-1px_0_rgba(255,255,255,0.8)]'
          : 'relative bg-transparent'
      }`}
    >
      {/* Top Crimson Notice Marquee & Hotline Strip (Non-Sticky, scrolls above navbar) */}
      {isCrystalDefault && (
        <div className="w-full bg-[linear-gradient(90deg,#B91C2E_0%,#DC2323_50%,#C41B2D_100%)] dark:bg-[linear-gradient(90deg,#7F1422_0%,#9E1B2B_50%,#761D32_100%)] text-white border-b border-white/15">
          <div className="max-w-[1360px] mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3 sm:gap-5">
            {/* Left: Notice || Scrolling Yellow Marquee */}
            <button
              type="button"
              onClick={handleNoticeBoardClick}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left group"
              title="Jump to Official Notice Board"
            >
              <span className="text-[12px] sm:text-[13.5px] font-bold tracking-tight text-white whitespace-nowrap shrink-0">
                Notice <span className="opacity-80 font-normal">||</span>
              </span>
              <div className="sondhani-marquee-wrap relative flex-1 min-w-0 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
                <div className="sondhani-marquee-track text-[12.5px] sm:text-[14px] font-semibold text-[#FFE200] group-hover:text-white transition-colors">
                  <span className="pr-14">{tickerText}</span>
                  <span className="pr-14" aria-hidden="true">
                    {tickerText}
                  </span>
                </div>
              </div>
            </button>

            {/* Right: Contact Pill & Hotline Number */}
            <div className="hidden md:flex items-center gap-3.5 shrink-0">
              <button
                type="button"
                onClick={() => handleNavigate('contact')}
                className="min-h-[32px] px-3.5 py-1 rounded-full bg-white/16 hover:bg-white/26 border border-white/25 backdrop-blur-md text-[12.5px] font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>Contact</span>
              </button>
              <a
                href={`tel:${siteSettings.helplinePhone.replace(/[^+\d]/g, '')}`}
                className="text-[12.5px] lg:text-[13px] font-bold text-white hover:text-[#FFE200] transition-colors whitespace-nowrap shrink-0 tabular-nums"
              >
                Hotline : {siteSettings.helplinePhone}
              </a>
            </div>
          </div>
        </div>
      )}

      <div
        className={`relative mx-auto ${
          isAtmospheric
            ? 'max-w-[1240px] px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[82px] flex items-center justify-between gap-3 sm:gap-4 lg:gap-6'
            : isRequestsVariant
            ? 'max-w-[1320px] px-3.5 sm:px-6 lg:px-10 h-[62px] lg:h-[60px] flex items-center justify-between gap-3 sm:gap-4 lg:gap-6'
            : 'max-w-[1340px] px-2.5 sm:px-5 lg:px-6 pt-2 pb-1'
        }`}
      >
        <div
          className={
            isCrystalDefault
              ? 'relative w-full h-[60px] lg:h-[66px] px-3.5 sm:px-5 lg:px-6 rounded-[18px] flex items-center justify-between gap-3 sm:gap-4 lg:gap-5 bg-[linear-gradient(180deg,rgba(255,255,255,0.88)_0%,rgba(255,250,251,0.74)_100%)] dark:bg-[linear-gradient(180deg,rgba(20,26,35,0.86)_0%,rgba(14,19,26,0.78)_100%)] backdrop-blur-2xl backdrop-saturate-[200%] border border-white/90 dark:border-white/14 shadow-[0_12px_32px_-12px_rgba(118,29,50,0.16),0_4px_12px_-4px_rgba(15,23,42,0.06),inset_0_1.5px_1px_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(220,35,35,0.10)] dark:shadow-[0_14px_34px_-12px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,255,255,0.14)]'
              : 'contents'
          }
        >
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavigate('home')}
          className="flex items-center gap-2.5 sm:gap-3 text-left select-none shrink-0 min-h-[40px]"
          aria-label="Go to Sondhani SZMC Home"
        >
          {isAtmospheric || isRequestsVariant ? (
            <>
              <SondhaniLogo
                rounded="rounded-full"
                className={
                  isRequestsVariant
                    ? 'w-9 h-9 sm:w-10 sm:h-10 shadow-[0_6px_14px_rgba(165,16,36,0.25)]'
                    : 'w-10 h-10 sm:w-11 sm:h-11 shadow-[0_8px_16px_rgba(165,16,36,0.28)]'
                }
              />
              <div className="leading-none">
                <span className="block font-jakarta font-extrabold text-[15.5px] sm:text-[18px] lg:text-[19px] tracking-[-0.02em] text-[#2B141B] dark:text-white whitespace-nowrap uppercase">
                  {siteSettings.brandName === 'Sondhani SZMC' && isRequestsVariant
                    ? 'SONDHANI'
                    : siteSettings.brandName}
                </span>
                {isRequestsVariant ? (
                  <span className="mt-1 block text-[10px] sm:text-[11px] font-medium text-[#5B454D] dark:text-[#D4D8D5] whitespace-nowrap">
                    Donate • Save Lives
                  </span>
                ) : (
                  <span className="mt-0.5 flex items-center gap-1 text-[10.5px] sm:text-[11.5px] whitespace-nowrap">
                    <span className="italic font-medium text-[#4B5563] dark:text-[#D4D8D5]">
                      Give Blood .
                    </span>
                    <span className="relative font-editorial italic font-semibold text-[#C81E37] dark:text-[#FF5A72]">
                      Share Life
                      <svg
                        viewBox="0 0 64 8"
                        aria-hidden="true"
                        className="absolute -bottom-1 left-0 w-full h-1.5"
                      >
                        <path
                          d="M2 5 Q 32 1 62 4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </span>
                )}
              </div>
            </>
          ) : (
            <>
              <SondhaniLogo
                className="w-9 h-9 sm:w-10 sm:h-10 shadow-[0_6px_16px_-4px_rgba(220,35,35,0.32)]"
                rounded="rounded-full"
              />
              <span className="font-jakarta font-black text-[11px] sm:text-[12px] lg:text-[11.5px] xl:text-[13px] leading-[1.15] tracking-[-0.01em] text-[#C41224] dark:text-[#FF6B81] max-w-[180px] sm:max-w-[240px] lg:max-w-[215px] xl:max-w-[260px] whitespace-normal">
                Sandhani,Shaheed Ziaur Rahman Medical College, Unit
              </span>
            </>
          )}
        </button>

        {/* Zone 2: Atmospheric Search OR Requests Nav OR Liquid-Crystal 5-Link Nav */}
        {isAtmospheric ? (
          <div className="search-container group/search hidden md:flex md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 justify-center z-10 rounded-full p-[1.5px] shadow-[0_14px_34px_-10px_rgba(121,26,53,0.18),0_4px_14px_-2px_rgba(23,42,44,0.05)] transition-shadow duration-300 focus-within:shadow-[0_16px_40px_-8px_rgba(184,33,67,0.28),0_6px_18px_-2px_rgba(255,255,255,0.45)]">
            <span
              aria-hidden="true"
              className="search-ambient-aura pointer-events-none -inset-1.5 absolute rounded-full blur-md bg-gradient-to-r from-white/55 via-[#FDA4AF]/45 to-white/55 dark:from-[#B82143]/25 dark:via-white/15 dark:to-[#B82143]/25 -z-10"
            />
            <span aria-hidden="true" className="search-glass-ring">
              <span className="search-glass-ring-spinner" />
            </span>
            <div className="relative z-10 w-[225px] lg:w-[340px] xl:w-[415px] h-[42px] rounded-full bg-white/22 hover:bg-white/32 focus-within:bg-white/44 dark:bg-white/[0.06] dark:hover:bg-white/[0.10] dark:focus-within:bg-white/[0.14] backdrop-blur-xl backdrop-saturate-[165%] shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.72),inset_0_-1px_1px_rgba(255,255,255,0.25)] px-4 flex items-center gap-2.5 transition-colors duration-200">
              <Search className="w-4 h-4 text-[#374151] dark:text-[#D4D8D5] shrink-0" />
              <input
                ref={donorSearchInputRef}
                type="text"
                value={donorSearchQuery}
                onChange={(e) => onDonorSearchChange?.(e.target.value)}
                placeholder="Search for donors..."
                aria-label="Search for donors"
                className="w-full bg-transparent text-[13.5px] font-medium text-[#111827] dark:text-white placeholder-[#374151]/80 dark:placeholder-[#D4D8D5]/75 border-0 outline-none focus:outline-none focus-visible:outline-none focus:ring-0 focus-visible:ring-0"
              />
              {donorSearchQuery ? (
                <button
                  type="button"
                  onClick={() => onDonorSearchChange?.('')}
                  aria-label="Clear search"
                  className="p-0.5 rounded-full text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden lg:inline-flex items-center px-2.5 py-0.5 rounded-[7px] bg-white/40 dark:bg-white/10 backdrop-blur-md border border-white/60 dark:border-white/15 shadow-[0_1px_2px_rgba(0,0,0,0.05)] text-[11px] font-medium text-[#374151] dark:text-[#D4D8D5] whitespace-nowrap shrink-0">
                  Ctrl + K
                </kbd>
              )}
            </div>
          </div>
        ) : isRequestsVariant ? (
          <nav className="hidden lg:flex items-center gap-7 shrink-0" aria-label="Primary navigation">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => (prev === 'explore' ? null : 'explore'))}
                aria-expanded={openMenu === 'explore'}
                aria-haspopup="menu"
                className="min-h-[38px] px-4 py-1.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(253,234,239,0.92)_100%)] dark:bg-white/12 border border-[#F3C5D0] dark:border-white/20 shadow-[0_6px_18px_-6px_rgba(165,24,48,0.22),inset_0_1px_0_rgba(255,255,255,0.98)] text-[#9E162B] dark:text-[#FF758F] text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all hover:shadow-[0_8px_20px_-6px_rgba(165,24,48,0.3)]"
              >
                <LayoutGrid className="w-4 h-4 shrink-0" />
                <span>Explore</span>
              </button>

              {openMenu === 'explore' && (
                <div
                  role="menu"
                  className={`absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 rounded-2xl p-2 animate-scale-up z-50 ${liquidPanelClass}`}
                >
                  <div className="space-y-0.5">
                    {[
                      { id: 'find_blood', label: 'Find Blood Donors', desc: 'Search verified SZMC donor directory', icon: Search },
                      { id: 'blood_requests', label: 'Blood Requests', desc: 'Live emergency & scheduled calls', icon: ListChecks },
                      { id: 'our_works', label: 'Our Works (20)', desc: 'Sondhani SZMC activities & achievements', icon: BookOpen },
                      { id: 'camps', label: 'Donation Camps', desc: 'Campus drives & QR check-in passes', icon: Tent },
                      { id: 'leaderboard', label: 'Donor Leaderboard', desc: 'Top verified contributors at SZMC', icon: Trophy },
                      { id: 'contact', label: 'Contact & Help Desk', desc: '24/7 SZMC helpline & FAQ', icon: HelpCircle },
                    ].map((item) => {
                      const Icon = item.icon;
                      const active = currentTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => handleNavigate(item.id)}
                          className={`w-full px-3 py-2.5 rounded-xl text-left flex items-start gap-3 transition-colors ${
                            active
                              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5]'
                              : 'hover:bg-white/75 dark:hover:bg-white/[0.07] text-[var(--text-primary)]'
                          }`}
                        >
                          <Icon className="w-4 h-4 mt-0.5 shrink-0 opacity-85" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold leading-tight">{item.label}</p>
                            <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('community')}
              aria-current={currentTab === 'community' ? 'page' : undefined}
              className={`min-h-[38px] px-2 py-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors ${
                currentTab === 'community'
                  ? 'text-[#9E162B] dark:text-[#FF758F] font-semibold'
                  : 'text-[#2B1F25] dark:text-[#D4D8D5] hover:text-[#9E162B]'
              }`}
            >
              <Users className="w-4 h-4 opacity-75 shrink-0" />
              <span>Community</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('about')}
              aria-current={currentTab === 'about' ? 'page' : undefined}
              className={`min-h-[38px] px-2 py-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors ${
                currentTab === 'about'
                  ? 'text-[#9E162B] dark:text-[#FF758F] font-semibold'
                  : 'text-[#2B1F25] dark:text-[#D4D8D5] hover:text-[#9E162B]'
              }`}
            >
              <Info className="w-4 h-4 opacity-75 shrink-0" />
              <span>About</span>
            </button>

            {isStaff && (
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                aria-current={currentTab === 'admin' ? 'page' : undefined}
                className={crystalNavLinkClass(currentTab === 'admin')}
              >
                {authUser?.role === 'super_admin' ? (
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{roleShortBadge}</span>
              </button>
            )}
          </nav>
        ) : (
          /* Default Sticky Ultra-Translucent Liquid-Crystal 5-Link Navigation */
          <nav
            className="hidden lg:flex items-center gap-4 xl:gap-6 shrink-0"
            aria-label="Primary navigation"
          >
            {/* 1. Home */}
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              aria-current={currentTab === 'home' ? 'page' : undefined}
              className={crystalNavLinkClass(currentTab === 'home')}
            >
              <span>Home</span>
              {renderActiveUnderline(currentTab === 'home')}
            </button>

            {/* 2. Blood Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => openMenuImmediate('blood')}
              onMouseLeave={scheduleMenuClose}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => (prev === 'blood' ? null : 'blood'))}
                aria-expanded={openMenu === 'blood'}
                aria-haspopup="menu"
                className={crystalNavLinkClass(isBloodServicesActive || openMenu === 'blood')}
              >
                <span>Blood Services</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                    openMenu === 'blood' ? 'rotate-180' : ''
                  }`}
                />
                {renderActiveUnderline(isBloodServicesActive)}
              </button>

              {openMenu === 'blood' && (
                <div
                  role="menu"
                  onMouseEnter={cancelPendingClose}
                  onMouseLeave={scheduleMenuClose}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[312px] rounded-[22px] p-[2px] animate-scale-up z-50"
                >
                  <span aria-hidden="true" className="pro-modal-aura">
                    <span className="pro-modal-spinner" />
                  </span>
                  <span aria-hidden="true" className="pro-modal-ring">
                    <span className="pro-modal-spinner" />
                  </span>
                  <div className={`${proPopoverInnerClass} p-2.5`}>
                    <div className="space-y-0.5">
                      {[
                        {
                          id: 'find_blood',
                          label: 'Find Blood Donors',
                          desc: 'Search verified SZMC student & alumni directory',
                          icon: Search,
                        },
                        {
                          id: 'blood_requests',
                          label: 'Live Blood Requests',
                          desc: 'Active SZMC Hospital ward alerts & pledges',
                          icon: ListChecks,
                        },
                        {
                          id: 'camps',
                          label: 'Donation Camps',
                          desc: 'Campus blood & health drives with QR check-in',
                          icon: Tent,
                        },
                        {
                          id: 'leaderboard',
                          label: 'Donor Leaderboard',
                          desc: 'Top verified voluntary contributors at SZMC',
                          icon: Trophy,
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = currentTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleNavigate(item.id)}
                            className={`w-full px-3 py-2.5 rounded-xl text-left flex items-start gap-3 transition-colors ${
                              active
                                ? 'bg-[#FDF2F4] dark:bg-[#F4A5B5]/15 text-[#9E162B] dark:text-[#FF8DA3]'
                                : 'hover:bg-[#FDF2F4]/80 dark:hover:bg-white/[0.07] text-[#171E26] dark:text-[#F4F2ED]'
                            }`}
                          >
                            <span className="p-1.5 rounded-lg bg-[#F7F5F1] dark:bg-white/[0.07] text-[#B92F45] dark:text-[#FF8DA3] shrink-0 mt-0.5">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold leading-tight">{item.label}</p>
                              <p className="text-[11px] text-[#4B5563] dark:text-[#A3B0AC] leading-snug mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2 pt-2 border-t border-[#E5E7EB] dark:border-white/10 space-y-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenMenu(null);
                          onOpenEmergencyModal();
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs font-bold text-[#DC2323] dark:text-[#FF758F] hover:bg-[#FDF2F4] dark:hover:bg-[#B92F45]/15 transition-colors"
                      >
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                        <span>Post Emergency Blood Request</span>
                      </button>

                      {onOpenVerifyCert && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenu(null);
                            onOpenVerifyCert();
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs font-semibold text-[#1F2937] dark:text-[#E5E7EB] hover:bg-[#F7F5F1] dark:hover:bg-white/[0.07] transition-colors"
                        >
                          <BadgeCheck className="w-4 h-4 text-[#234036] dark:text-[#A3D1BD] shrink-0" />
                          <span>Verify Certificate Authenticity</span>
                        </button>
                      )}

                      {onOpenQuickJump && (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenu(null);
                            onOpenQuickJump();
                          }}
                          className="w-full px-3 py-2 rounded-xl text-left flex items-center justify-between text-xs font-medium text-[#4B5563] dark:text-[#A3B0AC] hover:text-[#171E26] dark:hover:text-white hover:bg-[#F7F5F1] dark:hover:bg-white/[0.07] transition-colors"
                        >
                          <span className="inline-flex items-center gap-2.5">
                            <Command className="w-4 h-4 shrink-0" />
                            <span>Quick Jump</span>
                          </span>
                          <span className="font-mono text-[10px] opacity-80">⌘K</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Our Works — 4-Pillar Frosted-Glass Mega-Menu */}
            <div
              className="static"
              onMouseEnter={() => openMenuImmediate('works')}
              onMouseLeave={scheduleMenuClose}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => (prev === 'works' ? null : 'works'))}
                aria-expanded={openMenu === 'works'}
                aria-haspopup="menu"
                className={crystalNavLinkClass(isOurWorksActive || openMenu === 'works')}
              >
                <span>Our Works</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                    openMenu === 'works' ? 'rotate-180' : ''
                  }`}
                />
                {renderActiveUnderline(isOurWorksActive)}
              </button>

              {openMenu === 'works' && (
                <div
                  role="menu"
                  aria-label="Sondhani SZMC Unit 20 Activities and Achievements"
                  onMouseEnter={cancelPendingClose}
                  onMouseLeave={scheduleMenuClose}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-2.5 w-[min(1140px,calc(100vw-2rem))] rounded-[26px] p-[2px] animate-scale-up z-50"
                >
                  <span aria-hidden="true" className="pro-modal-aura">
                    <span className="pro-modal-spinner" />
                  </span>
                  <span aria-hidden="true" className="pro-modal-ring">
                    <span className="pro-modal-spinner" />
                  </span>
                  <div className="relative z-10 w-full rounded-[24px] p-5 xl:p-6 bg-[linear-gradient(155deg,#FFFFFF_0%,#FFF8FA_60%,#FFFFFF_100%)] dark:bg-[linear-gradient(155deg,#131A26_0%,#0D121B_100%)] text-[#171E26] dark:text-[#F4F2ED] shadow-[0_24px_56px_-12px_rgba(15,23,42,0.28)] dark:shadow-[0_28px_64px_-12px_rgba(0,0,0,0.82)]">
                    {/* Mega-Menu Top Bar */}
                    <div className="flex items-center justify-between gap-4 pb-3.5 mb-4 border-b border-[#E5E7EB] dark:border-white/10">
                      <div>
                        <p className="text-[13px] font-bold text-[#171E26] dark:text-white">
                          Sondhani SZMC Unit — Activities &amp; Achievements
                        </p>
                        <p className="text-[11.5px] text-[#4B5563] dark:text-[#A3B0AC] mt-0.5 tabular-nums">
                          20 Voluntary Blood, Preventive Health, Humanitarian Relief &amp; Campus Initiatives
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleWorkNavigate(undefined, 'all')}
                        className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#DC2323]/10 hover:bg-[#DC2323] text-[#B91C2E] hover:text-white dark:bg-[#FF6B81]/15 dark:text-[#FF8DA3] dark:hover:bg-[#FF6B81] dark:hover:text-[#111722] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Explore All 20 Works</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* 4 Balanced Pillar Columns covering all 20 works */}
                    <div className="grid grid-cols-4 gap-4 xl:gap-5">
                      {WORK_PILLARS.map((pillar) => {
                        const PillarIcon = PILLAR_ICONS[pillar.id];
                        const pillarWorks = getWorksByPillar(pillar.id);
                        return (
                          <div key={pillar.id} className="min-w-0 flex flex-col">
                            <button
                              type="button"
                              onClick={() => handleWorkNavigate(undefined, pillar.id)}
                              className="group/pillar pb-2 mb-2 border-b border-[#E5E7EB] dark:border-white/10 flex items-center justify-between gap-2 text-left"
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <PillarIcon className="w-3.5 h-3.5 text-[#DC2323] dark:text-[#FF8DA3] shrink-0" />
                                <span className="text-[12.5px] font-bold text-[#171E26] dark:text-white group-hover/pillar:text-[#DC2323] dark:group-hover/pillar:text-[#FF8DA3] transition-colors truncate">
                                  {pillar.label}
                                </span>
                              </span>
                              <span className="font-mono text-[10.5px] font-semibold tabular-nums text-[#6B7280] dark:text-[#9CA3AF] shrink-0">
                                {pillarWorks.length}
                              </span>
                            </button>

                            <div className="space-y-0.5">
                              {pillarWorks.map((work) => (
                                <button
                                  key={work.id}
                                  type="button"
                                  role="menuitem"
                                  onClick={() => handleWorkNavigate(work.id, pillar.id)}
                                  className="w-full px-2 py-1.5 rounded-lg text-left flex items-start gap-2 text-[12px] leading-snug text-[#1F2937] dark:text-[#E5E7EB] hover:bg-[#FDF2F4] dark:hover:bg-white/[0.08] hover:text-[#B91C2E] dark:hover:text-[#FF8DA3] transition-colors"
                                >
                                  <span className="font-mono text-[10.5px] font-bold tabular-nums text-[#B92F45] dark:text-[#FF8DA3] mt-0.5 shrink-0">
                                    {work.number}
                                  </span>
                                  <span className="font-medium">{work.title}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Community */}
            <button
              type="button"
              onClick={() => handleNavigate('community')}
              aria-current={currentTab === 'community' ? 'page' : undefined}
              className={crystalNavLinkClass(currentTab === 'community')}
            >
              <span>Community</span>
              {renderActiveUnderline(currentTab === 'community')}
            </button>

            {/* 5. Who We Are Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => openMenuImmediate('about')}
              onMouseLeave={scheduleMenuClose}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((prev) => (prev === 'about' ? null : 'about'))}
                aria-expanded={openMenu === 'about'}
                aria-haspopup="menu"
                className={crystalNavLinkClass(isWhoWeAreActive || openMenu === 'about')}
              >
                <span>Who We Are</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 opacity-70 transition-transform duration-150 ${
                    openMenu === 'about' ? 'rotate-180' : ''
                  }`}
                />
                {renderActiveUnderline(isWhoWeAreActive)}
              </button>

              {openMenu === 'about' && (
                <div
                  role="menu"
                  onMouseEnter={cancelPendingClose}
                  onMouseLeave={scheduleMenuClose}
                  className="absolute right-0 top-full mt-3 w-[315px] rounded-[22px] p-[2px] animate-scale-up z-50"
                >
                  <span aria-hidden="true" className="pro-modal-aura">
                    <span className="pro-modal-spinner" />
                  </span>
                  <span aria-hidden="true" className="pro-modal-ring">
                    <span className="pro-modal-spinner" />
                  </span>
                  <div className={`${proPopoverInnerClass} p-2.5`}>
                    <div className="px-2.5 pb-2 mb-1.5 border-b border-[#E5E7EB] dark:border-white/10">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#B92F45] dark:text-[#FF8DA3]">
                        Who We Are · Sondhani SZMC
                      </p>
                    </div>

                    {/* Institutional Identity Sections */}
                    <div className="space-y-0.5">
                      {[
                        {
                          section: 'background' as const,
                          label: 'Background',
                          desc: 'Origin & student-led heritage at SZMC Bogura',
                          icon: History,
                        },
                        {
                          section: 'mission' as const,
                          label: 'Mission, Vision & Objectives',
                          desc: 'Voluntary blood, health camps & relief goals',
                          icon: Target,
                        },
                        {
                          section: 'committee' as const,
                          label: 'Executive Committee',
                          desc: 'SZMC unit leadership & executive desks',
                          icon: Users,
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.section}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenMenu(null);
                              if (onSelectAboutSection) {
                                onSelectAboutSection(item.section);
                              } else {
                                handleNavigate('about');
                              }
                            }}
                            className="w-full px-3 py-2 rounded-xl text-left flex items-start gap-3 transition-colors hover:bg-[#FDF2F4]/90 dark:hover:bg-white/[0.08] text-[#171E26] dark:text-[#F4F2ED]"
                          >
                            <span className="p-1.5 rounded-lg bg-[#FDF2F4] dark:bg-white/[0.08] text-[#DC2323] dark:text-[#FF8DA3] shrink-0 mt-0.5">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold leading-tight">{item.label}</p>
                              <p className="text-[11px] text-[#4B5563] dark:text-[#A3B0AC] leading-snug mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Existing Institutional & Policy Pages */}
                    <div className="mt-2 pt-2 border-t border-[#E5E7EB] dark:border-white/10 space-y-0.5">
                      {[
                        {
                          id: 'leadership',
                          label: 'Executive & Advisory Directory',
                          desc: 'Full committee roster & faculty advisors',
                          icon: Users,
                        },
                        {
                          id: 'events_news',
                          label: 'Events & News Archive',
                          desc: 'Bilingual campus dispatches & press updates',
                          icon: Newspaper,
                        },
                        {
                          id: 'about',
                          label: 'About Sondhani SZMC',
                          desc: 'Full institutional overview & charter',
                          icon: Info,
                        },
                        {
                          id: 'contact',
                          label: 'Contact & 24/7 Helpline',
                          desc: 'Emergency desk, campus office & Bangla FAQ',
                          icon: HelpCircle,
                        },
                        {
                          id: 'privacy',
                          label: 'Privacy Policy',
                          desc: 'Donor contact protection & confidentiality',
                          icon: ShieldCheck,
                        },
                        {
                          id: 'terms',
                          label: 'Terms & Voluntary Rules',
                          desc: 'Clinical screening & community charter',
                          icon: FileText,
                        },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = currentTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleNavigate(item.id)}
                            className={`w-full px-3 py-2 rounded-xl text-left flex items-start gap-3 transition-colors ${
                              active
                                ? 'bg-[#FDF2F4] dark:bg-[#F4A5B5]/15 text-[#9E162B] dark:text-[#FF8DA3]'
                                : 'hover:bg-[#FDF2F4]/80 dark:hover:bg-white/[0.07] text-[#171E26] dark:text-[#F4F2ED]'
                            }`}
                          >
                            <span className="p-1.5 rounded-lg bg-[#F7F5F1] dark:bg-white/[0.07] text-[#B92F45] dark:text-[#FF8DA3] shrink-0 mt-0.5">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-bold leading-tight">{item.label}</p>
                              <p className="text-[11px] text-[#4B5563] dark:text-[#A3B0AC] leading-snug mt-0.5">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
            {/* 6. Notice (Jumps to Official Notice Board) */}
            <button
              type="button"
              onClick={handleNoticeBoardClick}
              className={crystalNavLinkClass(false)}
            >
              <span>Notice</span>
              {renderActiveUnderline(false)}
            </button>
          </nav>
        )}

        {/* Zone 3: Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Staff Quick Admin Button (Crystal Default) */}
          {isCrystalDefault && isStaff && (
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              aria-current={currentTab === 'admin' ? 'page' : undefined}
              title={`Open ${roleDeskTitle}`}
              className={`hidden xl:inline-flex min-h-[38px] px-3 rounded-full border text-xs font-semibold items-center gap-1.5 whitespace-nowrap shrink-0 transition-all backdrop-blur-xl ${
                currentTab === 'admin'
                  ? 'bg-[#761D32] text-white border-[#761D32]'
                  : 'bg-white/70 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border-white/90 dark:border-white/15 text-[#761D32] dark:text-[#F4A5B5] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]'
              }`}
            >
              {authUser?.role === 'super_admin' ? (
                <Crown className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{roleShortBadge}</span>
            </button>
          )}

          {/* Theme Toggle (Requests & Crystal Default) */}
          {(isRequestsVariant || isCrystalDefault) && onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden sm:flex w-9 h-9 rounded-full items-center justify-center bg-white/72 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.16] border border-white/90 dark:border-white/15 text-[#2B1F25] dark:text-white shadow-[0_6px_16px_-8px_rgba(95,20,38,0.18),inset_0_1px_1px_rgba(255,255,255,0.9)] transition-all active:scale-95 shrink-0"
            >
              {themeMode === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-[#2A3332]" />
              )}
            </button>
          )}

          {/* Notifications Bell */}
          {(isAtmospheric || authUser || unreadCount > 0) && (!isRequestsVariant || Boolean(authUser)) && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className={`relative items-center justify-center border transition-all duration-200 shrink-0 active:scale-95 ${
                isAtmospheric
                  ? `${
                      authUser || unreadCount > 0 ? 'flex' : 'flex md:hidden'
                    } w-[42px] h-[42px] rounded-full bg-white/78 hover:bg-white/95 dark:bg-white/15 dark:hover:bg-white/25 backdrop-blur-xl border-white/90 dark:border-white/25 text-[#171E26] dark:text-white shadow-[0_10px_24px_-6px_rgba(80,10,25,0.24),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)]`
                  : 'flex w-9 h-9 rounded-full bg-white/72 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.16] border-white/90 dark:border-white/15 text-[#1F2726] dark:text-white shadow-[0_6px_16px_-8px_rgba(95,20,38,0.18),inset_0_1px_1px_rgba(255,255,255,0.9)]'
              }`}
              title="Notification Center"
              aria-label="Open Notification Center"
            >
              <Bell className="w-[17px] h-[17px]" />
              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread notifications`}
                  className={
                    isAtmospheric
                      ? 'absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#E11D48] ring-2 ring-white dark:ring-[#141922]'
                      : 'absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B92F45] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#12171E] tabular-nums'
                  }
                >
                  {!isAtmospheric && unreadCount}
                </span>
              )}
            </button>
          )}

          {/* Account / Sign In (Crystal Default: Outlined Crimson User Circle like reference screenshot) */}
          {authUser ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                aria-current={currentTab === 'profile' || currentTab === 'dashboard' ? 'page' : undefined}
                className={`flex items-center gap-2 p-1 pr-2.5 border transition-all min-h-[38px] rounded-full backdrop-blur-xl ${
                  isAtmospheric
                    ? 'bg-white/88 dark:bg-[#141922]/90 border-white dark:border-white/15 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.14)] hover:bg-white'
                    : currentTab === 'profile' || currentTab === 'dashboard'
                    ? 'border-[#DC2323]/60 bg-[#DC2323]/10 dark:bg-[#FF6B81]/15'
                    : 'bg-white/80 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border-[#DC2323]/30 dark:border-white/15'
                }`}
              >
                <DonorAvatar
                  src={currentDonor?.avatarUrl}
                  name={authUser.fullName}
                  className="w-7 h-7 rounded-full"
                  textClassName="text-[11px]"
                />
                <div className="hidden xl:block text-left">
                  <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight truncate max-w-[84px]">
                    {authUser.fullName.split(' ')[0]}
                  </p>
                  <p className="text-[10px] font-mono font-semibold text-[#DC2323] dark:text-[#FF6B81] leading-tight">
                    {isStaff ? roleShortBadge : currentDonor?.bloodGroup || 'Donor'}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white/78 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.15] border border-white/90 dark:border-white/15 text-[#4B5563] dark:text-[#D4D8D5] hover:text-[#DC2323] transition-colors shrink-0"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : isAtmospheric || isRequestsVariant ? (
            <button
              type="button"
              onClick={onOpenAuth}
              className={
                isRequestsVariant
                  ? 'inline-flex h-[38px] px-3.5 rounded-full bg-white/92 hover:bg-white dark:bg-white/12 dark:hover:bg-white/20 backdrop-blur-xl border border-white/95 dark:border-white/15 text-[12.5px] font-semibold text-[#1F1720] dark:text-white shadow-[0_6px_18px_-6px_rgba(95,20,38,0.18),inset_0_1px_1px_#FFFFFF] items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.98]'
                  : 'hidden sm:inline-flex h-[40px] sm:h-[42px] px-4 sm:px-5 rounded-full bg-white/92 dark:bg-[#141922]/90 backdrop-blur-xl border border-white dark:border-white/15 text-xs sm:text-[13.5px] font-semibold text-[#171E26] dark:text-white shadow-[0_10px_24px_-6px_rgba(70,12,24,0.22),inset_0_1.5px_1.5px_#FFFFFF] items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-[0.98]'
              }
            >
              <LogIn className="w-3.5 h-3.5 text-[#761D32] dark:text-[#F4A5B5] shrink-0" />
              <span>Sign In</span>
            </button>
          ) : null}

          {/* Primary CTA: Need Blood (Rounded glowing crimson pill like Donate Now) */}
          {isAtmospheric ? (
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="hidden md:inline-flex h-[42px] px-5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white text-[13.5px] font-semibold items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_10px_26px_-4px_rgba(185,28,44,0.58),0_0_18px_rgba(255,190,200,0.45),inset_0_1.5px_1.5px_rgba(255,255,255,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-4px_rgba(185,28,44,0.72),0_0_22px_rgba(255,190,200,0.6)] active:scale-[0.98]"
            >
              <Droplet className="w-3.5 h-3.5 fill-white shrink-0" />
              <span>Need Blood</span>
            </button>
          ) : isCrystalDefault ? (
            <>
              <button
                type="button"
                onClick={onOpenEmergencyModal}
                className="inline-flex h-[38px] sm:h-[40px] px-4 sm:px-5 rounded-full bg-gradient-to-b from-[#E62828] via-[#DC2323] to-[#B01622] hover:brightness-105 text-white text-xs sm:text-[13.5px] font-bold items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_10px_24px_-6px_rgba(220,35,35,0.52),0_0_16px_-4px_rgba(220,35,35,0.35),inset_0_1px_1.5px_rgba(255,255,255,0.42)] transition-all duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <Droplet className="w-3.5 h-3.5 fill-white shrink-0" />
                <span>Need Blood</span>
              </button>

              {!authUser && (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  title="Sign In / Register"
                  aria-label="Sign In or Register"
                  className="hidden sm:inline-flex w-[38px] h-[38px] rounded-full items-center justify-center border-2 border-[#DC2323] dark:border-[#FF6B81] bg-white/85 dark:bg-white/[0.06] text-[#DC2323] dark:text-[#FF6B81] hover:bg-[#DC2323] hover:text-white dark:hover:bg-[#FF6B81] dark:hover:text-[#141922] transition-all shrink-0 active:scale-95"
                >
                  <User className="w-[18px] h-[18px]" />
                </button>
              )}
            </>
          ) : null}

          {/* Hamburger Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`${
              isAtmospheric
                ? 'w-[40px] h-[40px] sm:w-[42px] sm:h-[42px] rounded-full flex items-center justify-center backdrop-blur-xl border transition-all duration-200 shrink-0 bg-white/58 hover:bg-white/78 dark:bg-white/15 dark:hover:bg-white/25 border-white/85 dark:border-white/25 text-[#171E26] dark:text-white shadow-[0_10px_24px_-6px_rgba(80,10,25,0.28),inset_0_1.5px_1.5px_rgba(255,255,255,0.9)]'
                : 'lg:hidden w-9 h-9 flex items-center justify-center rounded-full border border-white/90 dark:border-white/15 bg-white/75 hover:bg-white dark:bg-white/[0.08] dark:hover:bg-white/[0.16] text-[var(--text-primary)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)] transition-colors shrink-0'
            }`}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
        </div>
      </div>

      {/* Liquid Crystal Slide-down Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className={`${
            isAtmospheric
              ? 'left-2 right-2 sm:left-auto sm:right-6 lg:right-8 sm:w-[350px]'
              : 'lg:hidden left-2 right-2 sm:left-4 sm:right-4'
          } absolute top-full mt-2 rounded-2xl px-4 py-3.5 space-y-3 max-h-[78vh] overflow-y-auto animate-fade-in z-50 ${liquidPanelClass}`}
        >
          {/* Primary Quick Navigation Grid */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home', label: 'Home', icon: Home, color: 'text-[var(--text-muted)]' },
              { id: 'find_blood', label: 'Find Donors', icon: Search, color: 'text-[#761D32] dark:text-[#F4A5B5]' },
              { id: 'blood_requests', label: 'Blood Requests', icon: ListChecks, color: 'text-[#B92F45]' },
              { id: 'our_works', label: 'Our Works (20)', icon: BookOpen, color: 'text-[#761D32] dark:text-[#F4A5B5]' },
              { id: 'camps', label: 'Donation Camps', icon: Tent, color: 'text-[var(--text-muted)]' },
              { id: 'community', label: 'Community', icon: Users, color: 'text-[var(--text-muted)]' },
              { id: 'leadership', label: 'Committees', icon: Users, color: 'text-[#761D32] dark:text-[#F4A5B5]' },
              { id: 'events_news', label: 'Events & News', icon: Newspaper, color: 'text-[#234036] dark:text-[#A3D1BD]' },
              { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, color: 'text-[var(--status-warning-text)]' },
              { id: 'about', label: 'Who We Are', icon: Info, color: 'text-[var(--text-muted)]' },
              {
                id: authUser ? 'dashboard' : 'contact',
                label: authUser ? 'Donor Portal' : 'Contact & FAQ',
                icon: authUser ? LayoutDashboard : HelpCircle,
                color: 'text-[var(--accent-sage-ink)]',
              },
              ...(authUser
                ? [{ id: 'profile', label: 'My Passport', icon: User, color: 'text-[#761D32] dark:text-[#F4A5B5]' }]
                : []),
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition-all backdrop-blur-md ${
                    isActive
                      ? 'bg-[linear-gradient(135deg,rgba(118,29,50,0.92),rgba(185,47,69,0.88))] border-white/30 text-white shadow-[0_8px_20px_-6px_rgba(118,29,50,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]'
                      : 'bg-white/65 dark:bg-white/[0.06] border-white/75 dark:border-white/12 text-[var(--text-primary)] hover:bg-white/90 dark:hover:bg-white/[0.12]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Collapsible 20 Sondhani Works Accordion inside Mobile Drawer */}
          <div className="rounded-xl border border-white/70 dark:border-white/12 bg-white/50 dark:bg-white/[0.04] overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setMobileExpandedSection((prev) => (prev === 'works' ? null : 'works'))
              }
              aria-expanded={mobileExpandedSection === 'works'}
              className="w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between text-xs font-semibold text-[var(--text-primary)]"
            >
              <span>Browse All 20 Sondhani Works</span>
              <ChevronDown
                className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-150 ${
                  mobileExpandedSection === 'works' ? 'rotate-180' : ''
                }`}
              />
            </button>

            {mobileExpandedSection === 'works' && (
              <div className="px-3 pb-3 pt-1 space-y-3 border-t border-white/60 dark:border-white/10">
                {WORK_PILLARS.map((pillar) => {
                  const list = getWorksByPillar(pillar.id);
                  return (
                    <div key={pillar.id}>
                      <button
                        type="button"
                        onClick={() => handleWorkNavigate(undefined, pillar.id)}
                        className="text-[11px] font-bold text-[#761D32] dark:text-[#F4A5B5] mb-1 block"
                      >
                        {pillar.code}. {pillar.label}
                      </button>
                      <div className="space-y-0.5">
                        {list.map((work) => (
                          <button
                            key={work.id}
                            type="button"
                            onClick={() => handleWorkNavigate(work.id, pillar.id)}
                            className="w-full py-1.5 px-2 rounded-lg text-left text-[12px] text-[var(--text-secondary)] hover:bg-white/80 dark:hover:bg-white/[0.08] flex items-start gap-2"
                          >
                            <span className="font-mono text-[10.5px] tabular-nums text-[var(--text-muted)]">
                              {work.number}
                            </span>
                            <span>{work.title}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mobile Utility & Auth Actions */}
          <div className="pt-1 flex flex-col gap-2">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="sm:hidden min-h-[42px] px-3.5 py-2 rounded-xl border border-white/70 dark:border-white/12 bg-white/55 dark:bg-white/[0.06] text-xs font-semibold text-[var(--text-primary)] flex items-center justify-between"
              >
                <span>Appearance</span>
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                  {themeMode === 'dark' ? (
                    <>
                      <Sun className="w-3.5 h-3.5 text-amber-300" />
                      Light Mode
                    </>
                  ) : (
                    <>
                      <Moon className="w-3.5 h-3.5" />
                      Dark Mode
                    </>
                  )}
                </span>
              </button>
            )}

            {!authUser ? (
              <Button
                variant="primary"
                fullWidth
                size="md"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                leftIcon={<LogIn className="w-4 h-4" />}
                className="min-h-[44px] rounded-xl"
              >
                Sign In / Register
              </Button>
            ) : (
              <Button
                variant="outline"
                fullWidth
                size="md"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                leftIcon={<LogOut className="w-4 h-4 text-[var(--accent-secondary)]" />}
                className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] border-white/55 dark:border-white/12 backdrop-blur-md"
              >
                Sign Out ({authUser.fullName.split(' ')[0]})
              </Button>
            )}

            <Button
              variant="outline"
              fullWidth
              size="md"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenEmergencyModal();
              }}
              leftIcon={<ShieldAlert className="w-4 h-4 text-[var(--accent-secondary)]" />}
              className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] hover:bg-white/80 dark:hover:bg-white/[0.12] border-white/55 dark:border-white/12 backdrop-blur-md"
            >
              Post Emergency Request
            </Button>

            {onOpenVerifyCert && (
              <Button
                variant="secondary"
                fullWidth
                size="md"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenVerifyCert();
                }}
                leftIcon={<BadgeCheck className="w-4 h-4 text-[var(--accent-sage-ink)]" />}
                className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] hover:bg-white/80 dark:hover:bg-white/[0.12] border border-white/55 dark:border-white/12 backdrop-blur-md"
              >
                Verify Certificate Authenticity
              </Button>
            )}

            {isStaff && (
              <Button
                variant="outline"
                fullWidth
                size="md"
                onClick={() => handleNavigate('admin')}
                leftIcon={
                  authUser?.role === 'super_admin' ? (
                    <Crown className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />
                  )
                }
                className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] hover:bg-white/80 dark:hover:bg-white/[0.12] border-[var(--accent-primary)]/30 text-[var(--accent-primary)] dark:text-[#F4A5B5] backdrop-blur-md"
              >
                {`Open ${roleDeskTitle}`}
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
