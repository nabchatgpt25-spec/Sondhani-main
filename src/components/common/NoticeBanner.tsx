import React, { useState } from 'react';
import { Megaphone, AlertTriangle, Info, X, ChevronRight } from 'lucide-react';
import { Notice } from '../../types';

interface NoticeBannerProps {
  notices: Notice[];
  onOpenNotifications: () => void;
}

const SEVERITY_PRIORITY: Record<Notice['severity'], number> = {
  critical: 3,
  urgent: 2,
  info: 1,
};

export const NoticeBanner: React.FC<NoticeBannerProps> = ({ notices, onOpenNotifications }) => {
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
      ? 'bg-red-50 border-red-200 text-red-950 dark:bg-red-950/90 dark:border-red-500/40 dark:text-red-100'
      : current.severity === 'urgent'
      ? 'bg-amber-50 border-amber-200 text-amber-950 dark:bg-amber-950/90 dark:border-amber-500/40 dark:text-amber-100'
      : 'bg-sky-50 border-sky-200 text-slate-800 dark:bg-slate-900/95 dark:border-sky-500/30 dark:text-slate-100';

  const labelText =
    current.severity === 'critical'
      ? 'CRITICAL NOTICE'
      : current.severity === 'urgent'
      ? 'URGENT NOTICE'
      : 'OFFICIAL NOTICE';

  const IconComp =
    current.severity === 'critical' || current.severity === 'urgent' ? AlertTriangle : Info;

  return (
    <div className={`w-full border-b ${toneClasses}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <IconComp className="w-4 h-4 shrink-0 opacity-90" />
          <span className="font-bold tracking-wider text-[10px] uppercase shrink-0 opacity-90 hidden sm:inline">
            {labelText}:
          </span>
          <p className="truncate font-medium">
            <strong className="font-semibold mr-1.5">{current.title}</strong>
            <span className="opacity-85 hidden sm:inline">— {current.message}</span>
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {visibleNotices.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => prev + 1)}
              className="px-2 py-1 rounded border border-slate-300 dark:border-white/15 text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
              title="Next notice"
            >
              {(activeIndex % visibleNotices.length) + 1}/{visibleNotices.length}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-300 dark:border-white/15 text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <Megaphone className="w-3 h-3" />
            <span className="hidden sm:inline">Details</span>
            <ChevronRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setDismissedIds((prev) => [...prev, current.id])}
            className="p-1.5 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label="Dismiss notice"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
