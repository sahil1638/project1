import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardMetricsAction } from '@/features/dashboard/actions';
import {
  Users,
  Building,
  AlertTriangle,
  PackageCheck,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
  Database,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const metadata = {
  title: 'Dashboard | Label B2B',
  description: 'Operations overview dashboard.',
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Fetch logged in profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('name, user_type, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'approved' || (profile.user_type !== 'admin' && profile.user_type !== 'salesperson')) {
    redirect('/login');
  }

  let metrics;
  try {
    metrics = await getDashboardMetricsAction();
  } catch (err) {
    console.error('Failed to fetch dashboard metrics:', err);
    metrics = {
      pendingCustomersCount: 0,
      activeCustomersCount: 0,
      ordersCount: 0,
      orderStatuses: {
        draft: 0,
        placed: 0,
        processing: 0,
        dispatched: 0,
        delivered: 0,
        cancelled: 0,
      },
      lowStockCount: 0,
    };
  }

  const isAdmin = profile.user_type === 'admin';

  const kpis = [
    {
      title: 'Pending Approvals',
      value: metrics.pendingCustomersCount,
      description: 'Registration requests awaiting approval',
      icon: ShieldCheck,
      color: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
      link: '/admin/customers',
    },
    {
      title: 'Active Customers',
      value: metrics.activeCustomersCount,
      description: 'Approved company buyers onboarded',
      icon: Building,
      color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
      link: '/admin/customers',
    },
    {
      title: 'Stock Alerts',
      value: metrics.lowStockCount,
      description: 'Products with low roll inventory (<10 boxes)',
      icon: AlertTriangle,
      color: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
      link: '/admin/stock',
    },
    {
      title: 'Total Orders',
      value: metrics.ordersCount,
      description: 'Total fixed & custom order requests',
      icon: PackageCheck,
      color: 'text-sky-400 bg-sky-400/10 border-sky-400/20',
      link: '/admin/orders',
    },
  ];

  const shortcuts = [
    {
      title: 'Orders Queue',
      description: 'Review drafts, approve, and track dispatch status.',
      href: '/admin/orders',
      icon: PackageCheck,
      role: 'all',
    },
    {
      title: 'Stock Control',
      description: 'Manage rolls counts and monitor box equivalents.',
      href: '/admin/stock',
      icon: Layers,
      role: 'all',
    },
    {
      title: 'Product Catalog',
      description: 'Create, modify, and retire fixed label specs.',
      href: '/admin/products',
      icon: Database,
      role: 'all',
    },
    {
      title: 'Manage Masters',
      description: 'Edit paper types, colors, sizes, and winding types.',
      href: '/admin/masters',
      icon: FolderOpen,
      role: 'all',
    },
    {
      title: 'User Administration',
      description: 'Manage internal salesperson and admin profiles.',
      href: '/admin/users',
      icon: Users,
      role: 'admin',
    },
    {
      title: 'CSV Reports',
      description: 'Export orders, customer activity, and catalogs.',
      href: '/admin/reports/orders',
      icon: FileSpreadsheet,
      role: 'all',
    },
  ];

  return (
    <div className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Welcome Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
            Welcome, {profile.name}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Operational dashboard and key metrics for the Label B2B system.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          <span>Role: {profile.user_type === 'admin' ? 'Administrator' : 'Salesperson'}</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link key={kpi.title} href={kpi.link}>
              <div className="h-full bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 rounded-2xl p-6 backdrop-blur-md transition-all duration-200 hover:scale-[1.01] hover:shadow-lg hover:shadow-indigo-600/5 group flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{kpi.title}</span>
                  <div className={cn('p-2.5 rounded-xl border flex items-center justify-center', kpi.color)}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-extrabold text-white">{kpi.value.toLocaleString()}</h3>
                  <p className="text-xs text-slate-500 mt-1">{kpi.description}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Status Distribution */}
        <div className="lg:col-span-1 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Order Status Lifecycle</h2>
            <p className="text-xs text-slate-500 mt-1">Breakdown of orders in each operational phase.</p>
          </div>

          <div className="space-y-4">
            {Object.entries(metrics.orderStatuses).map(([status, count]) => {
              const total = metrics.ordersCount || 1;
              const percentage = Math.round((count / total) * 100);

              const statusColors: Record<string, string> = {
                draft: 'bg-slate-600 text-slate-300',
                placed: 'bg-sky-500 text-sky-200',
                processing: 'bg-amber-500 text-amber-200',
                dispatched: 'bg-indigo-500 text-indigo-200',
                delivered: 'bg-emerald-500 text-emerald-200',
                cancelled: 'bg-rose-500 text-rose-200',
              };

              const labelMap: Record<string, string> = {
                draft: 'Draft Requests',
                placed: 'Placed Orders',
                processing: 'In Manufacturing',
                dispatched: 'Dispatched / Transit',
                delivered: 'Delivered / Closed',
                cancelled: 'Cancelled / Void',
              };

              return (
                <div key={status} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-300">{labelMap[status] || status}</span>
                    <span className="text-slate-400 font-bold">
                      {count} ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden border border-slate-800/60">
                    <div
                      className={cn('h-full rounded-full transition-all duration-500', statusColors[status]?.split(' ')[0])}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Shortcuts Grid */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white">Quick Shortcuts</h2>
            <p className="text-xs text-slate-500 mt-1">Access operational control panels directly.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {shortcuts.map((shortcut) => {
              if (shortcut.role === 'admin' && !isAdmin) {
                return null;
              }

              const Icon = shortcut.icon;
              return (
                <Link key={shortcut.title} href={shortcut.href}>
                  <div className="h-full bg-slate-900/20 hover:bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 p-5 rounded-2xl backdrop-blur-md transition-all duration-150 group flex items-start gap-4 hover:scale-[1.005]">
                    <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700/60 text-slate-300 group-hover:text-indigo-400 group-hover:border-indigo-500/20 group-hover:bg-indigo-500/5 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <h3 className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors flex items-center justify-between">
                        <span>{shortcut.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-200 text-indigo-400" />
                      </h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{shortcut.description}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
