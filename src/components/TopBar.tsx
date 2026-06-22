'use client';

import { NotificationBell } from './NotificationBell';
import { ChevronRight, Home } from 'lucide-react';
import Link from 'next/link';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface TopBarProps {
  title: string;
  breadcrumbs?: BreadcrumbItem[];
  unreadNotifications?: number;
}

export function TopBar({ title, breadcrumbs, unreadNotifications = 0 }: TopBarProps) {
  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/65 backdrop-blur-md px-8 flex items-center justify-between text-white sticky top-0 z-40">
      {/* Title & Breadcrumbs */}
      <div className="flex flex-col">
        {/* Breadcrumb timeline */}
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
            <Link href="/" className="hover:text-slate-300 transition-colors">
              <Home className="w-3.5 h-3.5" />
            </Link>
            {breadcrumbs.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <ChevronRight className="w-3 h-3 text-slate-700" />
                {item.href ? (
                  <Link href={item.href} className="hover:text-slate-300 transition-colors">
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-slate-400 font-medium">{item.label}</span>
                )}
              </div>
            ))}
          </nav>
        )}
        <h1 className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-200">
          {title}
        </h1>
      </div>

      {/* Action Utilities (Notifications, profile, etc.) */}
      <div className="flex items-center gap-4">
        <NotificationBell unreadCount={unreadNotifications} />
      </div>
    </header>
  );
}
