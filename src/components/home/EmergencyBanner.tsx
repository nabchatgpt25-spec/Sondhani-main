import React from 'react';
import { ShieldAlert, Clock, MapPin, Droplet, ArrowRight, X } from 'lucide-react';
import { BloodRequest } from '../../types';
import { Button } from '../ui';

interface EmergencyBannerProps {
  urgentRequest: BloodRequest | undefined;
  onRespond: (request: BloodRequest) => void;
  onViewAll: () => void;
  isPopup?: boolean;
  onDismiss?: () => void;
}

export const EmergencyBanner: React.FC<EmergencyBannerProps> = ({
  urgentRequest,
  onRespond,
  onViewAll,
  isPopup = false,
  onDismiss,
}) => {
  if (!urgentRequest) return null;

  return (
    <div
      className={
        isPopup
          ? 'max-w-5xl mx-auto w-full rounded-2xl bg-[var(--status-danger-bg)]/95 backdrop-blur-xl border border-[var(--status-danger-border)] py-2.5 sm:py-3 px-3.5 sm:px-5 shadow-[0_18px_46px_-12px_rgba(136,14,32,0.34)]'
          : 'w-full bg-[var(--status-danger-bg)] border-y border-[var(--status-danger-border)] py-2.5 sm:py-3 px-3 sm:px-6'
      }
    >
      <div className={`${isPopup ? '' : 'max-w-7xl mx-auto '}flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 md:gap-4`}>
        {/* Left: Urgent indicator & details */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 w-full md:w-auto min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[var(--radius-card)] bg-[var(--accent-secondary)] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent-secondary)] text-white">
                CRITICAL
              </span>
              <span className="text-xs sm:text-[13px] font-bold text-[var(--status-danger-text)]">
                {urgentRequest.bloodGroup} Blood Required
              </span>
              <span className="text-xs text-[var(--text-muted)] hidden sm:inline tabular-nums">
                · {urgentRequest.unitsRequired} {urgentRequest.unitsRequired === 1 ? 'Unit' : 'Units'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-[var(--text-muted)] mt-0.5 flex-wrap">
              <span className="flex items-center gap-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-secondary)] shrink-0" />
                <span className="truncate font-medium text-[var(--text-primary)]">
                  {urgentRequest.hospitalLocation}
                </span>
              </span>
              <span className="flex items-center gap-1 text-[var(--status-warning-text)] font-semibold shrink-0 tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{urgentRequest.requiredTime}</span>
              </span>
            </div>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="md:hidden p-1.5 rounded-lg text-[var(--status-danger-text)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
              aria-label="Dismiss emergency notification"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
          <Button
            variant="crimson"
            size="sm"
            onClick={() => onRespond(urgentRequest)}
            leftIcon={<Droplet className="w-3.5 h-3.5 fill-current" />}
          >
            Respond Now
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onViewAll}
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            className="bg-[var(--bg-surface)]"
          >
            All Requests
          </Button>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="hidden md:inline-flex p-1.5 rounded-lg text-[var(--status-danger-text)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
              aria-label="Dismiss emergency notification"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
