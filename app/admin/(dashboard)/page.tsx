import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { GlassCard } from '@/components/ui/glass-card';

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const [
    totalEvents,
    publishedEvents,
    totalRegistrations,
    checkedInCount,
    upcomingEvents,
    recentRegistrations,
  ] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { status: 'PUBLISHED' } }),
    prisma.registration.count(),
    prisma.registration.count({ where: { status: 'CHECKED_IN' } }),
    prisma?.event?.findMany({
      where: {
        startTime: { gte: new Date() },
        status: 'PUBLISHED',
      },
      take: 5,
      orderBy: { startTime: 'asc' },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
    }),
    prisma.registration.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { username: true, email: true } },
        event: { select: { title: true, slug: true } },
      },
    }),
  ]);

  const stats = [
    {
      title: 'Total Events',
      value: totalEvents,
      icon: 'event',
      description: `${publishedEvents} published`,
      color: 'text-blue-500',
    },
    {
      title: 'Total Registrations',
      value: totalRegistrations,
      icon: 'groups',
      description: 'All time',
      color: 'text-green-500',
    },
    {
      title: 'Checked In',
      value: checkedInCount,
      icon: 'check_circle',
      description: 'All events',
      color: 'text-purple-500',
    },
    {
      title: 'Upcoming Events',
      value: upcomingEvents.length,
      icon: 'schedule',
      description: 'Published events',
      color: 'text-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Overview of your event management system
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <GlassCard key={stat.title} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span
                className={`material-symbols-outlined text-3xl ${stat.color}`}
              >
                {stat.icon}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stat.title}
              </p>
              <p className="text-3xl font-bold text-[#0d0d1b] dark:text-white mt-1">
                {stat.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {stat.description}
              </p>
            </div>
          </GlassCard>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/events/new">
          <GlassCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center size-12 rounded-xl bg-theme-primary/10 group-hover:bg-theme-primary/20 transition-colors">
                <span className="material-symbols-outlined text-theme-primary text-2xl">
                  add_circle
                </span>
              </div>
              <div>
                <p className="font-bold text-[#0d0d1b] dark:text-white">
                  Create Event
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Add new event
                </p>
              </div>
            </div>
          </GlassCard>
        </Link>

        <Link href="/admin/registrations">
          <GlassCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center size-12 rounded-xl bg-green-500/10 group-hover:bg-green-500/20 transition-colors">
                <span className="material-symbols-outlined text-green-600 text-2xl">
                  how_to_reg
                </span>
              </div>
              <div>
                <p className="font-bold text-[#0d0d1b] dark:text-white">
                  View Registrations
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Manage attendees
                </p>
              </div>
            </div>
          </GlassCard>
        </Link>

        <Link href="/admin/checkin">
          <GlassCard className="p-5 hover:shadow-lg transition-shadow cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className="flex items-center justify-center size-12 rounded-xl bg-blue-500/10 group-hover:bg-blue-500/20 transition-colors">
                <span className="material-symbols-outlined text-blue-600 text-2xl">
                  qr_code_scanner
                </span>
              </div>
              <div>
                <p className="font-bold text-[#0d0d1b] dark:text-white">
                  Check-in
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Scan QR codes
                </p>
              </div>
            </div>
          </GlassCard>
        </Link>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Events */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-theme-primary text-xl">
                event
              </span>
              <h2 className="text-lg font-bold text-[#0d0d1b] dark:text-white">
                Upcoming Events
              </h2>
            </div>
            <Link
              href="/admin/events"
              className="text-sm font-semibold text-theme-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="text-center py-8">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-5xl mb-2">
                event_busy
              </span>
              <p className="text-gray-500 dark:text-gray-400">
                No upcoming events
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <Link
                  key={event.id}
                  href={`/admin/events/${event.slug}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 transition-colors border-b border-gray-200 dark:border-gray-700 last:border-0"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-[#0d0d1b] dark:text-white">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="material-symbols-outlined text-gray-500 text-sm">
                        calendar_today
                      </span>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {new Date(event.startTime).toLocaleDateString()} at{' '}
                        {new Date(event.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className="font-bold text-lg text-theme-primary">
                      {event._count.registrations}
                    </p>
                    <p className="text-xs text-gray-500">registrations</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Recent Registrations */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-theme-primary text-xl">
                how_to_reg
              </span>
              <h2 className="text-lg font-bold text-[#0d0d1b] dark:text-white">
                Recent Registrations
              </h2>
            </div>
            <Link
              href="/admin/registrations"
              className="text-sm font-semibold text-theme-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {recentRegistrations.length === 0 ? (
            <div className="text-center py-8">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-5xl mb-2">
                person_off
              </span>
              <p className="text-gray-500 dark:text-gray-400">
                No registrations yet
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-white/50 dark:hover:bg-gray-800/50 transition-colors border-b border-gray-200 dark:border-gray-700 last:border-0"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-[#0d0d1b] dark:text-white">
                      {reg.user.username}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                      {reg.event.title}
                    </p>
                  </div>
                  <div className="ml-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        reg.status === 'CONFIRMED'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : reg.status === 'CHECKED_IN'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          : reg.status === 'WAITLISTED'
                          ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                      }`}
                    >
                      {reg.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
