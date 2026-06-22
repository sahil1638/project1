'use client';

import { useState, useEffect, useTransition } from 'react';
import { Bell, Check, Trash2, Clock, Info, ShieldAlert, FileText, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { markNotificationReadAction, markAllNotificationsReadAction } from '@/features/notifications/actions';
import { Button } from '@/components/ui/button';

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
}

export function NotificationBell({ initialNotifications, userId, userRole }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<NotificationRecord[]>(initialNotifications);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Realtime subscription setup
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel('realtime_notifications')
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
  }, [userId, userRole]);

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
        return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case 'new_order':
        return <FileText className="w-4 h-4 text-indigo-400" />;
      case 'order_status_change':
        return <Info className="w-4 h-4 text-sky-400" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="relative">
      {/* Bell Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all duration-200 focus:outline-none"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-slate-950 animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Glassmorphic Dropdown Panel */}
      {isOpen && (
        <>
          {/* Backdrop overlay to close */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

          <div className="absolute right-0 mt-2 w-80 max-w-sm rounded-2xl bg-slate-900/95 border border-slate-800 text-slate-100 shadow-2xl backdrop-blur-md z-50 overflow-hidden divide-y divide-slate-800 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Header */}
            <div className="p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Alerts & Updates ({unreadCount})
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold uppercase tracking-wider transition-colors duration-150"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* List */}
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-850/50">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 flex flex-col items-center justify-center space-y-2">
                  <Bell className="w-8 h-8 text-slate-700" />
                  <span>No unread notifications</span>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 flex items-start gap-3 hover:bg-slate-850/30 transition-colors duration-150 group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                      {getNotificationIcon(item.type)}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <p className="text-xs font-bold text-slate-200 leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        {item.message}
                      </p>
                      <span className="text-[9px] text-slate-500 block pt-1 flex items-center gap-1">
                        <Clock className="w-2.5 h-2.5" />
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
                      className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-white rounded transition-opacity duration-150"
                      title="Mark as read"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-2.5 text-center bg-slate-950/40">
              <span className="text-[10px] text-slate-500 font-medium">
                * Click bell to dismiss notification feed.
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
