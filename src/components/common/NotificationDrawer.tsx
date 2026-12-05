import React from 'react';
import { X, CheckCheck, Bell, ShieldAlert, Award, FileCheck2, Users, Megaphone, ShieldCheck } from 'lucide-react';
import { InternalNotification } from '../../types';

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
  if (!isOpen) return null;

  const getIcon = (type: InternalNotification['type']) => {
    switch (type) {
      case 'emergency':
        return <ShieldAlert className="w-5 h-5 text-red-500" />;
      case 'donation_verified':
        return <CheckCheck className="w-5 h-5 text-emerald-400" />;
      case 'achievement':
        return <Award className="w-5 h-5 text-yellow-400" />;
      case 'certificate':
        return <FileCheck2 className="w-5 h-5 text-purple-400" />;
      case 'community':
        return <Users className="w-5 h-5 text-sky-400" />;
      case 'notice':
        return <Megaphone className="w-5 h-5 text-amber-400" />;
      case 'system':
        return <ShieldCheck className="w-5 h-5 text-emerald-400" />;
      default:
        return <Bell className="w-5 h-5 text-neutral-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md h-full bg-[#0A0D15] border-l border-white/10 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-red-950/40 border border-red-800/40 text-red-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Notifications</h3>
              <p className="text-xs text-neutral-400">SZMC alerts, verifications & achievements</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onMarkAllRead}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Mark all read
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <Bell className="w-10 h-10 text-neutral-600 mx-auto mb-3" />
              <p className="text-sm font-medium text-neutral-400">No notifications yet</p>
              <p className="text-xs text-neutral-500">You will be alerted when blood requests or verifications occur.</p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onMarkAsRead(item.id);
                  onSelectNotification(item);
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  item.isRead
                    ? 'bg-neutral-900/40 border-white/5 opacity-80 hover:opacity-100 hover:border-white/10'
                    : 'bg-neutral-900/90 border-red-500/30 shadow-lg shadow-red-950/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-neutral-800/80 border border-white/5 shrink-0 mt-0.5">
                    {getIcon(item.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="text-xs font-semibold text-white truncate">{item.title}</h4>
                      <span className="text-[10px] text-neutral-500 shrink-0">{item.timestamp}</span>
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed">{item.message}</p>
                    {!item.isRead && (
                      <span className="inline-block mt-2 text-[10px] font-semibold text-red-400">
                        • Tap to view
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
