'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const menuItems = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: 'dashboard',
  },
  {
    label: 'Events',
    href: '/admin/events',
    icon: 'event',
  },
  {
    label: 'Hotels',
    href: '/admin/hotels',
    icon: 'hotel',
  },
  {
    label: 'Venues',
    href: '/admin/venues',
    icon: 'location_city',
  },
  {
    label: 'Users',
    href: '/admin/users',
    icon: 'people',
  },
  {
    label: 'Feed',
    href: '/admin/feed',
    icon: 'forum',
  },
  {
    label: 'Feedback',
    href: '/admin/feedback',
    icon: 'reviews',
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: 'settings',
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 lg:bg-white lg:dark:bg-[#0e0c1a] lg:border-r lg:border-gray-200 lg:dark:border-gray-800">
      {/* Logo */}
      <div className="flex items-center gap-2 h-16 px-6 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-center size-8 rounded-lg bg-theme-primary">
          <span className="material-symbols-outlined text-white text-xl">
            admin_panel_settings
          </span>
        </div>
        <span className="text-lg font-bold text-[#0d0d1b] dark:text-white">
          Admin Panel
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/admin' && pathname?.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-theme-primary/10 text-theme-primary dark:bg-theme-primary/20'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                <span className="material-symbols-outlined text-xl">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <span className="material-symbols-outlined text-xl">home</span>
          Back to Site
        </Link>
      </div>
    </aside>
  );
}
