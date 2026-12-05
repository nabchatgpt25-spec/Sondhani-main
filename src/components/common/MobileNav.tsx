import React from 'react';
import { Home, Search, ShieldAlert, Users, User, Trophy } from 'lucide-react';

interface MobileNavProps {
  currentTab?: string;
  setCurrentTab: (tab: string) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ currentTab = 'home', setCurrentTab }) => {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#080B11]/95 backdrop-blur-xl border-t border-white/10 px-2 py-1.5 pb-safe">
      <div className="flex items-center justify-around">
        <button
          onClick={() => setCurrentTab('home')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'home' ? 'text-red-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Home</span>
        </button>

        <button
          onClick={() => setCurrentTab('find_blood')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'find_blood' || currentTab === 'find-blood' ? 'text-red-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Donors</span>
        </button>

        <button
          onClick={() => setCurrentTab('emergency_requests')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'emergency_requests' ? 'text-red-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <div className="relative">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
          </div>
          <span className="text-[10px] font-medium mt-1 text-red-400">Requests</span>
        </button>

        <button
          onClick={() => setCurrentTab('community')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'community' ? 'text-red-400' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Feed</span>
        </button>

        <button
          onClick={() => setCurrentTab('profile')}
          className={`flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors ${
            currentTab === 'profile' || currentTab === 'dashboard'
              ? 'text-red-400'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-1">Profile</span>
        </button>
      </div>
    </nav>
  );
};
