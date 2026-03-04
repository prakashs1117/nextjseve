'use client';

import Link from 'next/link';
import { ArrowLeft, Home, Settings, Users, Hotel as HotelIcon, MapPin } from 'lucide-react';

interface EventTopNavProps {
  eventTitle: string;
}

export default function EventTopNav({ eventTitle }: EventTopNavProps) {
  return (
    <div className="sticky top-0 z-30 bg-white dark:bg-[#0e0c1a] border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between h-16 px-6">
        {/* Left: Back Button */}
        <div className="flex items-center gap-4">
          <Link
            href="/admin/events"
            className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-theme-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Events
          </Link>
          <div className="h-6 w-px bg-gray-300 dark:bg-gray-700" />
          <h2 className="text-sm font-semibold text-[#0d0d1b] dark:text-white truncate max-w-md">
            {eventTitle}
          </h2>
        </div>

        {/* Right: Quick Links */}
        <div className="hidden md:flex items-center gap-2">
          <Link
            href="/admin"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Admin Dashboard"
          >
            <Home className="w-4 h-4" />
            <span className="hidden lg:inline">Dashboard</span>
          </Link>
          <Link
            href="/admin/hotels"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Hotels"
          >
            <HotelIcon className="w-4 h-4" />
            <span className="hidden lg:inline">Hotels</span>
          </Link>
          <Link
            href="/admin/venues"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Venues"
          >
            <MapPin className="w-4 h-4" />
            <span className="hidden lg:inline">Venues</span>
          </Link>
          <Link
            href="/admin/users"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Users"
          >
            <Users className="w-4 h-4" />
            <span className="hidden lg:inline">Users</span>
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Settings"
          >
            <Settings className="w-4 h-4" />
            <span className="hidden lg:inline">Settings</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
