'use client';

import { useMemo, ComponentType } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Building,
  Database,
  FileCheck2,
  FileSpreadsheet,
  FolderDot,
  Layers,
  LayoutDashboard,
  Package,
  PackageCheck,
  ShoppingCart,
  Users,
} from '@/components/icons';
import { NotificationBell } from '@/components/NotificationBell';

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

type PageTitleInfo = {
  title: string;
  titleClass: string;
  icon?: ComponentType<any>;
  iconClass?: string;
  backHref?: string;
};

interface TopBarProps {
  userRole: 'admin' | 'salesperson' | 'customer';
  userId: string;
  initialNotifications?: NotificationRecord[];
}


const defaultTitleClass = 'text-2xl font-bold tracking-tight text-slate-850 flex items-center gap-2.5 font-heading';

const titleMap: Record<string, PageTitleInfo> = {
  '/admin/dashboard': {
    title: 'Dashboard',
    icon: LayoutDashboard,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/orders': {
    title: 'Order Fulfillment Center',
    icon: PackageCheck,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/stock': {
    title: 'Stock Management',
    icon: Layers,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/products': {
    title: 'Product Catalog',
    icon: Database,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/customers': {
    title: 'Customer Directory',
    icon: Building,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/masters': {
    title: 'Masters Parameters',
    icon: FolderDot,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/users': {
    title: 'Internal Users Management',
    icon: Users,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/users/new': {
    title: 'Add Internal User',
    icon: Users,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/reports/orders': {
    title: 'Operational Reports Center',
    icon: FileSpreadsheet,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/reports/customers': {
    title: 'Operational Reports Center',
    icon: FileSpreadsheet,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/admin/reports/products': {
    title: 'Operational Reports Center',
    icon: FileSpreadsheet,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/customer/products': {
    title: 'Label Catalog',
    icon: Package,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-650',
  },
  '/customer/cart': {
    title: 'Shopping Cart',
    icon: ShoppingCart,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-655',
  },
  '/customer/custom-order': {
    title: 'Custom Specification Order',
    icon: FileCheck2,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-655',
  },
  '/customer/orders': {
    title: 'My Orders',
    icon: PackageCheck,
    titleClass: defaultTitleClass,
    iconClass: 'w-6 h-6 text-indigo-655',
  },
  '/customer/profile': {
    title: 'Account Profile',
    titleClass: defaultTitleClass,
  },
};

function getPageTitle(pathname: string): PageTitleInfo {

  const mappedTitle = titleMap[pathname as keyof typeof titleMap];
  if (mappedTitle) {
    return mappedTitle;
  }

  if (/^\/admin\/orders\/[^/]+$/.test(pathname)) {
    const orderId = pathname.split('/').at(-1)?.substring(0, 8).toUpperCase();
    return {
      title: `Order #${orderId || ''}`,
      titleClass: defaultTitleClass,
      backHref: '/admin/orders',
    };
  }

  if (/^\/customer\/orders\/[^/]+$/.test(pathname)) {
    const orderId = pathname.split('/').at(-1)?.substring(0, 8).toUpperCase();
    return {
      title: `Order #${orderId || ''}`,
      titleClass: defaultTitleClass,
      backHref: '/customer/orders',
    };
  }

  if (/^\/admin\/users\/[^/]+\/edit$/.test(pathname)) {
    return {
      title: 'Edit Internal User',
      icon: Users,
      titleClass: defaultTitleClass,
      iconClass: 'w-6 h-6 text-indigo-650',
    };
  }

  const segment = pathname.split('/').filter(Boolean).at(-1);
  return {
    title: segment
      ? segment.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
      : 'Label B2B',
    titleClass: defaultTitleClass,
  };
}

export function TopBar({
  userRole,
  userId,
  initialNotifications = [],
}: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = useMemo(() => getPageTitle(pathname), [pathname]);
  const Icon = pageTitle.icon;

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border/50 bg-white/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        {pageTitle.backHref && (
          <button
            type="button"
            onClick={() => router.push(pageTitle.backHref!)}
            aria-label="Go back"
            className="flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        )}
        <h1 className={pageTitle.titleClass}>
          {Icon && <Icon className={pageTitle.iconClass} />}
          <span className="truncate">{pageTitle.title}</span>
        </h1>
      </div>

      <NotificationBell
        initialNotifications={initialNotifications}
        userId={userId}
        userRole={userRole}
        compact
      />
    </header>
  );
}
