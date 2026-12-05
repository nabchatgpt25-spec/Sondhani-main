import React from 'react';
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
} from 'lucide-react';
import { AuthUser, Donor, InternalNotification, SiteSettings } from '../../types';
import { DEFAULT_SITE_SETTINGS } from '../../data/mockData';

interface NavbarProps {
  currentTab?: string;
  setCurrentTab: (tab: string) => void;
  currentDonor?: Donor;
  authUser: AuthUser | null;
  notifications?: InternalNotification[];
  siteSettings?: SiteSettings;
  onOpenNotifications: () => void;
  onOpenEmergencyModal: () => void;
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
  onOpenAuth,
  onLogout,
}) => {
  const unreadCount = (notifications || []).filter((n) => !n?.isRead).length;
  const isStaff = authUser?.role === 'admin' || authUser?.role === 'super_admin';

  return (
    <header
      className="sticky top-0 z-40 w-full border-b backdrop-blur-xl"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 88%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-3">
        {/* Brand */}
        <div
          onClick={() => setCurrentTab('home')}
          className="flex items-center gap-3 cursor-pointer select-none group min-w-0"
        >
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl theme-accent-gradient flex items-center justify-center shadow-md border border-white/15 shrink-0">
            <Droplet className="w-5 h-5 text-white fill-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-base sm:text-lg tracking-wider truncate">
                {siteSettings.brandName}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-red-500/15 text-red-400 border border-red-500/25 shrink-0">
                {siteSettings.brandSubtext}
              </span>
            </div>
            <p className="text-[10px] opacity-65 font-medium tracking-tight hidden sm:block truncate">
              Shaheed Ziaur Rahman Medical College, Bogura
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1">
          <button
            onClick={() => setCurrentTab('home')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              currentTab === 'home' ? 'bg-white/10 font-semibold' : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setCurrentTab('find_blood')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              currentTab === 'find_blood' || currentTab === 'find-blood'
                ? 'bg-white/10 font-semibold'
                : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Search className="w-4 h-4 text-red-400" />
            <span>Find Blood</span>
          </button>
          <button
            onClick={() => setCurrentTab('camps')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              currentTab === 'camps' ? 'bg-white/10 font-semibold' : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Tent className="w-4 h-4 text-amber-400" />
            <span>Camps</span>
          </button>
          <button
            onClick={() => setCurrentTab('leaderboard')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              currentTab === 'leaderboard'
                ? 'bg-white/10 font-semibold'
                : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span>Leaderboard</span>
          </button>
          <button
            onClick={() => setCurrentTab('community')}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              currentTab === 'community' ? 'bg-white/10 font-semibold' : 'opacity-75 hover:opacity-100 hover:bg-white/5'
            }`}
          >
            <Users className="w-4 h-4 text-sky-400" />
            <span>Community</span>
          </button>

          {isStaff && (
            <button
              onClick={() => setCurrentTab('admin')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                currentTab === 'admin'
                  ? 'bg-red-600/20 border border-red-500/40 text-red-300 font-semibold'
                  : 'text-red-400 hover:bg-red-500/10'
              }`}
            >
              {authUser?.role === 'super_admin' ? (
                <Crown className="w-4 h-4 text-amber-400" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-red-400" />
              )}
              <span>{authUser?.role === 'super_admin' ? 'Super Admin' : 'Admin Desk'}</span>
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenEmergencyModal}
            className="px-3 sm:px-3.5 py-2 rounded-xl theme-accent-gradient text-white font-semibold text-xs sm:text-sm shadow-md flex items-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-95"
          >
            <ShieldAlert className="w-4 h-4" />
            <span className="hidden sm:inline">Emergency Request</span>
            <span className="sm:hidden">Request</span>
          </button>

          <button
            onClick={onOpenNotifications}
            className="relative p-2.5 rounded-xl border transition-colors hover:bg-white/5"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            title="Notification Center"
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
                onClick={() => setCurrentTab('profile')}
                className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl border transition-colors hover:bg-white/5"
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
                className="p-2 rounded-xl border opacity-75 hover:opacity-100 transition-opacity"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap hover:bg-white/5 transition-colors"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
            >
              <LogIn className="w-4 h-4 text-red-400" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
