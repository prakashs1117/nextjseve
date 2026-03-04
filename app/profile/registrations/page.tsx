import { redirect } from 'next/navigation';
import Link from 'next/link';
import { requireSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { GlassCard } from '@/components/ui/glass-card';
import { AppLayout } from '@/components/layout/AppLayout';
import CancelRegistrationButton from '@/components/registration/CancelRegistrationButton';

export const dynamic = 'force-dynamic';

export default async function MyRegistrationsPage() {
  const session = await requireSession();

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email??'' },
  });

  if (!user) {
    redirect('/auth/signin');
  }

  const registrations = await prisma.registration.findMany({
    where: { userId: user.id },
    include: {
      event: {
        include: {
          tags: {
            include: { tag: true },
          },
        },
      },
    },
    orderBy: {
      event: {
        startTime: 'desc',
      },
    },
  });

  const upcomingRegistrations = registrations.filter(
    (reg) => new Date(reg.event.startTime) >= new Date()
  );

  const pastRegistrations = registrations.filter(
    (reg) => new Date(reg.event.startTime) < new Date()
  );

  return (
    <AppLayout title="My Registrations">
      <div className="bg-hero-gradient min-h-screen">
        <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-[#0d0d1b] dark:text-white mb-2">
              My Registrations
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {registrations.length} total registration{registrations.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Upcoming Events */}
          {upcomingRegistrations.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-theme-primary">
                  event_upcoming
                </span>
                Upcoming Events
              </h2>
              {upcomingRegistrations.map((reg) => (
                <GlassCard key={reg.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                        {reg.event.title}
                      </h3>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                          reg.status === 'CONFIRMED'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : reg.status === 'CHECKED_IN'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                            : reg.status === 'WAITLISTED'
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {reg.status}
                        </span>
                        {reg.event.tags.map((eventTag) => (
                          <span key={eventTag.tag.id} className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                            {eventTag.tag.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                    {reg.event.description}
                  </p>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                      <span className="material-symbols-outlined text-theme-primary">
                        calendar_month
                      </span>
                      <span className="font-medium">
                        {new Date(reg.event.startTime).toLocaleDateString('en-US', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                      <span className="material-symbols-outlined text-theme-primary">
                        schedule
                      </span>
                      <span className="font-medium">
                        {new Date(reg.event.startTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                      <span className="material-symbols-outlined text-theme-primary">
                        location_on
                      </span>
                      <span className="font-medium">{reg.event.venue}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <Link href={`/events/${reg.event.slug}`} className="flex-1">
                      <button className="w-full flex items-center justify-center gap-2 h-10 px-4 rounded-xl border-2 border-theme-primary text-theme-primary font-semibold hover:bg-theme-primary/5 transition-colors">
                        <span className="material-symbols-outlined text-xl">visibility</span>
                        View Event
                      </button>
                    </Link>
                    {reg.status === 'CONFIRMED' && (
                      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
                        <span className="material-symbols-outlined text-theme-primary text-xl">
                          qr_code
                        </span>
                        <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
                          {reg.qrToken.substring(0, 8)}...
                        </span>
                      </div>
                    )}
                  </div>
                  {(reg.status === 'CONFIRMED' || reg.status === 'WAITLISTED') && (
                    <div className="pt-3">
                      <CancelRegistrationButton
                        registrationId={reg.id}
                        eventTitle={reg.event.title}
                      />
                    </div>
                  )}
                </GlassCard>
              ))}
            </div>
          )}

          {/* Past Events */}
          {pastRegistrations.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-500">
                  history
                </span>
                Past Events
              </h2>
              {pastRegistrations.map((reg) => (
                <GlassCard key={reg.id} className="p-6 opacity-75">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#0d0d1b] dark:text-white mb-2">
                        {reg.event.title}
                      </h3>
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        reg.status === 'CHECKED_IN'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {reg.status === 'CHECKED_IN' ? 'Attended' : reg.status}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                      <span className="material-symbols-outlined text-gray-500">
                        calendar_month
                      </span>
                      <span className="text-sm">
                        {new Date(reg.event.startTime).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    {reg.checkedInAt && (
                      <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                        <span className="material-symbols-outlined">
                          check_circle
                        </span>
                        <span className="text-sm">
                          Checked in at {new Date(reg.checkedInAt).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* Empty State */}
          {registrations.length === 0 && (
            <GlassCard className="p-12">
              <div className="text-center">
                <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-6xl mb-4">
                  event_busy
                </span>
                <h3 className="text-2xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                  No registrations yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start exploring events and register for the ones you like
                </p>
                <Link href="/events">
                  <button className="flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors mx-auto">
                    <span className="material-symbols-outlined text-xl">explore</span>
                    Browse Events
                  </button>
                </Link>
              </div>
            </GlassCard>
          )}
        </div>
      </div>
      </div>
    </AppLayout>
  );
}
