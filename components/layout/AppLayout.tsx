'use client';

import { useState, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { AppDrawer } from './AppDrawer';
import { useTheme } from '@/components/providers/ThemeProvider';
import { ThemeSwitcher } from '@/components/ui/theme-switcher';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
}

export function AppLayout({ children, title }: AppLayoutProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const pathname = usePathname();
  const { data: session } = useSession();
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
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
      {/* Mobile Drawer */}
      <AppDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} session={session} />

      {/* Desktop Top Navigation */}
      <header className="hidden lg:block fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-theme-primary to-theme-primary-hover border-b border-purple-600">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">Pharma Connect</h2>
            </Link>

            {/* Navigation */}
            <nav className="flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isActive(item.href)
                      ? 'bg-white/20 text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">
                    {item.icon}
                  </span>
                  <span className="font-semibold text-sm">{item.label}</span>
                </Link>
              ))}
            </nav>

            {/* User Actions */}
            <div className="flex items-center gap-2">
              {/* Color Theme Switcher */}
              {/* <div className="bg-white/10 rounded-lg p-1">
                <ThemeSwitcher />
              </div> */}

              {/* Dark/Light Mode Toggle */}
              <button
                onClick={toggleTheme}
                className="flex items-center justify-center w-10 h-10 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined text-xl">
                  {theme === 'dark' ? 'light_mode' : 'dark_mode'}
                </span>
              </button>

              {session ? (
                <Link href="/api/auth/signout">
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-xl">logout</span>
                    <span className="font-semibold text-sm">Sign Out</span>
                  </button>
                </Link>
              ) : (
                <Link href="/auth/signin">
                  <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-xl">login</span>
                    <span className="font-semibold text-sm">Sign In</span>
                  </button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Header with Menu Button */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30">
        <div className="h-14 bg-gradient-to-r from-theme-primary to-theme-primary-hover px-4 flex items-center justify-between">
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="text-white hover:text-purple-200 transition-colors"
          >
            <span className="material-symbols-outlined text-2xl">menu</span>
          </button>
          <h1 className="text-white text-lg font-bold">{title || 'Pharma Connect'}</h1>
          <div className="w-8"></div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 pt-14 lg:pt-16">
        {children}
      </main>
    </div>
  );
}
