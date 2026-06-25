'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
  ChevronLeftSmall,
  ChevronRightSmall,
} from '@/components/icons';



import { logoutAction } from '@/features/auth/actions';

interface SidebarNavProps {
  userRole: 'admin' | 'salesperson' | 'customer';
  userName?: string;
  userEmail?: string;
  className?: string;
}

const subscribeToHydration = (onStoreChange: () => void) => {
  queueMicrotask(onStoreChange);
  return () => {};
};

const getHydratedSnapshot = () => true;
const getServerSnapshot = () => false;

export function SidebarNav({
  userRole,
  userName,
  userEmail,
  className,
}: SidebarNavProps) {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerSnapshot
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const renderedIsCollapsed = hasHydrated ? isCollapsed : false;

  const toggleSidebar = () => {
    setIsTransitioning(true);
    setIsCollapsed((current) => !current);
  };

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
      tooltip: 'Custom Order',
      href: '/customer/custom-order',
      icon: FileCheck2,
    },
    {
      title: 'My Orders',
      href: '/customer/orders',
      icon: PackageCheck,
    },
  ];

  const links = userRole === 'customer' ? customerLinks : adminLinks;

  const handleLogout = async () => {
    await logoutAction();
  };

  return (
    <>
    <aside
      className={cn(
        'bg-sidebar border-r border-sidebar-border text-foreground flex flex-col h-screen sticky top-0 shrink-0 overflow-visible transition-[width] duration-200 ease-out',
        renderedIsCollapsed ? 'w-14' : 'w-64',
        className
      )}
      data-collapsed={renderedIsCollapsed}
      onTransitionEnd={(event) => {
        if (event.propertyName === 'width') {
          setIsTransitioning(false);
        }
      }}
    >
      {/* Brand logo */}
      <div className={cn('group/sidebar-logo relative h-16 border-b border-sidebar-border flex items-center gap-3 px-3', renderedIsCollapsed ? 'justify-center' : 'px-4')}>
        <div
          className={cn(
            'w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center font-bold text-white text-sm shadow-sm shadow-indigo-600/10 shrink-0 transition-opacity duration-150',
            renderedIsCollapsed && 'group-hover/sidebar-logo:opacity-0'
          )}
        >
          <span aria-hidden="true">L</span>
        </div>
        <div className={cn('min-w-0 flex-1 transition-opacity duration-150', renderedIsCollapsed && 'sr-only')}>
          <h2 className="font-bold text-sm tracking-wide text-foreground font-heading">
            Label B2B
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            {userRole} panel
          </span>
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={renderedIsCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!renderedIsCollapsed}
          data-tooltip={renderedIsCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          className={cn(
            'h-10 w-10 rounded-xl bg-transparent text-slate-500 hover:text-indigo-650 hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 flex items-center justify-center transition-all duration-150 cursor-pointer shrink-0',
            renderedIsCollapsed && 'absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover/sidebar-logo:opacity-100 focus-visible:opacity-100'
          )}
        >
          {renderedIsCollapsed ? <ChevronRightSmall className="w-4 h-4" /> : <ChevronLeftSmall className="w-4 h-4" />}

        </button>
      </div>

      {/* Nav Links */}
      <nav
        className={cn(
          'flex-1 py-6 space-y-1.5 overflow-x-hidden',
          isTransitioning ? 'overflow-y-hidden' : 'overflow-y-auto',
          renderedIsCollapsed ? 'px-2' : 'px-4'
        )}
      >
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
              aria-label={renderedIsCollapsed ? link.title : undefined}
              data-tooltip={renderedIsCollapsed ? ('tooltip' in link ? link.tooltip : link.title) : undefined}
              className={cn(
                'flex items-center rounded-xl text-sm font-medium transition-colors duration-200 group border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 cursor-pointer',
                renderedIsCollapsed ? 'justify-center h-10 w-10 mx-auto px-0 py-0' : 'gap-3 px-4 py-3',
                isActive
                  ? 'bg-indigo-50 text-indigo-600 border-indigo-100/30 shadow-[0_2px_8px_rgba(79,70,229,0.04)] font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-slate-50'
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5 transition-colors duration-200',
                  isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                )}
              />
              <span className={cn(renderedIsCollapsed && 'sr-only')}>{link.title}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Info & Logout Footer */}
      <div className={cn('p-4 border-t border-sidebar-border bg-slate-50/50 space-y-3', renderedIsCollapsed && 'px-2')}>
        {userRole === 'customer' ? (
          <div className="relative">
            <Link
              href="/customer/profile"
              aria-label="My Profile"
              data-tooltip={renderedIsCollapsed ? 'My Profile' : undefined}
              className={cn(
                'flex items-center rounded-xl text-sm font-medium transition-colors duration-200 border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 cursor-pointer text-muted-foreground hover:text-foreground hover:bg-slate-50',
                renderedIsCollapsed ? 'justify-center h-10 w-10 mx-auto px-0 py-0' : 'gap-3 px-4 py-3'
              )}
            >
              <UserCircle className="w-5 h-5 shrink-0 text-slate-400" />
              <span className={cn(renderedIsCollapsed && 'sr-only')}>My Profile</span>
            </Link>
          </div>
        ) : !renderedIsCollapsed && (
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center font-bold text-slate-700 text-sm border border-slate-200 shadow-sm shrink-0">
              {userName ? userName[0].toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800">{userName || 'User'}</p>
              <p className="text-[10px] text-slate-400">{userEmail || 'user@company.com'}</p>
            </div>
            <button
              type="button"
              onClick={() => setIsLogoutDialogOpen(true)}
              aria-label="Sign out session"
              data-tooltip="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 transition-colors duration-200 cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Collapsed state - combined avatar + logout as one element */}
        {userRole !== 'customer' && renderedIsCollapsed && (
          <div className="group/user relative flex items-center justify-center">
            <div className="relative w-9 h-9 rounded-full bg-white border border-slate-200 shadow-sm shrink-0 cursor-pointer overflow-hidden">
              <span className="absolute inset-0 flex items-center justify-center font-bold text-slate-700 text-sm group-hover/user:opacity-0 transition-opacity duration-200">
                {userName ? userName[0].toUpperCase() : 'U'}
              </span>
              <button
                type="button"
                onClick={() => setIsLogoutDialogOpen(true)}
                aria-label="Sign out session"
                data-tooltip="Sign Out"
                className="absolute inset-0 flex items-center justify-center text-slate-400 hover:text-rose-500 opacity-0 group-hover/user:opacity-100 transition-opacity duration-200 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
    <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
      <DialogContent className="bg-white border border-slate-200 text-slate-900 max-w-md rounded-2xl p-6 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-850 font-heading">
            Confirm Sign Out
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Are you sure you want to sign out of this session?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="-mx-6 -mb-6 px-6 py-4">
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                className="rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 cursor-pointer"
              />
            }
          >
            Cancel
          </DialogClose>
          <Button
            type="button"
            onClick={handleLogout}
            className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold cursor-pointer"
          >
            Sign Out
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}
