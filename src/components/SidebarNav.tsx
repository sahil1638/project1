'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Database,
  Layers,
  PackageCheck,
  Building,
  ShoppingCart,
  FileSpreadsheet,
  UserCircle,
  FileCheck2,
  FolderDot,
  LogOut,
} from 'lucide-react';
import { logoutAction } from '@/features/auth/actions';

interface SidebarNavProps {
  userRole: 'admin' | 'salesperson' | 'customer';
  userName?: string;
  userEmail?: string;
  className?: string;
}

export function SidebarNav({ userRole, userName, userEmail, className }: SidebarNavProps) {
  const pathname = usePathname();

  // Navigation configurations
  const adminLinks = [
    {
      title: 'Dashboard',
      href: '/admin/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Orders',
      href: '/admin/orders',
      icon: PackageCheck,
    },
    {
      title: 'Stock Management',
      href: '/admin/stock',
      icon: Layers,
    },
    {
      title: 'Product Catalog',
      href: '/admin/products',
      icon: Database,
    },
    {
      title: 'Customers',
      href: '/admin/customers',
      icon: Building,
    },
    {
      title: 'Masters Parameters',
      href: '/admin/masters',
      icon: FolderDot,
    },
    {
      title: 'Users Management',
      href: '/admin/users',
      icon: Users,
      adminOnly: true,
    },
    {
      title: 'Reports',
      href: '/admin/reports/orders',
      icon: FileSpreadsheet,
    },
  ];

  const customerLinks = [
    {
      title: 'Browse Products',
      href: '/customer/products',
      icon: Database,
    },
    {
      title: 'My Cart',
      href: '/customer/cart',
      icon: ShoppingCart,
    },
    {
      title: 'Custom Order Form',
      href: '/customer/custom-order',
      icon: FileCheck2,
    },
    {
      title: 'My Orders',
      href: '/customer/orders',
      icon: PackageCheck,
    },
    {
      title: 'My Profile',
      href: '/customer/profile',
      icon: UserCircle,
    },
  ];

  const links = userRole === 'customer' ? customerLinks : adminLinks;

  const handleLogout = async () => {
    await logoutAction();
  };

  return (
    <aside className={cn('w-64 bg-slate-900 border-r border-slate-800 text-white flex flex-col h-screen sticky top-0', className)}>
      {/* Brand logo */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center font-bold text-slate-950 text-sm shadow-md shadow-indigo-500/10">
          L
        </div>
        <div>
          <h2 className="font-bold text-sm tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
            Label B2B
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
            {userRole} panel
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {links.map((link) => {
          // Block salesperson from admin-only routes like User Management
          if ('adminOnly' in link && link.adminOnly && userRole !== 'admin') {
            return null;
          }

          const Icon = link.icon;
          const isActive = pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group',
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700/80 text-white shadow-lg shadow-indigo-600/10'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5 transition-colors duration-200',
                  isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'
                )}
              />
              <span>{link.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 px-2 mb-4">
          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center font-bold text-slate-300 text-sm border border-slate-700">
            {userName ? userName[0].toUpperCase() : 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-200 truncate">{userName || 'User'}</p>
            <p className="text-[10px] text-slate-500 truncate">{userEmail || 'user@company.com'}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-medium text-rose-400 hover:text-white hover:bg-rose-500/15 transition-all duration-200"
        >
          <LogOut className="w-4 h-4 text-rose-500 group-hover:text-white" />
          <span>Sign Out Session</span>
        </button>
      </div>
    </aside>
  );
}
