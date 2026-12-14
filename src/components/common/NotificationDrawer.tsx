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
      className="fixed inset-0 z-50 flex justify-end bg-black/60 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Notifications"
    >
      <div className="w-full max-w-md h-full bg-[var(--bg-surface)] border-l border-[var(--border-subtle)] shadow-[var(--shadow-modal)] flex flex-col animate-drawer-in">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--accent-primary-soft)] border border-[var(--accent-primary)]/20 text-[var(--accent-primary)] dark:text-[#F4A5B5]">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-base text-[var(--text-primary)]">
                  Notifications
                </h3>
                {unreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-[var(--radius-xs)] bg-[var(--accent-primary)] text-white text-[10px] font-bold tabular-nums">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-xs text-[var(--text-muted)]">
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
              className="btn-tactile p-1.5 rounded-[var(--radius-sm)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-inset)]"
              aria-label="Close notifications"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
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
                className={`btn-tactile w-full text-left p-3.5 rounded-[var(--radius-card)] border transition-all cursor-pointer ${
                  item.isRead
                    ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] opacity-80 hover:opacity-100 hover:border-[var(--accent-primary)]/30'
                    : 'bg-[var(--bg-canvas)] border-[var(--accent-primary)]/40 shadow-[var(--shadow-xs)]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-[var(--radius-sm)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {item.title}
                      </h4>
                      <span className="text-[10px] text-[var(--text-muted)] tabular-nums shrink-0">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {item.message}
                    </p>
                    {!item.isRead && (
                      <span className="inline-block mt-2 text-[10px] font-semibold text-[var(--accent-primary)] dark:text-[#F4A5B5]">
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
