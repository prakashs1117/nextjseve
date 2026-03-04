'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
  {
    label: 'Home',
    href: '/',
    icon: 'home',
  },
  {
    label: 'Schedule',
    href: '/schedule',
    icon: 'schedule',
  },
  {
    label: 'Tickets',
    href: '/tickets',
    icon: 'confirmation_number',
  },
  {
    label: 'Profile',
    href: '/profile',
    icon: 'person',
  },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 md:h-24 bg-[#1a0b36]/80 dark:bg-[#1a0b36]/90 backdrop-blur-xl border-t border-white/10 flex items-center justify-around px-4 pb-safe z-50">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center gap-1 transition-colors',
              isActive ? 'text-[#9a78d6]' : 'text-white/40 hover:text-white/60'
            )}
          >
            <span
              className={cn(
                'material-symbols-outlined text-[26px]',
                isActive && 'font-bold'
              )}
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="text-[10px] font-bold">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
