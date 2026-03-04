'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { useParams } from 'next/navigation';

export default function EventAnalyticsPage() {
  const params = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`/api/v1/analytics/events?eventId=${params.id}`);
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
      <AppLayout title="Event Analytics">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  if (!data) return null;

  return (
    <AppLayout title="Event Analytics">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">{data.event.title}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {new Date(data.event.startTime).toLocaleDateString()} - {new Date(data.event.endTime).toLocaleDateString()}
            </p>
          </div>

          {/* Overview Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <GlassCard className="p-4 text-center">
              <div className="text-2xl font-bold text-theme-primary">{data.overview.totalRegistrations}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Total Registrations</div>
            </GlassCard>

            <GlassCard className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{data.overview.confirmedRegistrations}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Confirmed</div>
            </GlassCard>

            <GlassCard className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{data.overview.checkedIn}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Checked In</div>
            </GlassCard>

            <GlassCard className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">{data.overview.waitlisted}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Waitlisted</div>
            </GlassCard>

            <GlassCard className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">{data.overview.cancelled}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Cancelled</div>
            </GlassCard>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <GlassCard className="p-6">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Capacity Utilization</div>
              <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
                {data.overview.utilizationRate.toFixed(1)}%
              </div>
              <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-theme-primary rounded-full"
                  style={{ width: `${Math.min(data.overview.utilizationRate, 100)}%` }}
                />
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {data.overview.totalRegistrations} / {data.event.capacity}
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Check-in Rate</div>
              <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
                {data.overview.checkInRate.toFixed(1)}%
              </div>
              <div className="mt-2 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full"
                  style={{ width: `${data.overview.checkInRate}%` }}
                />
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Average Rating</div>
              <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
                {data.overview.averageRating.toFixed(1)}
              </div>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className={`material-symbols-outlined text-xl ${star <= Math.round(data.overview.averageRating) ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600'}`}
                  >
                    star
                  </span>
                ))}
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {data.overview.totalFeedback} responses
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Social Engagement</div>
              <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
                {data.overview.totalPosts}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">Posts</div>
            </GlassCard>
          </div>

          {/* Registration Trend */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4">Registration Trend</h2>
            <div className="space-y-2">
              {data.registrationTrend.map((item: any) => (
                <div key={item.date} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">{item.date}</span>
                  <div className="flex items-center gap-2 flex-1 ml-4">
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-theme-primary rounded-full"
                        style={{ width: `${(item.count / Math.max(...data.registrationTrend.map((i: any) => i.count))) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-[#0d0d1b] dark:text-white w-8 text-right">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Company Distribution */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4">Top Companies</h2>
            <div className="space-y-3">
              {data.companyDistribution.map((item: any, idx: number) => (
                <div key={item.company} className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-theme-primary text-white flex items-center justify-center text-sm font-bold">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-[#0d0d1b] dark:text-white">{item.company}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-purple-600 rounded-full"
                          style={{ width: `${(item.count / data.companyDistribution[0].count) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">{item.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </AppLayout>
  );
}
