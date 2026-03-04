'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';

interface AdminHeaderProps {
  userName?: string;
  userEmail?: string;
}

export function AdminHeader({
  userName = 'Admin User',
  userEmail = 'admin@example.com',
}: AdminHeaderProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-[#0e0c1a] border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between h-16 px-4 lg:px-6">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="lg:hidden flex items-center justify-center size-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <span className="material-symbols-outlined text-2xl">
            {showMobileMenu ? 'close' : 'menu'}
          </span>
        </button>

        {/* Logo (Mobile) */}
        <div className="lg:hidden flex items-center gap-2">
          <div className="flex items-center justify-center size-8 rounded-lg bg-theme-primary">
            <span className="material-symbols-outlined text-white text-lg">
              admin_panel_settings
            </span>
          </div>
          <span className="text-lg font-bold text-[#0d0d1b] dark:text-white">
            Admin
          </span>
        </div>

        {/* Spacer */}
        <div className="flex-1 hidden lg:block"></div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Theme Switcher */}
          {/* <ThemeSwitcher /> */}
          {/* Notifications */}
          <button className="relative flex items-center justify-center size-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800">
            <span className="material-symbols-outlined text-2xl">
              notifications
            </span>
            <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="size-8 rounded-full bg-theme-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {userName.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-[#0d0d1b] dark:text-white">
                  {userName}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {userEmail}
                </p>
              </div>
              <span className="material-symbols-outlined text-gray-500">
                expand_more
              </span>
            </button>

            {/* Dropdown */}
            {showDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-200 dark:border-gray-800 py-2">
                <Link
                  href="/profile"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <span className="material-symbols-outlined text-xl">
                    person
                  </span>
                  Profile
                </Link>
                <Link
                  href="/admin/settings"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <span className="material-symbols-outlined text-xl">
                    settings
                  </span>
                  Settings
                </Link>
                <hr className="my-2 border-gray-200 dark:border-gray-800" />
                <Link
                  href="/api/auth/signout"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <span className="material-symbols-outlined text-xl">
                    logout
                  </span>
                  Sign Out
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="lg:hidden border-t border-gray-200 dark:border-gray-800 py-2 px-4">
          <nav className="space-y-1">
            {/* Add mobile menu items here */}
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span className="material-symbols-outlined text-xl">
                dashboard
              </span>
              Dashboard
            </Link>
            <Link
              href="/admin/events"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span className="material-symbols-outlined text-xl">event</span>
              Events
            </Link>
            {/* Add more items as needed */}
          </nav>
        </div>
      )}
    </header>
  );
}
