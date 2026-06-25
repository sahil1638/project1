'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Package, Users, PackageCheck } from '@/components/icons';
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
      icon: PackageCheck,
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
    <div className="flex-1 p-6 md:p-8 space-y-6 w-full font-sans">
      {/* Tabs navigation */}
      <div className="flex border-b border-slate-100 space-x-6 overflow-x-auto" role="tablist" aria-label="Report sections">
        {reportTabs.map((tab) => {
          const isActive = pathname === tab.href;
          const TabIcon = tab.icon;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              role="tab"
              aria-selected={isActive}
              className={cn(
                'pb-4 text-sm font-semibold tracking-wide border-b-2 px-1 transition-colors duration-200 flex items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 rounded-t-md',
                isActive
                  ? 'border-indigo-600 text-indigo-600 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-800'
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
