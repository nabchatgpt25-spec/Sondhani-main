import React, { useState } from 'react';
import { Megaphone, AlertTriangle, Info, X, ChevronRight } from 'lucide-react';
import { Notice } from '../../types';

interface NoticeBannerProps {
  notices: Notice[];
  onOpenNotifications: () => void;
  isPopup?: boolean;
}

const SEVERITY_PRIORITY: Record<Notice['severity'], number> = {
  critical: 3,
  urgent: 2,
  info: 1,
};

export const NoticeBanner: React.FC<NoticeBannerProps> = ({
  notices,
  onOpenNotifications,
  isPopup = false,
}) => {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const now = Date.now();
  const visibleNotices = (notices || [])
    .filter((n) => {
      if (!n.isActive || !n.showBanner) return false;
      if (dismissedIds.includes(n.id)) return false;
      if (n.expiresAt) {
        const exp = new Date(n.expiresAt).getTime();
        if (!Number.isNaN(exp) && exp < now) return false;
      }
      return true;
    })
    .sort((a, b) => SEVERITY_PRIORITY[b.severity] - SEVERITY_PRIORITY[a.severity]);

  if (visibleNotices.length === 0) return null;

  const current = visibleNotices[activeIndex % visibleNotices.length];

  const toneClasses =
    current.severity === 'critical'
      ? 'bg-[var(--status-danger-bg)] border-[var(--status-danger-border)] text-[var(--status-danger-text)]'
      : current.severity === 'urgent'
      ? 'bg-[var(--status-warning-bg)] border-[var(--status-warning-border)] text-[var(--status-warning-text)]'
      : 'bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--text-primary)]';

  const labelText =
    current.severity === 'critical'
      ? 'CRITICAL NOTICE'
      : current.severity === 'urgent'
      ? 'URGENT NOTICE'
      : 'OFFICIAL NOTICE';

  const IconComp =
    current.severity === 'critical' || current.severity === 'urgent' ? AlertTriangle : Info;

  return (
    <div
      className={
        isPopup
          ? `max-w-5xl mx-auto w-full rounded-2xl border backdrop-blur-xl shadow-[0_14px_38px_-10px_rgba(15,23,42,0.2)] ${toneClasses}`
          : `w-full border-b ${toneClasses}`
      }
    >
      <div className={`${isPopup ? 'px-3.5 sm:px-5' : 'max-w-7xl mx-auto px-3 sm:px-6 lg:px-8'} py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-3 text-xs`}>
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <IconComp className="w-3.5 h-3.5 shrink-0 opacity-90" />
          <span className="font-mono font-semibold tracking-wider text-[10px] uppercase shrink-0 opacity-90 hidden sm:inline">
            {labelText}:
          </span>
          <p className="truncate font-medium">
            <strong className="font-semibold mr-1.5">{current.title}</strong>
            <span className="opacity-85 hidden sm:inline">— {current.message}</span>
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {visibleNotices.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => prev + 1)}
              className="px-2 py-1 rounded-[var(--radius-xs)] border border-current/20 text-[11px] font-mono font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors tabular-nums"
              title="Next notice"
            >
              {(activeIndex % visibleNotices.length) + 1}/{visibleNotices.length}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-[var(--radius-xs)] border border-current/20 text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            <Megaphone className="w-3 h-3" />
            <span className="hidden sm:inline">Details</span>
            <ChevronRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setDismissedIds((prev) => [...prev, current.id])}
            className="p-1 rounded-[var(--radius-xs)] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
