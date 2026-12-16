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

          {/* Center Elevated 3D Emergency Blood Request Beacon */}
          <div className="flex items-center justify-center">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              onClick={onOpenEmergencyModal}
              aria-label="Post Emergency Blood Request (SOS)"
              className="relative -mt-4 flex flex-col items-center justify-end pb-0.5 focus:outline-none"
            >
              {/* Orb + Radar Beacons + SOS Tag */}
              <span className="relative flex items-center justify-center w-[54px] h-[54px] rounded-full bg-[linear-gradient(145deg,rgba(255,255,255,0.98),rgba(255,232,238,0.9))] dark:bg-[#1B222D] p-[4px] border border-white dark:border-white/25 shadow-[0_12px_28px_-4px_rgba(185,28,44,0.62),0_0_20px_rgba(244,63,94,0.34)]">
                {/* Outer Concentric Heartbeat Radar Ripples */}
                <span
                  aria-hidden="true"
                  className="sdn-ring-pulse pointer-events-none absolute -inset-1 rounded-full border-2 border-[#E11D48]/50"
                />
                <span
                  aria-hidden="true"
                  className="sdn-ring-pulse pointer-events-none absolute -inset-2 rounded-full border border-[#FB7185]/40"
                  style={{ animationDelay: '0.85s' }}
                />

                {/* Glossy 3D Crimson Core */}
                <span className="relative w-full h-full rounded-full bg-[radial-gradient(circle_at_32%_26%,#FF7A8B_0%,#E11D48_46%,#880E20_100%)] flex items-center justify-center shadow-[inset_0_2.5px_5px_rgba(255,255,255,0.58),inset_0_-3px_6px_rgba(70,5,15,0.55)] overflow-hidden">
                  {/* Rotating Light Rim Glint */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/40"
                  />
                  {/* Blood Droplet + Medical Cross + Animated ECG Pulse */}
                  <svg
                    viewBox="0 0 32 32"
                    aria-hidden="true"
                    className="w-[24px] h-[24px] -mt-0.5 drop-shadow-[0_2px_4px_rgba(70,5,15,0.45)]"
                  >
                    <path
                      d="M16 3.5 C16 3.5 6.8 14.3 6.8 20.4 C6.8 25.5 10.9 29 16 29 C21.1 29 25.2 25.5 25.2 20.4 C25.2 14.3 16 3.5 16 3.5 Z"
                      fill="#FFFFFF"
                    />
                    {/* Crisp Medical Cross inside Upper Drop */}
                    <path
                      d="M16 12.6 V16.4 M14.1 14.5 H17.9"
                      stroke="#C81931"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                    {/* Base ECG Line inside Lower Drop */}
                    <path
                      d="M9.6 21.8 H12.6 L14.1 19 L16 24.4 L17.8 20.1 L19.1 21.8 H22.4"
                      fill="none"
                      stroke="#F4A5B5"
                      strokeWidth="1.45"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Animated Live ECG Sweep */}
                    <motion.path
                      d="M9.6 21.8 H12.6 L14.1 19 L16 24.4 L17.8 20.1 L19.1 21.8 H22.4"
                      fill="none"
                      stroke="#B91C32"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="10 22"
                      animate={{ strokeDashoffset: [32, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    />
                  </svg>
                </span>

                {/* Frosted Overlapping SOS Alert Pill */}
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-1.5 py-[1.5px] rounded-full bg-white dark:bg-[#151A22] border border-[#FECDD3] dark:border-[#FB7185]/40 shadow-[0_3px_8px_rgba(136,14,32,0.35)] inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E11D48] animate-breathing-dot shrink-0" />
                  <span className="text-[8px] leading-none font-black tracking-[0.12em] uppercase text-[#B91C32] dark:text-[#FF758F]">
                    SOS
                  </span>
                </span>
              </span>

              {/* Clear Action Caption Aligned with Dock Tabs */}
              <span className="mt-2 text-[9.5px] font-bold tracking-[-0.01em] leading-none text-[#B82143] dark:text-[#FF758F] whitespace-nowrap">
                Need Blood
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
