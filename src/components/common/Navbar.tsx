import React, { useEffect, useId, useRef, useState } from 'react';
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
} from 'lucide-react';
import { AuthUser, Donor, InternalNotification, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';
import { DonorAvatar } from './DonorAvatar';
import { Button } from '../ui';

interface NavbarProps {
  currentTab?: string;
  setCurrentTab: (tab: string) => void;
  currentDonor?: Donor | null;
  authUser: AuthUser | null;
  notifications?: InternalNotification[];
  siteSettings?: SiteSettings;
  variant?: 'default' | 'atmospheric' | 'requests';
  themeMode?: 'light' | 'dark';
  onToggleTheme?: () => void;
  donorSearchQuery?: string;
  onDonorSearchChange?: (query: string) => void;
  donorSearchInputRef?: React.RefObject<HTMLInputElement | null>;
  onOpenNotifications: () => void;
  onOpenEmergencyModal: () => void;
  onOpenVerifyCert?: () => void;
  onOpenQuickJump?: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab = 'home',
  setCurrentTab,
  currentDonor,
  authUser,
  notifications = [],
  siteSettings = DEFAULT_SITE_SETTINGS,
  variant = 'default',
  themeMode = 'light',
  onToggleTheme,
  donorSearchQuery = '',
  onDonorSearchChange,
  donorSearchInputRef,
  onOpenNotifications,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onOpenQuickJump,
  onOpenAuth,
  onLogout,
}) => {
  const logoUid = useId().replace(/:/g, '');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement | null>(null);
  const menuDrawerRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = (notifications || []).filter((n) => !n?.isRead).length;
  const isStaff = authUser?.role === 'admin' || authUser?.role === 'super_admin';
  const isAtmospheric = variant === 'atmospheric';
  const isRequestsVariant = variant === 'requests';

  const isExploreActive = [
    'find_blood',
    'find-blood',
    'blood_requests',
    'emergency_requests',
    'camps',
    'leaderboard',
    'contact',
  ].includes(currentTab);

  useEffect(() => {
    if (!exploreOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExploreOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [exploreOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuDrawerRef.current && !menuDrawerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
    setExploreOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `relative min-h-[40px] px-3 py-1.5 text-[14px] whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
      active
        ? 'text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold'
        : 'font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]'
    }`;

  return (
    <header
      ref={menuDrawerRef}
      className={`z-40 w-full transition-colors duration-300 ${
        isAtmospheric
          ? 'relative bg-transparent border-b border-transparent'
          : isRequestsVariant
          ? 'sticky top-0 rounded-b-[20px] border-b border-white/85 dark:border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.88)_0%,rgba(255,247,249,0.72)_100%)] dark:bg-[#12171E]/88 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_10px_28px_-12px_rgba(128,20,44,0.14),inset_0_-1px_0_rgba(255,255,255,0.8)]'
          : 'sticky top-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/85 backdrop-blur-xl backdrop-saturate-150'
      }`}
    >
      <div
        className={`relative mx-auto flex items-center justify-between gap-3 sm:gap-4 lg:gap-6 ${
          isAtmospheric
            ? 'max-w-[1240px] px-4 sm:px-6 lg:px-8 h-[72px] sm:h-[82px]'
            : isRequestsVariant
            ? 'max-w-[1320px] px-3.5 sm:px-6 lg:px-10 h-[62px] lg:h-[60px]'
            : 'max-w-7xl px-3 sm:px-6 lg:px-8 h-16'
        }`}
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
              <svg
                viewBox="0 0 48 54"
                aria-hidden="true"
                className={
                  isRequestsVariant
                    ? 'w-8 h-9 sm:w-[36px] sm:h-[42px] shrink-0 drop-shadow-[0_6px_12px_rgba(165,16,36,0.3)]'
                    : 'w-9 h-10 sm:w-[42px] sm:h-[48px] shrink-0 drop-shadow-[0_8px_14px_rgba(165,16,36,0.32)]'
                }
              >
                <defs>
                  <radialGradient id={`nav-drop-${logoUid}`} cx="34%" cy="30%" r="72%">
                    <stop offset="0%" stopColor="#FF6B7B" />
                    <stop offset="48%" stopColor="#D41932" />
                    <stop offset="100%" stopColor="#720718" />
                  </radialGradient>
                </defs>
                <path
                  d="M24 3 C24 3 6 24 6 35.5 C6 45.2 14.1 52 24 52 C33.9 52 42 45.2 42 35.5 C42 24 24 3 24 3 Z"
                  fill={`url(#nav-drop-${logoUid})`}
                />
                {/* Gloss Highlight */}
                <path
                  d="M15.2 26 C12.6 31 13.2 37.2 16.5 41.2"
                  fill="none"
                  stroke="rgba(255,255,255,0.58)"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
                {/* Inner White Heart */}
                <path
                  d="M24 41.5 C24 41.5 15.5 36.2 15.5 30.2 C15.5 27.3 17.8 25.2 20.5 25.2 C22.1 25.2 23.4 26 24 27.2 C24.6 26 25.9 25.2 27.5 25.2 C30.2 25.2 32.5 27.3 32.5 30.2 C32.5 36.2 24 41.5 24 41.5 Z"
                  fill="#FFFFFF"
                />
                {isAtmospheric && (
                  <path
                    d="M17.5 31.8 L20.8 31.8 L22.2 28.8 L24 34.8 L25.6 30.5 L26.8 31.8 L30.2 31.8"
                    fill="none"
                    stroke="#B91C32"
                    strokeWidth="1.55"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>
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
              <div className="w-8 h-8 rounded-lg theme-accent-gradient flex items-center justify-center shadow-[var(--shadow-xs)] shrink-0">
                <Droplet className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-display font-extrabold text-base tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
                {siteSettings.brandName}
              </span>
            </>
          )}
        </button>

        {/* Zone 2: Atmospheric Center Donor Search Pill OR Default Center Nav */}
        {isAtmospheric ? (
          <div className="search-container group/search hidden md:flex md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 justify-center z-10 rounded-full p-[1.5px] shadow-[0_14px_34px_-10px_rgba(121,26,53,0.18),0_4px_14px_-2px_rgba(23,42,44,0.05)] transition-shadow duration-300 focus-within:shadow-[0_16px_40px_-8px_rgba(184,33,67,0.28),0_6px_18px_-2px_rgba(255,255,255,0.45)]">
            {/* Soft Animated Breathing Glow Around Search Surroundings */}
            <span
              aria-hidden="true"
              className="search-ambient-aura pointer-events-none -inset-1.5 absolute rounded-full blur-md bg-gradient-to-r from-white/55 via-[#FDA4AF]/45 to-white/55 dark:from-[#B82143]/25 dark:via-white/15 dark:to-[#B82143]/25 -z-10"
            />
            {/* Hollow Orbiting Translucent Glass Rim */}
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
        ) : (
          <nav
            className="hidden lg:flex items-center gap-7 shrink-0"
            aria-label="Primary navigation"
          >
            <div ref={exploreRef} className="relative">
              <button
                type="button"
                onClick={() => setExploreOpen((prev) => !prev)}
                aria-expanded={exploreOpen}
                aria-haspopup="menu"
                className={
                  isRequestsVariant
                    ? 'min-h-[38px] px-4 py-1.5 rounded-full bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(253,234,239,0.92)_100%)] dark:bg-white/12 border border-[#F3C5D0] dark:border-white/20 shadow-[0_6px_18px_-6px_rgba(165,24,48,0.22),inset_0_1px_0_rgba(255,255,255,0.98)] text-[#9E162B] dark:text-[#FF758F] text-[13.5px] font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-all hover:shadow-[0_8px_20px_-6px_rgba(165,24,48,0.3)]'
                    : navLinkClass(isExploreActive)
                }
              >
                {isRequestsVariant && <LayoutGrid className="w-4 h-4 shrink-0" />}
                <span>Explore</span>
                {!isRequestsVariant && (
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      exploreOpen ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </button>

              {exploreOpen && (
                <div
                  role="menu"
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-72 rounded-2xl p-2 bg-[var(--bg-surface)]/95 backdrop-blur-2xl border border-[var(--border-subtle)] shadow-[var(--shadow-modal)] animate-scale-up z-50"
                >
                  <div className="space-y-0.5">
                    {[
                      {
                        id: 'find_blood',
                        label: 'Find Blood Donors',
                        desc: 'Search verified SZMC donor directory',
                        icon: Search,
                      },
                      {
                        id: 'blood_requests',
                        label: 'Blood Requests',
                        desc: 'Live emergency & scheduled calls',
                        icon: ListChecks,
                      },
                      {
                        id: 'camps',
                        label: 'Donation Camps',
                        desc: 'Campus drives & QR check-in passes',
                        icon: Tent,
                      },
                      {
                        id: 'leaderboard',
                        label: 'Donor Leaderboard',
                        desc: 'Top verified contributors at SZMC',
                        icon: Trophy,
                      },
                      {
                        id: 'contact',
                        label: 'Contact & Help Desk',
                        desc: '24/7 SZMC helpline & FAQ',
                        icon: HelpCircle,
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
                              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5]'
                              : 'hover:bg-[var(--bg-inset)] text-[var(--text-primary)]'
                          }`}
                        >
                          <Icon className="w-4 h-4 mt-0.5 shrink-0 opacity-85" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold leading-tight">{item.label}</p>
                            <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-1.5 pt-1.5 border-t border-[var(--border-subtle)] space-y-0.5">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setExploreOpen(false);
                        onOpenEmergencyModal();
                      }}
                      className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs font-semibold text-[var(--accent-secondary)] hover:bg-[var(--accent-secondary-soft)] transition-colors"
                    >
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>Post Emergency Blood Request</span>
                    </button>

                    {onOpenVerifyCert && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setExploreOpen(false);
                          onOpenVerifyCert();
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors"
                      >
                        <BadgeCheck className="w-4 h-4 text-[var(--accent-sage-ink)] shrink-0" />
                        <span>Verify Certificate</span>
                      </button>
                    )}

                    {onOpenQuickJump && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setExploreOpen(false);
                          onOpenQuickJump();
                        }}
                        className="w-full px-3 py-2 rounded-xl text-left flex items-center justify-between text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Command className="w-4 h-4 shrink-0" />
                          <span>Quick Jump</span>
                        </span>
                        <span className="font-mono text-[10px] opacity-75">⌘K</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavigate('community')}
              aria-current={currentTab === 'community' ? 'page' : undefined}
              className={
                isRequestsVariant
                  ? `min-h-[38px] px-2 py-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors ${
                      currentTab === 'community'
                        ? 'text-[#9E162B] dark:text-[#FF758F] font-semibold'
                        : 'text-[#2B1F25] dark:text-[#D4D8D5] hover:text-[#9E162B]'
                    }`
                  : navLinkClass(currentTab === 'community')
              }
            >
              {isRequestsVariant && <Users className="w-4 h-4 opacity-75 shrink-0" />}
              <span>Community</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavigate('about')}
              aria-current={currentTab === 'about' ? 'page' : undefined}
              className={
                isRequestsVariant
                  ? `min-h-[38px] px-2 py-1.5 text-[13.5px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-colors ${
                      currentTab === 'about'
                        ? 'text-[#9E162B] dark:text-[#FF758F] font-semibold'
                        : 'text-[#2B1F25] dark:text-[#D4D8D5] hover:text-[#9E162B]'
                    }`
                  : navLinkClass(currentTab === 'about')
              }
            >
              {isRequestsVariant && <Info className="w-4 h-4 opacity-75 shrink-0" />}
              <span>About</span>
            </button>

            {isStaff && (
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                aria-current={currentTab === 'admin' ? 'page' : undefined}
                className={navLinkClass(currentTab === 'admin')}
              >
                {authUser?.role === 'super_admin' ? (
                  <Crown className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{authUser?.role === 'super_admin' ? 'Super Admin' : 'Admin Desk'}</span>
              </button>
            )}
          </nav>
        )}

        {/* Zone 3: Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {isAtmospheric ? (
            <button
              type="button"
              onClick={onOpenEmergencyModal}
              className="hidden md:inline-flex h-[42px] px-5 rounded-full bg-gradient-to-b from-[#EE2B44] via-[#C81931] to-[#8F0E22] text-white text-[13.5px] font-semibold items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_10px_26px_-4px_rgba(185,28,44,0.58),0_0_18px_rgba(255,190,200,0.45),inset_0_1.5px_1.5px_rgba(255,255,255,0.48)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-4px_rgba(185,28,44,0.72),0_0_22px_rgba(255,190,200,0.6)] active:scale-[0.98]"
            >
              <Droplet className="w-3.5 h-3.5 fill-white shrink-0" />
              <span>Need Blood</span>
            </button>
          ) : isRequestsVariant ? (
            onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="w-10 h-10 lg:w-9 lg:h-9 rounded-full flex items-center justify-center bg-white/88 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 border border-white/95 dark:border-white/15 text-[#2B1F25] dark:text-white shadow-[0_6px_18px_-6px_rgba(95,20,38,0.18),inset_0_1px_1px_#FFFFFF] transition-all active:scale-95 shrink-0"
              >
                {themeMode === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-300" />
                ) : (
                  <Moon className="w-4 h-4 fill-[#2B1F25]/85" />
                )}
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => handleNavigate('find_blood')}
              className="lg:hidden min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>Need Blood</span>
            </button>
          )}

          {(isAtmospheric || authUser || unreadCount > 0) && (!isRequestsVariant || Boolean(authUser)) && (
            <button
              type="button"
              onClick={onOpenNotifications}
              className={`relative items-center justify-center border transition-all duration-200 shrink-0 active:scale-95 ${
                isAtmospheric
                  ? `${
                      authUser || unreadCount > 0 ? 'flex' : 'flex md:hidden'
                    } w-[42px] h-[42px] rounded-full bg-white/78 hover:bg-white/95 dark:bg-white/15 dark:hover:bg-white/25 backdrop-blur-xl border-white/90 dark:border-white/25 text-[#171E26] dark:text-white shadow-[0_10px_24px_-6px_rgba(80,10,25,0.24),inset_0_1.5px_1.5px_rgba(255,255,255,0.95)]`
                  : 'flex w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
              }`}
              title="Notification Center"
              aria-label="Open Notification Center"
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadCount > 0 && (
                <span
                  aria-label={`${unreadCount} unread notifications`}
                  className={
                    isAtmospheric
                      ? 'absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-[#E11D48] ring-2 ring-white dark:ring-[#141922] animate-breathing-dot'
                      : 'absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent-secondary)] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[var(--bg-surface)] tabular-nums'
                  }
                >
                  {!isAtmospheric && unreadCount}
                </span>
              )}
            </button>
          )}

          {authUser ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                aria-current={currentTab === 'profile' || currentTab === 'dashboard' ? 'page' : undefined}
                className={`flex items-center gap-2 p-1 pr-3 border transition-colors min-h-[40px] ${
                  isAtmospheric
                    ? 'rounded-full bg-white/88 dark:bg-[#141922]/90 backdrop-blur-xl border-white dark:border-white/15 shadow-[0_8px_20px_-6px_rgba(15,23,42,0.14)] hover:bg-white'
                    : currentTab === 'profile' || currentTab === 'dashboard'
                    ? 'rounded-xl border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : 'rounded-xl border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-inset)]'
                }`}
              >
                <DonorAvatar
                  src={currentDonor?.avatarUrl}
                  name={authUser.fullName}
                  className={isAtmospheric ? 'w-7 h-7 rounded-full' : 'w-7 h-7 rounded-lg'}
                  textClassName="text-[11px]"
                />
                <div className={`text-left ${isAtmospheric ? 'hidden xl:block' : 'hidden md:block'}`}>
                  <p className="text-xs font-semibold text-[var(--text-primary)] leading-tight truncate max-w-[92px]">
                    {authUser.fullName.split(' ')[0]}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider font-mono font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
                    {authUser.role === 'super_admin'
                      ? 'Super Admin'
                      : authUser.role === 'admin'
                      ? 'Admin'
                      : currentDonor?.bloodGroup || 'Donor'}
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className={`w-10 h-10 flex items-center justify-center border transition-colors shrink-0 ${
                  isAtmospheric
                    ? 'rounded-full bg-white/85 dark:bg-white/10 border-white/90 dark:border-white/15 text-[#4B5563] dark:text-[#D4D8D5] hover:text-[#C81E37] shadow-sm'
                    : 'rounded-xl border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--accent-secondary)] hover:bg-[var(--bg-inset)]'
                }`}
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
                  ? 'inline-flex h-[40px] lg:h-[36px] px-3.5 rounded-full bg-white/92 hover:bg-white dark:bg-white/12 dark:hover:bg-white/20 backdrop-blur-xl border border-white/95 dark:border-white/15 text-[12.5px] font-semibold text-[#1F1720] dark:text-white shadow-[0_6px_18px_-6px_rgba(95,20,38,0.18),inset_0_1px_1px_#FFFFFF] items-center gap-1.5 whitespace-nowrap shrink-0 transition-all active:scale-[0.98]'
                  : 'hidden sm:inline-flex h-[40px] sm:h-[42px] px-4 sm:px-5 rounded-full bg-white/92 dark:bg-[#141922]/90 backdrop-blur-xl border border-white dark:border-white/15 text-xs sm:text-[13.5px] font-semibold text-[#171E26] dark:text-white shadow-[0_10px_24px_-6px_rgba(70,12,24,0.22),inset_0_1.5px_1.5px_#FFFFFF] items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-white active:scale-[0.98]'
              }
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Sign In</span>
            </button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenAuth}
              className="hidden lg:inline-flex min-h-[40px] px-4 rounded-xl bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)]/40"
            >
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <LogIn className="w-3.5 h-3.5 text-[var(--accent-primary)] dark:text-[#F4A5B5] shrink-0" />
                <span>Sign In</span>
              </span>
            </Button>
          )}

          {/* Circular Glass Hamburger Menu Button (always visible in atmospheric mode; mobile-only in default mode) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className={`${
              isAtmospheric
                ? 'w-[40px] h-[40px] sm:w-[42px] sm:h-[42px] rounded-full flex items-center justify-center backdrop-blur-xl border transition-all duration-200 shrink-0 bg-white/58 hover:bg-white/78 dark:bg-white/15 dark:hover:bg-white/25 border-white/85 dark:border-white/25 text-[#171E26] dark:text-white shadow-[0_10px_24px_-6px_rgba(80,10,25,0.28),inset_0_1.5px_1.5px_rgba(255,255,255,0.9)]'
                : 'lg:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors shrink-0'
            }`}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Liquid Glass Slide-down Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className={`${
            isAtmospheric
              ? 'left-2 right-2 sm:left-auto sm:right-6 lg:right-8 sm:w-[340px]'
              : 'lg:hidden left-2 right-2 sm:left-4 sm:right-4'
          } absolute top-full mt-2 rounded-2xl px-4 py-3.5 space-y-3 max-h-[75vh] overflow-y-auto bg-[linear-gradient(135deg,rgba(255,255,255,0.82),rgba(255,255,255,0.58))] dark:bg-[linear-gradient(135deg,rgba(24,30,38,0.84),rgba(14,18,24,0.72))] backdrop-blur-2xl backdrop-saturate-[180%] border border-white/70 dark:border-white/15 shadow-[0_20px_50px_-12px_rgba(32,42,41,0.22),inset_0_1px_1px_rgba(255,255,255,0.85),inset_0_-1px_1px_rgba(255,255,255,0.25)] dark:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.18),inset_0_-1px_1px_rgba(255,255,255,0.06)] animate-fade-in z-50`}
        >
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home', label: 'Home', icon: Home, color: 'text-[var(--text-muted)]' },
              { id: 'find_blood', label: 'Find Donors', icon: Search, color: 'text-[var(--accent-primary)] dark:text-[#F4A5B5]' },
              { id: 'blood_requests', label: 'Blood Requests', icon: ListChecks, color: 'text-[var(--accent-secondary)]' },
              { id: 'camps', label: 'Donation Camps', icon: Tent, color: 'text-[var(--text-muted)]' },
              { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, color: 'text-[var(--status-warning-text)]' },
              { id: 'community', label: 'Community', icon: Users, color: 'text-[var(--text-muted)]' },
              { id: 'about', label: 'About Sondhani', icon: Info, color: 'text-[var(--text-muted)]' },
              { id: authUser ? 'dashboard' : 'contact', label: authUser ? 'Donor Portal' : 'Contact & Help', icon: authUser ? LayoutDashboard : HelpCircle, color: 'text-[var(--accent-sage-ink)]' },
              ...(authUser
                ? [{ id: 'profile', label: 'My Passport', icon: User, color: 'text-[var(--accent-primary)] dark:text-[#F4A5B5]' }]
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
                      : 'bg-white/60 dark:bg-white/[0.06] border-white/65 dark:border-white/12 text-[var(--text-primary)] hover:bg-white/85 dark:hover:bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-1 flex flex-col gap-2">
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
              className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] hover:bg-white/80 dark:hover:bg-white/[0.12] border-white/55 dark:border-white/12 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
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
                className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] hover:bg-white/80 dark:hover:bg-white/[0.12] border border-white/55 dark:border-white/12 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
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
                className="min-h-[44px] rounded-xl bg-white/55 dark:bg-white/[0.06] hover:bg-white/80 dark:hover:bg-white/[0.12] border-[var(--accent-primary)]/30 text-[var(--accent-primary)] dark:text-[#F4A5B5] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              >
                {authUser?.role === 'super_admin' ? 'Open Super Admin Studio' : 'Open Admin Desk'}
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
