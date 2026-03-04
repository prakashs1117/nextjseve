'use client';

import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';

export default function OfflinePage() {
  return (
    <AppLayout title="Offline">
      <div className="min-h-screen bg-hero-gradient flex items-center justify-center p-8">
        <GlassCard className="p-12 text-center max-w-md">
          <span className="material-symbols-outlined text-8xl text-gray-300 dark:text-gray-600 mb-6 block">
            cloud_off
          </span>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white mb-4">
            You're Offline
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            It looks like you've lost your internet connection. Some features may not be available until you're back online.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover font-semibold"
          >
            Try Again
          </button>
        </GlassCard>
      </div>
    </AppLayout>
  );
}
