'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileSpreadsheet, Package, Users, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReportsLayoutProps {
  children: React.ReactNode;
}

export default function ReportsLayout({ children }: ReportsLayoutProps) {
  const pathname = usePathname();

  const reportTabs = [
    {
      title: 'Orders Report',
      href: '/admin/reports/orders',
      icon: FileSpreadsheet,
    },
    {
      title: 'Products Catalog',
      href: '/admin/reports/products',
      icon: Package,
    },
    {
      title: 'Customers Report',
      href: '/admin/reports/customers',
      icon: Users,
    },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 via-white to-teal-200 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" />
            <span>Operational Reports Center</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Export system-wide analytics, filter custom periods, and stream high-volume CSV backups directly.
          </p>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-slate-800 space-x-6 overflow-x-auto">
        {reportTabs.map((tab) => {
          const isActive = pathname === tab.href;
          const TabIcon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'pb-4 text-sm font-semibold tracking-wide border-b-2 px-1 transition-all duration-200 flex items-center gap-2 whitespace-nowrap',
                isActive
                  ? 'border-indigo-500 text-indigo-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              )}
            >
              <TabIcon className="w-4 h-4" />
              <span>{tab.title}</span>
            </Link>
          );
        })}
      </div>

      {/* Report views */}
      <div className="pt-2">{children}</div>
    </div>
  );
}
