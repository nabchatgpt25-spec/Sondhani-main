import React from 'react';
import { Home, Search, ShieldAlert, Users, User } from 'lucide-react';

interface MobileNavProps {
  currentTab?: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab = 'home', setCurrentTab }) => {
  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl border-t px-1.5 py-1 pb-safe"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 95%, transparent)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-muted)',
      }}
    >
      <div className="flex items-center justify-around">
        <button
          onClick={() => setCurrentTab('home')}
          className={`min-h-[44px] min-w-[52px] flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'home' ? 'text-red-500 font-semibold' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Home</span>
        </button>

        <button
          onClick={() => setCurrentTab('find_blood')}
          className={`min-h-[44px] min-w-[52px] flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'find_blood' || currentTab === 'find-blood'
              ? 'text-red-500 font-semibold'
              : 'opacity-80 hover:opacity-100'
          }`}
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Donors</span>
        </button>

        <button
          onClick={() => setCurrentTab('blood_requests')}
          className={`min-h-[44px] min-w-[52px] flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'blood_requests' || currentTab === 'emergency_requests'
              ? 'text-red-500 font-semibold'
              : 'opacity-85 hover:opacity-100'
          }`}
        >
          <div className="relative">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
          </div>
          <span className="text-[10px] font-medium mt-0.5 text-red-500">Requests</span>
        </button>

        <button
          onClick={() => setCurrentTab('community')}
          className={`min-h-[44px] min-w-[52px] flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'community' ? 'text-red-500 font-semibold' : 'opacity-80 hover:opacity-100'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Feed</span>
        </button>

        <button
          onClick={() => setCurrentTab('profile')}
          className={`min-h-[44px] min-w-[52px] flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'profile' || currentTab === 'dashboard'
              ? 'text-red-500 font-semibold'
              : 'opacity-80 hover:opacity-100'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Profile</span>
        </button>
      </div>
    </nav>
  );
};
