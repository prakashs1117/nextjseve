'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

interface Event {
  id: string;
  title: string;
  slug: string;
  startTime: Date;
  endTime: Date;
  bannerPath?: string | null;
  status: string;
}

interface EventSidebarProps {
  event: Event;
}

const eventMenuItems = [
  {
    label: 'Event Dashboard',
    href: '',
    icon: 'dashboard',
  },
  {
    label: 'Registrations',
    href: '/registrations',
    icon: 'how_to_reg',
  },
  {
    label: 'Hotel Assignments',
    href: '/hotels',
    icon: 'hotel',
  },
  {
    label: 'Check-in',
    href: '/checkin',
    icon: 'qr_code_scanner',
  },
  {
    label: 'Feed Moderation',
    href: '/feed',
    icon: 'admin_panel_settings',
  },
  {
    label: 'Feedback',
    href: '/feedback',
    icon: 'reviews',
  },
  {
    label: 'Schedule',
    href: '/schedule',
    icon: 'schedule',
  },
  {
    label: 'Tracks/Topics',
    href: '/tracks',
    icon: 'label',
  },
  {
    label: 'Event Settings',
    href: '/settings',
    icon: 'settings',
  },
];

export default function EventSidebar({ event }: EventSidebarProps) {
  const pathname = usePathname();
  const baseUrl = `/admin/events/${event.slug}`;

  return (
    <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-16 lg:w-64 lg:bg-white lg:dark:bg-[#0e0c1a] lg:border-r lg:border-gray-200 lg:dark:border-gray-800">
      {/* Event Info */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        {event.bannerPath && (
          <img
            src={event.bannerPath}
            alt={event.title}
            className="w-full h-24 object-cover rounded-lg mb-3"
          />
        )}
        <h2 className="font-bold text-[#0d0d1b] dark:text-white line-clamp-2">
          {event.title}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {new Date(event.startTime).toLocaleDateString()} - {new Date(event.endTime).toLocaleDateString()}
        </p>
        <div className="mt-2">
          <span className={cn(
            'inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold',
            event.status === 'PUBLISHED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            event.status === 'DRAFT' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' :
            'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
          )}>
            {event.status}
          </span>
        </div>
      </div>

      {/* Event Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {eventMenuItems.map((item) => {
            const href = `${baseUrl}${item.href}`;
            const isActive = pathname === href || (item.href && pathname?.startsWith(href));

            return (
              <Link
                key={item.href}
                href={href}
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
    </aside>
  );
}
