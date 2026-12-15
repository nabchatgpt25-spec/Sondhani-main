import React from 'react';
import { motion } from 'motion/react';
import { Home, Droplet, ShieldCheck, Users, UserRound } from 'lucide-react';

interface MobileNavProps {
  currentTab?: string;
  variant?: 'default' | 'atmospheric';
  setCurrentTab: (tab: string) => void;
  onOpenEmergencyModal?: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  currentTab = 'home',
  variant = 'default',
  setCurrentTab,
  onOpenEmergencyModal,
}) => {
  const isFindActive = currentTab === 'find_blood' || currentTab === 'find-blood';
  const isRequestsActive = currentTab === 'blood_requests' || currentTab === 'emergency_requests';
  const isProfileActive = currentTab === 'profile' || currentTab === 'dashboard';

  if (variant === 'atmospheric') {
    return (
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-2.5 left-3 right-3 z-40 pb-safe pointer-events-none"
      >
        <div className="pointer-events-auto relative max-w-md mx-auto h-[62px] rounded-full bg-[linear-gradient(135deg,rgba(255,255,255,0.88),rgba(255,244,247,0.72))] dark:bg-[linear-gradient(135deg,rgba(20,25,34,0.9),rgba(14,18,24,0.82))] backdrop-blur-2xl backdrop-saturate-[185%] border border-white/95 dark:border-white/15 shadow-[0_18px_40px_-10px_rgba(121,26,53,0.34),0_6px_16px_rgba(15,23,42,0.08),inset_0_1.5px_1.5px_rgba(255,255,255,0.98)] px-4 grid grid-cols-5 items-center">
          {/* Specular Top Rim Sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-95 dark:opacity-25"
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentTab('home')}
            aria-current={currentTab === 'home' ? 'page' : undefined}
            className={`relative min-h-[44px] flex flex-col items-center justify-center rounded-full transition-colors ${
              currentTab === 'home'
                ? 'text-[#B82143] dark:text-[#FF5A72] font-semibold'
                : 'text-[#374151] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <Home className="w-[19px] h-[19px] stroke-[1.9]" />
            <span className="text-[10.5px] mt-1 leading-none font-medium">Home</span>
            {currentTab === 'home' && (
              <span className="absolute bottom-0.5 w-8 h-[2.5px] rounded-full bg-[#B82143] shadow-[0_0_8px_rgba(184,33,67,0.6)]" />
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentTab('find_blood')}
            aria-current={isFindActive ? 'page' : undefined}
            className={`relative min-h-[44px] flex flex-col items-center justify-center rounded-full transition-colors ${
              isFindActive
                ? 'text-[#B82143] dark:text-[#FF5A72] font-semibold'
                : 'text-[#374151] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            {isFindActive && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1 inset-y-1 rounded-full bg-[#F8E9ED]/65 dark:bg-[#B82143]/15 blur-xs -z-10"
              />
            )}
            <Users className="w-[19px] h-[19px] stroke-[2.1]" />
            <span className="text-[10.5px] mt-1 leading-none font-semibold">Donors</span>
            {isFindActive && (
              <motion.span
                layoutId="atmospheric-mobile-dock-bar"
                className="absolute bottom-0.5 w-9 h-[2.5px] rounded-full bg-gradient-to-r from-[#E11D48] via-[#B82143] to-[#791A35] shadow-[0_0_10px_rgba(200,30,55,0.65)]"
              />
            )}
          </motion.button>

          {/* Center Elevated 3D Glossy Crimson Blood Droplet FAB */}
          <div className="flex items-center justify-center">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={onOpenEmergencyModal}
              aria-label="Post Emergency Blood Request"
              className="relative -mt-6 w-[58px] h-[58px] rounded-full bg-[linear-gradient(145deg,rgba(255,255,255,0.96),rgba(255,235,240,0.85))] dark:bg-[#1B222D] p-[5px] border border-white dark:border-white/20 shadow-[0_14px_30px_-4px_rgba(185,28,44,0.55),0_0_20px_rgba(255,255,255,0.75)] flex items-center justify-center"
            >
              <span
                aria-hidden="true"
                className="sdn-ring-pulse pointer-events-none absolute inset-0 rounded-full border-2 border-[#E11D48]/35"
              />
              <span className="w-full h-full rounded-full bg-[radial-gradient(circle_at_32%_28%,#FF6B7B_0%,#D41932_48%,#880E20_100%)] flex items-center justify-center shadow-[inset_0_2.5px_5px_rgba(255,255,255,0.52),inset_0_-3px_6px_rgba(70,5,15,0.5)]">
                <Droplet className="w-[21px] h-[21px] text-white fill-white drop-shadow-[0_2px_4px_rgba(70,5,15,0.45)]" />
              </span>
            </motion.button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentTab('blood_requests')}
            aria-current={isRequestsActive ? 'page' : undefined}
            className={`relative min-h-[44px] flex flex-col items-center justify-center rounded-full transition-colors ${
              isRequestsActive
                ? 'text-[#B82143] dark:text-[#FF5A72] font-semibold'
                : 'text-[#374151] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-[19px] h-[19px] stroke-[1.9]" />
            <span className="text-[10.5px] mt-1 leading-none font-medium">Requests</span>
            {isRequestsActive && (
              <span className="absolute bottom-0.5 w-8 h-[2.5px] rounded-full bg-[#B82143] shadow-[0_0_8px_rgba(184,33,67,0.6)]" />
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setCurrentTab('profile')}
            aria-current={isProfileActive ? 'page' : undefined}
            className={`relative min-h-[44px] flex flex-col items-center justify-center rounded-full transition-colors ${
              isProfileActive
                ? 'text-[#B82143] dark:text-[#FF5A72] font-semibold'
                : 'text-[#374151] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            <UserRound className="w-[19px] h-[19px] stroke-[1.9]" />
            <span className="text-[10.5px] mt-1 leading-none font-medium">Profile</span>
            {isProfileActive && (
              <span className="absolute bottom-0.5 w-8 h-[2.5px] rounded-full bg-[#B82143] shadow-[0_0_8px_rgba(184,33,67,0.6)]" />
            )}
          </motion.button>
        </div>
      </nav>
    );
  }

  const baseItem =
    'relative min-h-[44px] min-w-[48px] flex flex-col items-center justify-center py-1 px-1.5 rounded-full transition-colors whitespace-nowrap shrink-0';

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-2.5 left-3 right-3 z-40 pb-safe pointer-events-none"
    >
      <div className="pointer-events-auto max-w-md mx-auto h-[58px] rounded-full bg-white/85 dark:bg-[#141922]/90 backdrop-blur-2xl border border-white/95 dark:border-white/15 shadow-[0_14px_34px_-10px_rgba(120,20,40,0.24),0_4px_12px_rgba(15,23,42,0.08)] px-3 flex items-center justify-around">
        <button
          type="button"
          onClick={() => setCurrentTab('home')}
          aria-current={currentTab === 'home' ? 'page' : undefined}
          className={`${baseItem} ${
            currentTab === 'home'
              ? 'text-[#C81E37] dark:text-[#FF5A72] font-semibold'
              : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <Home className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Home</span>
          {currentTab === 'home' && (
            <span className="absolute bottom-0.5 inset-x-2 h-[2px] rounded-full bg-[#C81E37]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('find_blood')}
          aria-current={isFindActive ? 'page' : undefined}
          className={`${baseItem} ${
            isFindActive
              ? 'text-[#C81E37] dark:text-[#FF5A72] font-semibold'
              : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <Users className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Donors</span>
          {isFindActive && (
            <span className="absolute bottom-0.5 inset-x-2 h-[2px] rounded-full bg-[#C81E37]" />
          )}
        </button>

        {onOpenEmergencyModal && (
          <button
            type="button"
            onClick={onOpenEmergencyModal}
            aria-label="Post Emergency Blood Request"
            className="-mt-6 w-12 h-12 rounded-full bg-white/95 dark:bg-[#1B222D] p-1 shadow-[0_10px_24px_-6px_rgba(185,28,44,0.55)] border border-white transition-transform active:scale-95 shrink-0"
          >
            <span className="w-full h-full rounded-full bg-gradient-to-b from-[#EF4444] via-[#C81E37] to-[#880E20] flex items-center justify-center shadow-[inset_0_2px_4px_rgba(255,255,255,0.45)]">
              <Droplet className="w-4 h-4 text-white fill-white" />
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setCurrentTab('blood_requests')}
          aria-current={isRequestsActive ? 'page' : undefined}
          className={`${baseItem} ${
            isRequestsActive
              ? 'text-[#C81E37] dark:text-[#FF5A72] font-semibold'
              : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <ShieldCheck className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Requests</span>
          {isRequestsActive && (
            <span className="absolute bottom-0.5 inset-x-2 h-[2px] rounded-full bg-[#C81E37]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('community')}
          aria-current={currentTab === 'community' ? 'page' : undefined}
          className={`${baseItem} ${
            currentTab === 'community'
              ? 'text-[#C81E37] dark:text-[#FF5A72] font-semibold'
              : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <Users className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Feed</span>
          {currentTab === 'community' && (
            <span className="absolute bottom-0.5 inset-x-2 h-[2px] rounded-full bg-[#C81E37]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setCurrentTab('profile')}
          aria-current={isProfileActive ? 'page' : undefined}
          className={`${baseItem} ${
            isProfileActive
              ? 'text-[#C81E37] dark:text-[#FF5A72] font-semibold'
              : 'text-[#4B5563] dark:text-[#9BA6A3] hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          <UserRound className="w-[18px] h-[18px]" />
          <span className="text-[10px] mt-0.5 leading-none">Profile</span>
          {isProfileActive && (
            <span className="absolute bottom-0.5 inset-x-2 h-[2px] rounded-full bg-[#C81E37]" />
          )}
        </button>
      </div>
    </nav>
  );
};
