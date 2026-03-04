'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { GlobalLoader } from '@/components/ui/loader';

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    // Show loader on mount
    setLoading(true);

    // Hide loader once everything is ready
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [pathname]);

  if (loading) {
    return <GlobalLoader />;
  }

  return <>{children}</>;
}
