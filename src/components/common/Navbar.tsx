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

  return (
    <header
      className="sticky top-0 z-40 w-full border-b backdrop-blur-xl"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Menu Button + Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl border hover:bg-white/5 transition-colors shrink-0"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2 sm:gap-2.5 text-left select-none group shrink-0"
            aria-label="Go to Sondhani SZMC Home"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl theme-accent-gradient flex items-center justify-center shadow-md border border-white/15 shrink-0">
              <Droplet className="w-4 h-4 sm:w-5 sm:h-5 text-white fill-white" />
            </div>
            <div className="shrink-0">
              <div className="font-display font-extrabold text-sm sm:text-base xl:text-lg tracking-wider whitespace-nowrap leading-tight">
                {siteSettings.brandName}
              </div>
              <p className="text-[10px] opacity-65 font-medium tracking-tight hidden 2xl:block whitespace-nowrap leading-tight">
                {siteSettings.brandSubtext}
              </p>
            </div>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0" aria-label="Primary navigation">
          <button
            onClick={() => handleNavigate('home')}
            className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              currentTab === 'home' ? 'bg-white/10 font-semibold' : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNavigate('find_blood')}
            className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              currentTab === 'find_blood' || currentTab === 'find-blood'
                ? 'bg-white/10 font-semibold'
                : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Search className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-red-400 shrink-0" />
            <span>Find Blood</span>
          </button>
          <button
            onClick={() => handleNavigate('blood_requests')}
            className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              currentTab === 'blood_requests'
                ? 'bg-white/10 font-semibold'
                : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-rose-400 shrink-0" />
            <span>Requests</span>
          </button>
          <button
            onClick={() => handleNavigate('camps')}
            className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              currentTab === 'camps' ? 'bg-white/10 font-semibold' : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Tent className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-400 shrink-0" />
            <span>Camps</span>
          </button>
          <button
            onClick={() => handleNavigate('leaderboard')}
            className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              currentTab === 'leaderboard'
                ? 'bg-white/10 font-semibold'
                : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-yellow-400 shrink-0" />
            <span>Leaderboard</span>
          </button>
          <button
            onClick={() => handleNavigate('community')}
            className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
              currentTab === 'community' ? 'bg-white/10 font-semibold' : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Users className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-sky-400 shrink-0" />
            <span>Community</span>
          </button>

          {onOpenVerifyCert && (
            <button
              onClick={onOpenVerifyCert}
              className="px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 opacity-75 hover:opacity-100 hover:bg-white/5"
              title="Verify Certificate Authenticity"
              aria-label="Verify Certificate"
            >
              <BadgeCheck className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-emerald-400 shrink-0" />
              <span className="hidden xl:inline">Verify Cert</span>
            </button>
          )}

          {isStaff && (
            <button
              onClick={() => handleNavigate('admin')}
              className={`px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors flex items-center gap-1.5 ${
                currentTab === 'admin'
                  ? 'bg-red-600/20 border border-red-500/40 text-red-300 font-semibold'
                  : 'text-red-400 hover:bg-red-500/10'
              }`}
            >
              {authUser?.role === 'super_admin' ? (
                <Crown className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-amber-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-red-400 shrink-0" />
              )}
              <span>{authUser?.role === 'super_admin' ? 'Super Admin' : 'Admin Desk'}</span>
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={onOpenEmergencyModal}
            className="min-h-[40px] px-2.5 sm:px-3.5 py-2 rounded-xl theme-accent-gradient text-white font-semibold text-xs sm:text-sm shadow-md flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-opacity hover:opacity-95"
            aria-label="Post Emergency Blood Request"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span className="hidden xl:inline">Emergency Request</span>
            <span className="hidden sm:inline xl:hidden">Request</span>
            <span className="sm:hidden">SOS</span>
          </button>

          {onOpenQuickJump && (
            <button
              type="button"
              onClick={onOpenQuickJump}
              className="hidden sm:flex w-10 h-10 items-center justify-center rounded-xl border transition-colors hover:bg-white/5 shrink-0"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              title="Quick Jump Palette (Ctrl+K)"
              aria-label="Open Quick Jump Palette"
            >
              <Command className="w-4 h-4 text-neutral-300" />
            </button>
          )}

          <button
            onClick={onOpenNotifications}
            className="relative w-10 h-10 flex items-center justify-center rounded-xl border transition-colors hover:bg-white/5 shrink-0"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            title="Notification Center"
            aria-label="Open Notification Center"
          >
            <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full theme-accent-bg text-white text-[10px] font-bold flex items-center justify-center border-2 border-[#080B11] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {authUser ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleNavigate('profile')}
                className="flex items-center gap-2 p-1.5 sm:pr-2.5 rounded-xl border transition-colors hover:bg-white/5 min-h-[40px]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor:
                    currentTab === 'profile' || currentTab === 'dashboard'
                      ? 'var(--accent-primary)'
                      : 'var(--border-subtle)',
                }}
              >
                <img
                  src={
                    currentDonor?.avatarUrl ||
                    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80'
                  }
                  alt={authUser.fullName}
                  className="w-7 h-7 rounded-lg object-cover"
                />
                <div className="text-left hidden md:block">
                  <p className="text-xs font-semibold leading-tight truncate max-w-[90px]">
                    {authUser.fullName.split(' ')[0]}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-red-400">
                    {authUser.role === 'super_admin'
                      ? 'Super Admin'
                      : authUser.role === 'admin'
                      ? 'Admin'
                      : currentDonor?.bloodGroup || 'Donor'}
                  </p>
                </div>
              </button>
              <button
                onClick={onLogout}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border opacity-75 hover:opacity-100 transition-opacity"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="min-h-[40px] px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap hover:bg-white/5 transition-colors"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <LogIn className="w-4 h-4 text-red-400" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Slide-down Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden border-t px-4 py-3 space-y-1.5 max-h-[75vh] overflow-y-auto"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'home', label: 'Home', icon: Home, color: 'text-neutral-300' },
              { id: 'find_blood', label: 'Find Donors', icon: Search, color: 'text-red-400' },
              { id: 'blood_requests', label: 'Blood Requests', icon: ListChecks, color: 'text-rose-400' },
              { id: 'camps', label: 'Donation Camps', icon: Tent, color: 'text-amber-400' },
              { id: 'leaderboard', label: 'Leaderboard', icon: Trophy, color: 'text-yellow-400' },
              { id: 'community', label: 'Community', icon: Users, color: 'text-sky-400' },
              { id: 'dashboard', label: 'Donor Portal', icon: LayoutDashboard, color: 'text-emerald-400' },
              { id: 'profile', label: 'My Passport', icon: User, color: 'text-purple-400' },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-left text-xs font-semibold flex items-center gap-2 transition-colors ${
                    isActive
                      ? 'bg-red-600/15 border-red-500/40 text-white'
                      : 'border-white/10 text-neutral-300 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-1 flex flex-col gap-2">
            {onOpenQuickJump && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuickJump();
                }}
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/5 text-neutral-200 text-xs font-bold flex items-center justify-center gap-2"
              >
                <Command className="w-4 h-4 text-red-400" />
                <span>Quick Jump Palette</span>
              </button>
            )}

            {onOpenVerifyCert && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenVerifyCert();
                }}
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2"
              >
                <BadgeCheck className="w-4 h-4" />
                <span>Verify Certificate Authenticity</span>
              </button>
            )}

            {isStaff && (
              <button
                onClick={() => handleNavigate('admin')}
                className="min-h-[44px] w-full px-3.5 py-2.5 rounded-xl border border-red-500/40 bg-red-950/40 text-red-200 text-xs font-bold flex items-center justify-center gap-2"
              >
                {authUser?.role === 'super_admin' ? (
                  <Crown className="w-4 h-4 text-amber-400" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-red-400" />
                )}
                <span>
                  {authUser?.role === 'super_admin' ? 'Open Super Admin Studio' : 'Open Admin Desk'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
