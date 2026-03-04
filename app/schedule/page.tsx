import { redirect } from 'next/navigation';
import Link from 'next/link';
import { requireSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { generateGoogleCalendarLink } from '@/lib/calendar';
import ScheduleCalendarButtons from '@/components/schedule/ScheduleCalendarButtons';

export const dynamic = 'force-dynamic';

export default async function SchedulePage() {
  const session = await requireSession();

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email ?? '' },
  });

  if (!user) {
    redirect('/auth/signin');
  }

  // Get user's registered events with schedules
  const registrations = await prisma.registration.findMany({
    where: {
      userId: user.id,
      event: {
        startTime: {
          gte: new Date(),
        },
      },
    },
    include: {
      event: {
        include: {
          scheduleItems: {
            orderBy: [{ startTime: 'asc' }],
          },
        },
      },
    },
    orderBy: {
      event: {
        startTime: 'asc',
      },
    },
  });

  return (
    <AppLayout title="My Schedule">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
              My Schedule
            </h1>
            <p className="text-white/80">
              View agenda for your upcoming events
            </p>
          </div>

          {/* Events with Schedules */}
          {registrations.length === 0 ? (
            <GlassCard className="p-12">
              <div className="text-center">
                <span className="material-symbols-outlined text-gray-400 dark:text-gray-600 text-6xl mb-4">
                  event_busy
                </span>
                <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                  No upcoming events
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Register for events to view their schedules
                </p>
                <Link href="/events">
                  <button className="h-12 px-6 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
                    Browse Events
                  </button>
                </Link>
              </div>
            </GlassCard>
          ) : (
            <div className="space-y-8">
              {registrations.map((registration) => {
                const { event } = registration;
                const hasSchedule = event.scheduleItems.length > 0;

                return (
                  <div key={registration.id} className="space-y-4">
                    {/* Event Header */}
                    <div className="space-y-3">
                      <div>
                        <h2 className="text-xl md:text-2xl font-bold text-white">
                          {event.title}
                        </h2>
                        <p className="text-sm md:text-base text-white/80">
                          {new Date(event.startTime).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <ScheduleCalendarButtons
                          event={{
                            slug: event.slug,
                            title: event.title,
                            description: event.description,
                            startTime: event.startTime.toISOString(),
                            endTime: event.endTime.toISOString(),
                            venue: event.venue,
                          }}
                          scheduleItems={event.scheduleItems.map(item => ({
                            title: item.title,
                            description: item.description || '',
                            startTime: item.startTime.toISOString(),
                            endTime: item.endTime.toISOString(),
                            location: item.location || event.venue,
                          }))}
                        />
                        <Link href={`/events/${event.slug}`} className="w-full sm:w-auto">
                          <button className="w-full h-10 px-4 rounded-xl bg-white/20 text-white font-semibold hover:bg-white/30 transition-colors">
                            View Event
                          </button>
                        </Link>
                      </div>
                    </div>

                    {/* Schedule Items */}
                    {hasSchedule ? (
                      <div className="space-y-3">
                        {event.scheduleItems.map((item) => (
                          <GlassCard key={item.id} className="p-3 md:p-4">
                            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                              <div className="flex-shrink-0 text-center sm:min-w-[80px]">
                                <p className="text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-300">
                                  {new Date(item.startTime).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  {new Date(item.endTime).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </p>
                              </div>

                              <div className="hidden sm:block h-full w-px bg-gray-300 dark:bg-gray-700"></div>

                              <div className="flex-1 min-w-0">
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
                                  <h4 className="font-bold text-gray-900 dark:text-white break-words">
                                    {item.title}
                                  </h4>
                                  {item.type && (
                                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 w-fit">
                                      {item.type}
                                    </span>
                                  )}
                                </div>
                                {item.speaker && (
                                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-1">
                                    by {item.speaker}
                                  </p>
                                )}
                                {item.description && (
                                  <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-2 break-words">
                                    {item.description}
                                  </p>
                                )}
                                {item.location && (
                                  <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                                    <span className="material-symbols-outlined text-base">
                                      location_on
                                    </span>
                                    <span className="break-words">{item.location}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </GlassCard>
                        ))}
                      </div>
                    ) : (
                      <GlassCard className="p-8">
                        <div className="text-center">
                          <span className="material-symbols-outlined text-gray-400 dark:text-gray-600 text-4xl mb-2">
                            event_note
                          </span>
                          <p className="text-gray-600 dark:text-gray-400">
                            Schedule not yet published
                          </p>
                        </div>
                      </GlassCard>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
