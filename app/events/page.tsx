import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { GlassCard } from '@/components/ui/glass-card';
import { AppLayout } from '@/components/layout/AppLayout';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const events = await prisma?.event?.findMany({
    where: {
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
      startTime: {
        gte: new Date(),
      },
    },
    orderBy: { startTime: 'asc' },
    take: 20,
    include: {
      tags: {
        include: { tag: true },
      },
      _count: {
        select: {
          registrations: {
            where: { status: 'CONFIRMED' },
          },
        },
      },
    },
  });

  return (
    <AppLayout title="Events">
      <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a]">
        {/* Header */}
        <div className="bg-hero-gradient p-6 pb-8">
          <h1 className="text-white text-2xl font-bold text-center mb-2">
            All Events
          </h1>
          <p className="text-white/80 text-center text-sm">
            Browse and register for upcoming events
          </p>
        </div>

        {/* Events Grid */}
        <main className="container mx-auto px-4 py-6 max-w-6xl">
          {events.length === 0 ? (
            <div className="text-center py-16">
              <span className="material-symbols-outlined text-gray-300 text-6xl mb-4">
                event_busy
              </span>
              <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-400">
                No Events Available
              </h3>
              <p className="text-gray-500 dark:text-gray-500 mt-2">
                Check back later for upcoming events
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const isFull = event._count.registrations >= event.capacity;

                return (
                  <Link key={event.id} href={`/events/${event.slug}`}>
                    <GlassCard className="overflow-hidden hover:shadow-xl transition-all cursor-pointer group">
                      {event.bannerPath && (
                        <div className="relative h-48 overflow-hidden">
                          <Image
                            src={event.bannerPath}
                            alt={event.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          {isFull && (
                            <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                              Full
                            </div>
                          )}
                        </div>
                      )}

                      <div className="p-6">
                        <h3 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-2 group-hover:text-theme-primary transition-colors">
                          {event.title}
                        </h3>

                        {event.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {event.tags.map((eventTag) => (
                              <span
                                key={eventTag.tag.id}
                                className="bg-theme-primary/10 text-theme-primary px-2 py-0.5 rounded-full text-xs font-semibold"
                              >
                                {eventTag.tag.name}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 mb-4">
                          {event.description}
                        </p>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <span className="material-symbols-outlined text-theme-primary text-base">
                              calendar_today
                            </span>
                            <span>
                              {new Date(event.startTime).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <span className="material-symbols-outlined text-theme-primary text-base">
                              location_on
                            </span>
                            <span className="line-clamp-1">{event.venue}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <span className="material-symbols-outlined text-theme-primary text-base">
                              groups
                            </span>
                            <span>
                              {event._count.registrations} / {event.capacity}{' '}
                              registered
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                          <div className="flex items-center justify-between">
                            <span className="text-theme-primary font-bold text-sm">
                              {isFull ? 'Waitlist' : 'Register Now'}
                            </span>
                            <span className="material-symbols-outlined text-theme-primary">
                              arrow_forward
                            </span>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </AppLayout>
  );
}
