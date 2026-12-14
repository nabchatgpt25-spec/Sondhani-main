import React from 'react';
import { ShieldAlert, Clock, MapPin, Droplet, ArrowRight } from 'lucide-react';
import { BloodRequest } from '../../types';

interface EmergencyBannerProps {
  urgentRequest: BloodRequest | undefined;
  onRespond: (request: BloodRequest) => void;
  onViewAll: () => void;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  urgentRequest,
  onRespond,
  onViewAll,
}) => {
  if (!urgentRequest) return null;

  return (
    <div className="w-full bg-gradient-to-r from-red-50 via-rose-50 to-white dark:from-red-950/80 dark:via-red-900/50 dark:to-neutral-900 border-y border-red-200 dark:border-red-500/40 py-2.5 sm:py-3.5 px-3 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-500/10 via-transparent to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-red-400/10 to-transparent pointer-events-none animate-ekg-sweep" />
      
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 md:gap-4 relative">
        {/* Left: Urgent indicator & details */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 w-full md:w-auto min-w-0">
          <div className="relative shrink-0">
            <span className="absolute inset-0 rounded-xl border border-red-400/60 animate-ring-pulse pointer-events-none" />
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-red-600/90 border border-red-400/40 flex items-center justify-center shadow-lg shadow-red-600/30 relative">
              <ShieldAlert className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-red-600 text-white shadow-sm">
                CRITICAL EMERGENCY
              </span>
              <span className="text-xs font-bold text-red-700 dark:text-red-300">
                {urgentRequest.bloodGroup} BLOOD REQUIRED
              </span>
              <span className="text-xs text-slate-600 dark:text-neutral-400 hidden sm:inline">• {urgentRequest.unitsRequired} Units Required</span>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-slate-700 dark:text-neutral-300 mt-1 flex-wrap">
              <span className="flex items-center gap-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                <span className="truncate">{urgentRequest.hospitalLocation}</span>
              </span>
              <span className="flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold shrink-0">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{urgentRequest.requiredTime}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={() => onRespond(urgentRequest)}
            className="btn-tactile min-h-[38px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 dark:bg-white dark:text-red-700 dark:hover:bg-neutral-100 font-bold text-xs shadow-md shadow-red-600/20 dark:shadow-black/40 flex items-center gap-1.5 shrink-0"
          >
            <Droplet className="w-4 h-4 fill-current" />
            <span>RESPOND NOW</span>
          </button>
          <button
            onClick={onViewAll}
            className="group btn-tactile min-h-[38px] px-3 py-1.5 sm:py-2 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-slate-800 dark:bg-neutral-900/80 dark:hover:bg-neutral-800 dark:border-white/10 text-xs dark:text-neutral-300 dark:hover:text-white flex items-center gap-1 shrink-0"
          >
            <span>All Requests</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
