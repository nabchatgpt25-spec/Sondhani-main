import React, { useState } from 'react';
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
  onOpenNotifications,
  onOpenEmergencyModal,
  onOpenVerifyCert,
  onOpenQuickJump,
  onOpenAuth,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const unreadCount = (notifications || []).filter((n) => !n?.isRead).length;
  const isStaff = authUser?.role === 'admin' || authUser?.role === 'super_admin';

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (active: boolean) =>
    `relative min-h-[40px] px-2.5 xl:px-3 py-1.5 rounded-[var(--radius-sm)] text-[13px] whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
      active
        ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold'
        : 'font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-[54px] sm:h-16 flex items-center justify-between gap-2 lg:gap-6">
        {/* Zone 1: Brand + Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors shrink-0"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2 text-left select-none shrink-0 min-h-[40px]"
            aria-label="Go to Sondhani SZMC Home"
          >
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-[var(--radius-md)] theme-accent-gradient flex items-center justify-center shadow-[var(--shadow-xs)] shrink-0">
              <Droplet className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white fill-white" />
            </div>
            <span className="font-display font-extrabold text-sm sm:text-base tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
              {siteSettings.brandName}
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            aria-current={currentTab === 'home' ? 'page' : undefined}
            className={navLinkClass(currentTab === 'home')}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('find_blood')}
            aria-current={currentTab === 'find_blood' || currentTab === 'find-blood' ? 'page' : undefined}
            className={navLinkClass(currentTab === 'find_blood' || currentTab === 'find-blood')}
          >
            <span>Find Blood</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('blood_requests')}
            aria-current={
              currentTab === 'blood_requests' || currentTab === 'emergency_requests' ? 'page' : undefined
            }
            className={navLinkClass(currentTab === 'blood_requests' || currentTab === 'emergency_requests')}
          >
            <span>Requests</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('camps')}
            aria-current={currentTab === 'camps' ? 'page' : undefined}
            className={navLinkClass(currentTab === 'camps')}
          >
            <span>Camps</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('leaderboard')}
            aria-current={currentTab === 'leaderboard' ? 'page' : undefined}
            className={navLinkClass(currentTab === 'leaderboard')}
          >
            <span>Leaderboard</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('community')}
            aria-current={currentTab === 'community' ? 'page' : undefined}
            className={navLinkClass(currentTab === 'community')}
          >
            <span>Community</span>
          </button>

          {onOpenVerifyCert && (
            <button
              type="button"
              onClick={onOpenVerifyCert}
              className={navLinkClass(false)}
              title="Verify Certificate Authenticity"
              aria-label="Verify Certificate"
            >
              <BadgeCheck className="w-3.5 h-3.5 text-[var(--accent-sage-ink)] shrink-0" />
              <span className="hidden xl:inline">Verify Cert</span>
            </button>
          )}

          {isStaff && (
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              aria-current={currentTab === 'admin' ? 'page' : undefined}
              className={`min-h-[38px] ml-1 px-2.5 xl:px-3 py-1.5 rounded-[var(--radius-sm)] text-[13px] whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 border ${
                currentTab === 'admin'
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white font-semibold'
                  : 'border-[var(--accent-primary)]/25 text-[var(--accent-primary)] dark:text-[#F4A5B5] hover:bg-[var(--accent-primary-soft)] font-medium'
              }`}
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

        {/* Zone 3: Actions & Session */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Button
            variant="crimson"
            size="sm"
            onClick={onOpenEmergencyModal}
            leftIcon={<ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            aria-label="Post Emergency Blood Request"
            className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5"
          >
            <span className="hidden xl:inline">Emergency Request</span>
            <span className="hidden sm:inline xl:hidden">Request</span>
            <span className="sm:hidden">SOS</span>
          </Button>

          {onOpenQuickJump && (
            <button
              type="button"
              onClick={onOpenQuickJump}
              className="hidden sm:flex w-10 h-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors shrink-0"
              title="Quick Jump Palette (Ctrl+K)"
              aria-label="Open Quick Jump Palette"
            >
              <Command className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-inset)] transition-colors shrink-0"
            title="Notification Center"
            aria-label="Open Notification Center"
          >
            <Bell className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-[var(--radius-xs)] bg-[var(--accent-secondary)] text-white text-[10px] font-bold flex items-center justify-center border-2 border-[var(--bg-surface)] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {authUser ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleNavigate('profile')}
                aria-current={currentTab === 'profile' || currentTab === 'dashboard' ? 'page' : undefined}
                className={`flex items-center gap-2 p-1 sm:pr-2.5 rounded-[var(--radius-md)] border transition-colors min-h-[36px] sm:min-h-[40px] ${
                  currentTab === 'profile' || currentTab === 'dashboard'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-inset)]'
                }`}
              >
                <DonorAvatar
                  src={currentDonor?.avatarUrl}
                  name={authUser.fullName}
                  className="w-7 h-7 rounded-[var(--radius-sm)]"
                  textClassName="text-[11px]"
                />
                <div className="text-left hidden md:block">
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
                className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:text-[var(--accent-secondary)] hover:bg-[var(--bg-inset)] transition-colors shrink-0"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={onOpenAuth}
              className="min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5 bg-[var(--bg-canvas)]"
            >
              <span className="inline-flex items-center sm:gap-1.5">
                <LogIn className="w-4 h-4 hidden sm:block text-[var(--accent-primary)] dark:text-[#F4A5B5] shrink-0" />
                <span>Sign In</span>
              </span>
            </Button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Slide-down Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 space-y-2.5 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home', label: 'Home', icon: Home, color: 'text-[var(--text-muted)]' },
              { id: 'find_blood', label: 'Find Donors', icon: Search, color: 'text-[var(--accent-primary)] dark:text-[#F4A5B5]' },
              { id: 'blood_requests', label: 'Blood Requests', icon: ListChecks, color: 'text-[var(--accent-secondary)]' },
              { id: 'camps', label: 'Donation Camps', icon: Tent, color: 'text-[var(--text-muted)]' },
              { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, color: 'text-[var(--status-warning-text)]' },
              { id: 'community', label: 'Community', icon: Users, color: 'text-[var(--text-muted)]' },
              { id: 'dashboard', label: 'Donor Portal', icon: LayoutDashboard, color: 'text-[var(--accent-sage-ink)]' },
              { id: 'profile', label: 'My Passport', icon: User, color: 'text-[var(--accent-primary)] dark:text-[#F4A5B5]' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[44px] px-3 py-2.5 rounded-[var(--radius-md)] border text-left text-xs font-semibold flex items-center gap-2 transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-inset)]'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-1 flex flex-col gap-2">
            {onOpenQuickJump && (
              <Button
                variant="outline"
                fullWidth
                size="md"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuickJump();
                }}
                leftIcon={<Command className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />}
                className="min-h-[44px]"
              >
                Quick Jump Palette
              </Button>
            )}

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
                className="min-h-[44px]"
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
                className="min-h-[44px] border-[var(--accent-primary)]/30 text-[var(--accent-primary)] dark:text-[#F4A5B5]"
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
