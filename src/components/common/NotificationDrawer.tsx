import React, { useEffect } from 'react';
import {
  X,
  CheckCheck,
  Bell,
  ShieldAlert,
  Award,
  FileCheck2,
  Users,
  Megaphone,
  ShieldCheck,
} from 'lucide-react';
import { InternalNotification } from '../../types';
import { Button, EmptyState } from '../ui';
import { useModalScrollLock } from '../../hooks/useModalScrollLock';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications?: InternalNotification[];
  onMarkAllRead: () => void;
  onMarkAsRead: (id: string) => void;
  onSelectNotification: (notif: InternalNotification) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  onClose,
  notifications = [],
  onMarkAllRead,
  onMarkAsRead,
  onSelectNotification,
}) => {
  useModalScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const getIcon = (type: InternalNotification['type']) => {
    switch (type) {
      case 'emergency':
        return <ShieldAlert className="w-5 h-5 text-[var(--accent-secondary)]" />;
      case 'donation_verified':
        return <CheckCheck className="w-5 h-5 text-[var(--accent-sage-ink)]" />;
      case 'achievement':
        return <Award className="w-5 h-5 text-[var(--status-warning-text)]" />;
      case 'certificate':
        return <FileCheck2 className="w-5 h-5 text-[var(--accent-primary)] dark:text-[#F4A5B5]" />;
      case 'community':
        return <Users className="w-5 h-5 text-[var(--text-primary)]" />;
      case 'notice':
        return <Megaphone className="w-5 h-5 text-[var(--status-warning-text)]" />;
      case 'system':
        return <ShieldCheck className="w-5 h-5 text-[var(--accent-sage-ink)]" />;
      default:
        return <Bell className="w-5 h-5 text-[var(--text-muted)]" />;
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-[#190A0F]/40 dark:bg-black/65 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
    >
      <div className="relative w-full max-w-md h-full bg-[linear-gradient(155deg,rgba(255,255,255,0.9),rgba(255,244,247,0.8))] dark:bg-[linear-gradient(155deg,rgba(22,27,36,0.92),rgba(13,17,23,0.88))] backdrop-blur-2xl backdrop-saturate-[185%] border-l border-white/85 dark:border-white/15 shadow-[-24px_0_64px_-16px_rgba(121,26,53,0.28),inset_1px_0_1px_rgba(255,255,255,0.9)] dark:shadow-[-24px_0_64px_-12px_rgba(0,0,0,0.75)] flex flex-col animate-drawer-in">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/75 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-b from-[#EE2B44] to-[#981026] text-white flex items-center justify-center shadow-[0_8px_18px_-4px_rgba(185,28,44,0.45),inset_0_1px_1px_rgba(255,255,255,0.45)]">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-[#171E26] dark:text-white">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C81931] text-white text-[10px] font-bold tabular-nums shadow-xs">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3]">
                SZMC alerts, verifications &amp; achievements
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
                Mark all read
              </Button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile w-9 h-9 rounded-full bg-white/75 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 backdrop-blur-md border border-white/90 dark:border-white/15 flex items-center justify-center text-[#374151] dark:text-[#D4D8D5] hover:text-[#111827] dark:hover:text-white shadow-xs transition-all"
              aria-label="Close notifications"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-5 h-5" />}
              title="No notifications yet"
              description="You will be alerted when blood requests, donation verifications, or camp notices arrive."
            />
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onMarkAsRead(item.id);
                  onSelectNotification(item);
                }}
                className={`btn-tactile w-full text-left p-3.5 rounded-2xl border backdrop-blur-md transition-all cursor-pointer ${
                  item.isRead
                    ? 'bg-white/55 hover:bg-white/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] border-white/80 dark:border-white/10 opacity-85 hover:opacity-100'
                    : 'bg-white/85 hover:bg-white dark:bg-white/[0.1] border-white dark:border-[#F4A5B5]/35 shadow-[0_8px_22px_-8px_rgba(185,28,44,0.22),inset_0_1px_1px_rgba(255,255,255,0.95)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-white/80 dark:bg-white/10 border border-white/90 dark:border-white/10 shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="text-xs font-semibold text-[#171E26] dark:text-white truncate">
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-[#6B7280] dark:text-[#9BA6A3] tabular-nums shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B5563] dark:text-[#9BA6A3] leading-relaxed">
                      {item.message}
                    </p>
                    {!item.isRead && (
                      <span className="inline-block mt-2 text-[10px] font-semibold text-[#C81931] dark:text-[#F4A5B5]">
                        Tap to view
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
