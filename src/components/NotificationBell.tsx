'use client';

import { useState, useEffect, useId, useTransition } from 'react';
import { Bell, Check, Clock, Info, FileText, CheckCircle, X } from '@/components/icons';
import { createClient } from '@/lib/supabase/client';
import { markNotificationReadAction, markAllNotificationsReadAction } from '@/features/notifications/actions';

interface NotificationRecord {
  id: string;
  user_id: string | null;
  type: string;
  title: string;
  message: string;
  reference_id: string | null;
  is_read: boolean;
  created_at: string;
}

interface NotificationBellProps {
  initialNotifications: NotificationRecord[];
  userId: string;
  userRole: 'admin' | 'salesperson' | 'customer';
  compact?: boolean;
}

export function NotificationBell({ initialNotifications, userId, userRole, compact = false }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<NotificationRecord[]>(initialNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const channelId = useId().replace(/\W/g, '');
  const [, startTransition] = useTransition();

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Realtime subscription setup
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`realtime_notifications_${userId}_${channelId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
        },
        (payload) => {
          const newRecord = payload.new as NotificationRecord;

          // Filter rules:
          // 1. If notification is for everyone (user_id is null) and current user is internal staff (admin/salesperson)
          // 2. If notification is specifically for this user (user_id matches userId)
          const isForThisUser = newRecord.user_id === userId;
          const isForInternalStaff = newRecord.user_id === null && (userRole === 'admin' || userRole === 'salesperson');

          if (isForThisUser || isForInternalStaff) {
            setNotifications(prev => [newRecord, ...prev]);

            // Optional: Play a subtle notification sound or show tab title alert
            if ('vibrate' in navigator) {
              navigator.vibrate(100);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [channelId, userId, userRole]);

  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    startTransition(async () => {
      await markNotificationReadAction(id);
    });
  };

  const handleMarkAllRead = () => {
    setNotifications([]);
    startTransition(async () => {
      await markAllNotificationsReadAction();
    });
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'profile_approved':
        return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case 'new_order':
        return <FileText className="w-4 h-4 text-indigo-600" />;
      case 'order_status_change':
        return <Info className="w-4 h-4 text-sky-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className={compact ? 'relative' : 'relative w-full'}>
      {/* Bell Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        data-tooltip="Notifications"
        aria-label="Notifications"
        className={`relative rounded-xl text-muted-foreground hover:text-foreground hover:bg-slate-100/80 transition-all duration-200 focus:outline-none cursor-pointer ${
          compact ? 'h-10 w-10 flex items-center justify-center' : 'h-10 w-full px-4 flex items-center justify-start gap-3 text-sm font-medium'
        }`}
      >
        <Bell className="w-5 h-5" />
        {!compact && <span>Notifications</span>}
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Glassmorphic Dropdown Panel */}
      {isOpen && (
        <>
          {/* Backdrop overlay to close */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl bg-white border border-border text-foreground shadow-[0_12px_40px_rgba(0,0,0,0.08)] backdrop-blur-md z-50 overflow-hidden divide-y divide-slate-100 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Header */}
            <div className="p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Alerts & Updates ({unreadCount})
              </span>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[10px] text-indigo-600 hover:text-indigo-500 font-semibold uppercase tracking-wider transition-colors duration-150 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                  data-tooltip="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center space-y-2">
                  <Bell className="w-8 h-8 text-slate-300" />
                  <span>No unread notifications</span>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 flex items-start gap-3 hover:bg-slate-50/60 transition-colors duration-150 group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-200/60 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {getNotificationIcon(item.type)}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <p className="text-xs font-bold text-slate-800 leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-slate-500 leading-normal">
                        {item.message}
                      </p>
                      <span className="text-[9px] text-slate-400 block pt-1 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5 text-slate-300" />
                        {new Date(item.created_at).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <button
                      onClick={() => handleMarkRead(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-slate-700 rounded transition-opacity duration-150 cursor-pointer"
                      data-tooltip="Mark Read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

          </div>
        </>
      )}
    </div>
  );
}
