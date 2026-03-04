'use client';

import Link from 'next/link';

interface MobileHeaderProps {
  title?: string;
  showMenu?: boolean;
  showNotifications?: boolean;
}

export function MobileHeader({
  title = 'Pharma Connect',
  showMenu = true,
  showNotifications = true,
}: MobileHeaderProps) {
  return (
    <div className="flex items-center p-4 pb-2 justify-between z-10 pt-6 md:pt-10">
      <div className="text-white flex size-12 shrink-0 items-center justify-center">
        {showMenu && (
          <button className="flex items-center justify-center">
            <span className="material-symbols-outlined text-[28px]">menu</span>
          </button>
        )}
      </div>
      <h2 className="text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">
        {title}
      </h2>
      <div className="flex w-12 items-center justify-end">
        {showNotifications && (
          <button className="flex items-center justify-center size-10 rounded-full bg-white/10 text-white backdrop-blur-sm hover:bg-white/20 transition-colors">
            <span className="material-symbols-outlined text-[22px]">
              notifications
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
