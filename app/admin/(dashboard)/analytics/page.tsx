'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/v1/analytics/events');
      const data = await res.json();
      setData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Analytics">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  if (!data) return null;

  return (
    <AppLayout title="Analytics Dashboard">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">Analytics Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Platform-wide metrics and insights</p>
          </div>

          {/* Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <span className="material-symbols-outlined text-blue-600 dark:text-blue-300 text-3xl">event</span>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">{data.overview.totalEvents}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Events</div>
                  <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                    {data.overview.publishedEvents} published
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <span className="material-symbols-outlined text-purple-600 dark:text-purple-300 text-3xl">confirmation_number</span>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">{data.overview.totalRegistrations}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Registrations</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {data.overview.averageRegistrationsPerEvent.toFixed(1)} avg per event
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                  <span className="material-symbols-outlined text-green-600 dark:text-green-300 text-3xl">group</span>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">{data.overview.totalUsers}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Total Users</div>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                  <span className="material-symbols-outlined text-orange-600 dark:text-orange-300 text-3xl">trending_up</span>
                </div>
                <div>
                  <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
                    {data.overview.totalEvents > 0 ? ((data.overview.totalRegistrations / data.overview.totalEvents / 100) * 100).toFixed(0) : 0}%
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Avg Fill Rate</div>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Recent Events */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4">Recent Events</h2>
            <div className="space-y-3">
              {data.recentEvents.map((event: any) => (
                <div key={event.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex-1">
                    <Link href={`/admin/analytics/${event.id}`} className="font-semibold text-[#0d0d1b] dark:text-white hover:text-theme-primary">
                      {event.title}
                    </Link>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {new Date(event.startTime).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-6 text-sm">
                    <div className="text-center">
                      <div className="font-bold text-[#0d0d1b] dark:text-white">{event.registrations}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Registrations</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-[#0d0d1b] dark:text-white">{event.posts}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Posts</div>
                    </div>
                    <div className="text-center">
                      <div className="font-bold text-[#0d0d1b] dark:text-white">{event.feedback}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">Feedback</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard className="p-6">
              <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4">Events by Month</h2>
              <div className="space-y-2">
                {data.trends.eventsByMonth.slice(-6).map((item: any) => (
                  <div key={item.month} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{item.month}</span>
                    <div className="flex items-center gap-2 flex-1 ml-4">
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-theme-primary rounded-full"
                          style={{ width: `${(item.count / Math.max(...data.trends.eventsByMonth.map((i: any) => i.count))) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-[#0d0d1b] dark:text-white w-8 text-right">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4">Registrations by Month</h2>
              <div className="space-y-2">
                {data.trends.registrationsByMonth.slice(-6).map((item: any) => (
                  <div key={item.month} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">{item.month}</span>
                    <div className="flex items-center gap-2 flex-1 ml-4">
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-600 rounded-full"
                          style={{ width: `${(item.count / Math.max(...data.trends.registrationsByMonth.map((i: any) => i.count))) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-[#0d0d1b] dark:text-white w-8 text-right">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
