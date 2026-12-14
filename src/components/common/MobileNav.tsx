import React from 'react';
import { Home, Search, ShieldAlert, Users, User } from 'lucide-react';

interface MobileNavProps {
  currentTab?: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab = 'home', setCurrentTab }) => {
  const isFindActive = currentTab === 'find_blood' || currentTab === 'find-blood';
  const isRequestsActive = currentTab === 'blood_requests' || currentTab === 'emergency_requests';
  const isProfileActive = currentTab === 'profile' || currentTab === 'dashboard';

  const baseItem =
    'min-h-[44px] min-w-[54px] flex flex-col items-center justify-center py-1 px-2 rounded-[var(--radius-sm)] transition-colors whitespace-nowrap shrink-0';

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[56px] bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] px-1.5 pb-safe"
    >
      <div className="h-full flex items-center justify-around">
        <button
          type="button"
          onClick={() => setCurrentTab('home')}
          aria-current={currentTab === 'home' ? 'page' : undefined}
          className={`${baseItem} ${
            currentTab === 'home'
              ? 'text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Home className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Home</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('find_blood')}
          aria-current={isFindActive ? 'page' : undefined}
          className={`${baseItem} ${
            isFindActive
              ? 'text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Search className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Donors</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('blood_requests')}
          aria-current={isRequestsActive ? 'page' : undefined}
          className={`${baseItem} ${
            isRequestsActive
              ? 'text-[var(--accent-secondary)] dark:text-[#F87171] font-semibold bg-[var(--accent-secondary-soft)]'
              : 'text-[var(--accent-secondary)] dark:text-[#F87171] font-medium'
          }`}
        >
          <ShieldAlert className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Requests</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('community')}
          aria-current={currentTab === 'community' ? 'page' : undefined}
          className={`${baseItem} ${
            currentTab === 'community'
              ? 'text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Users className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Feed</span>
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('profile')}
          aria-current={isProfileActive ? 'page' : undefined}
          className={`${baseItem} ${
            isProfileActive
              ? 'text-[var(--accent-primary)] dark:text-[#F4A5B5] font-semibold'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <User className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Profile</span>
        </button>
      </div>
    </nav>
  );
};
