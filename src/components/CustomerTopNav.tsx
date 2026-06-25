'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Database, FileCheck2, PackageCheck } from '@/components/icons';

const navLinks = [
  { title: 'Products', href: '/customer/products', icon: Database },
  { title: 'Custom Order', href: '/customer/custom-order', icon: FileCheck2 },
  { title: 'Orders', href: '/customer/orders', icon: PackageCheck },
];

export function CustomerTopNav() {
  const pathname = usePathname();

  return (
    <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2 overflow-x-auto max-w-[calc(100%-12rem)]" aria-label="Customer navigation">
      {navLinks.map((link) => {
        const Icon = link.icon;
        const isActive = pathname.startsWith(link.href);

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative h-16 px-3 text-sm font-semibold flex items-center gap-2 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50 whitespace-nowrap',
              isActive ? 'text-indigo-650' : 'text-slate-600 hover:text-indigo-650'
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{link.title}</span>
            <span
              className={cn(
                'absolute left-3 right-3 bottom-0 h-0.5 rounded-full bg-indigo-650 transition-opacity duration-200',
                isActive ? 'opacity-100' : 'opacity-0'
              )}
            />
          </Link>
        );
      })}
    </nav>
  );
}
