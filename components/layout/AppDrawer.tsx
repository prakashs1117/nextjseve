'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Session } from 'next-auth';
// import { ThemeSwitcher } from '@/components/ui/theme-switcher';
import { useTheme } from '@/components/providers/ThemeProvider';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

interface AppDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  session: Session | null;
}

export function AppDrawer({ isOpen, onClose, session }: AppDrawerProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const allNavItems = [
    { label: 'Home', href: '/', icon: 'home', requiresAuth: false },
    { label: 'Events', href: '/events', icon: 'event', requiresAuth: false },
    { label: 'Schedule', href: '/schedule', icon: 'schedule', requiresAuth: true },
    { label: 'Tickets', href: '/tickets', icon: 'confirmation_number', requiresAuth: true },
    { label: 'Profile', href: '/profile', icon: 'person', requiresAuth: true },
  ];

  // Filter nav items based on auth status
  const navItems = allNavItems.filter(
    item => !item.requiresAuth || session
  );

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-72 p-0">
        {/* Header */}
        <SheetHeader className="h-16 px-6 border-b border-gray-200 dark:border-gray-800 bg-linear-to-r from-theme-primary to-theme-primary-hover flex items-center">
          <SheetTitle className="text-xl font-bold text-white">
            Pharma Connect
          </SheetTitle>
        </SheetHeader>

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                isActive(item.href)
                  ? 'bg-theme-primary text-white shadow-lg'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-900/20'
              }`}
            >
              <span className="material-symbols-outlined text-2xl">
                {item.icon}
              </span>
              <span className="font-semibold">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* User Section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
          {/* Theme Controls */}
          <div className="flex items-center gap-2 px-4 py-2">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 shrink-0">
              Theme:
            </span>
            {/* <ThemeSwitcher /> */}
            <button
              onClick={toggleTheme}
              className="ml-auto flex items-center justify-center w-10 h-10 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">
                {theme === 'dark' ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
          </div>

          {session ? (
            <Link href="/api/auth/signout" onClick={onClose}>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                <span className="material-symbols-outlined text-2xl">logout</span>
                <span className="font-semibold">Sign Out</span>
              </button>
            </Link>
          ) : (
            <Link href="/auth/signin" onClick={onClose}>
              <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-theme-primary hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors">
                <span className="material-symbols-outlined text-2xl">login</span>
                <span className="font-semibold">Sign In</span>
              </button>
            </Link>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
