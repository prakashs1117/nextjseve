import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { GlassCard } from '@/components/ui/glass-card';
import { AppLayout } from '@/components/layout/AppLayout';
import { auth } from '@/auth';
import { generateGoogleCalendarLink } from '@/lib/calendar';
import EventActionButtons from '@/components/events/EventActionButtons';
import EventMapWrapper from '@/components/map/EventMapWrapper';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const event = await prisma.event.findUnique({
    where: { slug },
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

  if (!event || event.status !== 'PUBLISHED' || event.visibility !== 'PUBLIC') {
    notFound();
  }

  // Check if current user is registered
  let userRegistration = null;
  if (session?.user?.email) {
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (user) {
      userRegistration = await prisma.registration.findUnique({
        where: {
          userId_eventId: {
            userId: user.id,
            eventId: event.id,
          },
        },
      });
    }
  }

  const availableSeats = event.capacity - event._count.registrations;
  const isFull = availableSeats <= 0;
  const isPast = new Date(event.startTime) < new Date();
  const isRegistered = !!userRegistration;

  // Generate Google Calendar link
  const googleCalendarLink = generateGoogleCalendarLink({
    title: event.title,
    description: event.description,
    startTime: event.startTime,
    endTime: event.endTime,
    venue: event.venue,
  });

  return (
    <AppLayout title={event.title}>
      <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a]">
      {/* Header with Banner */}
      <div className="relative">
        {event.bannerPath ? (
          <div className="relative h-64 md:h-96 w-full">
            <Image
              src={event.bannerPath}
              alt={event.title}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

            {/* Back Button */}
            {/* <div className="absolute top-4 left-4 z-10">
              <Link href="/events">
                <button className="flex items-center justify-center size-10 rounded-full bg-white/20 text-white backdrop-blur-sm hover:bg-white/30 transition-colors">
                  <span className="material-symbols-outlined text-[24px]">
                    arrow_back_ios
                  </span>
                </button>
              </Link>
            </div> */}

            {/* Status Badge */}
            {(isFull || isPast) && (
              <div className="absolute top-4 right-4 z-10">
                <div className={`px-4 py-2 rounded-full font-bold text-sm ${
                  isPast ? 'bg-gray-500' : 'bg-red-500'
                } text-white backdrop-blur-sm`}>
                  {isPast ? 'Ended' : 'Full'}
                </div>
              </div>
            )}

            {/* Title Overlay */}
            <div className="absolute bottom-6 left-6 right-6 z-10">
              <h1 className="text-white text-3xl md:text-4xl font-bold mb-3">
                {event.title}
              </h1>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((eventTag) => (
                  <span
                    key={eventTag.tag.id}
                    className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold"
                  >
                    {eventTag.tag.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-hero-gradient p-6 pb-8">
            <div className="flex items-center gap-3 mb-4">
              <Link href="/events">
                <span className="material-symbols-outlined text-white text-[28px] cursor-pointer">
                  arrow_back_ios
                </span>
              </Link>
            </div>
            <h1 className="text-white text-3xl font-bold mb-3">{event.title}</h1>
            <div className="flex flex-wrap gap-2">
              {event.tags.map((eventTag) => (
                <span
                  key={eventTag.tag.id}
                  className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-semibold"
                >
                  {eventTag.tag.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <main className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Info */}
            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="material-symbols-outlined text-theme-primary text-xl">
                  info
                </span>
                <h2 className="text-[#0d0d1b] dark:text-white text-xl font-bold">
                  About This Event
                </h2>
              </div>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                {event.description}
              </p>
            </GlassCard>

            {/* Location Map */}
            {event.latitude && event.longitude && (
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-theme-primary text-xl">
                    location_on
                  </span>
                  <h2 className="text-[#0d0d1b] dark:text-white text-xl font-bold">
                    Location
                  </h2>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-4 font-medium">
                  {event.venue}
                </p>
                <EventMapWrapper
                  latitude={event.latitude}
                  longitude={event.longitude}
                  venue={event.venue}
                />
              </GlassCard>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Event Details Card */}
            <GlassCard className="p-5">
              <h3 className="text-[#0d0d1b] dark:text-white text-lg font-bold mb-4">
                Event Details
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                    calendar_today
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-500 dark:text-gray-400">
                      Date & Time
                    </p>
                    <p className="text-[#0d0d1b] dark:text-white font-medium mt-1">
                      {new Date(event.startTime).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      {new Date(event.startTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      -{' '}
                      {new Date(event.endTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                    location_on
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-500 dark:text-gray-400">
                      Venue
                    </p>
                    <p className="text-[#0d0d1b] dark:text-white font-medium mt-1">
                      {event.venue}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                    groups
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-500 dark:text-gray-400">
                      Capacity
                    </p>
                    <p className="text-[#0d0d1b] dark:text-white font-medium mt-1">
                      {event._count.registrations} / {event.capacity} registered
                    </p>
                    {!isFull && (
                      <p className="text-green-600 dark:text-green-400 text-sm font-semibold">
                        {availableSeats} seats available
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                    public
                  </span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm text-gray-500 dark:text-gray-400">
                      Timezone
                    </p>
                    <p className="text-[#0d0d1b] dark:text-white font-medium mt-1">
                      {event.timezone}
                    </p>
                  </div>
                </div>
              </div>
            </GlassCard>

            {/* Registration Card */}
            <GlassCard className="p-5">
              <div className="space-y-3">
                {isPast ? (
                  <button
                    disabled
                    className="w-full h-12 rounded-xl bg-gray-400 text-white font-bold text-base cursor-not-allowed opacity-50"
                  >
                    Event Has Ended
                  </button>
                ) : isRegistered ? (
                  <button
                    disabled
                    className="w-full h-12 rounded-xl bg-green-600 text-white font-bold text-base cursor-not-allowed opacity-75 flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-xl">
                      check_circle
                    </span>
                    Already Registered
                  </button>
                ) : isFull ? (
                  <button
                    disabled
                    className="w-full h-12 rounded-xl bg-red-500 text-white font-bold text-base cursor-not-allowed opacity-50"
                  >
                    Event Full
                  </button>
                ) : (
                  <>
                    <Link href={`/events/${event.slug}/register`}>
                      <button className="w-full h-12 rounded-xl bg-theme-primary text-white font-bold text-base shadow-lg shadow-primary/20 hover:bg-theme-primary-hover transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-xl">
                          how_to_reg
                        </span>
                        Register Now
                      </button>
                    </Link>
                    <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                      Free registration • Instant confirmation
                    </p>
                  </>
                )}

                <div className="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                  {event.enableFeed && isRegistered && (
                    <Link href={`/events/${event.slug}/feed`}>
                      <button className="w-full h-10 rounded-lg bg-theme-primary text-white font-semibold text-sm hover:bg-theme-primary-hover transition-colors flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-base">
                          forum
                        </span>
                        Join Event Feed
                      </button>
                    </Link>
                  )}

                  {event.enableFeedback && userRegistration?.status === 'CHECKED_IN' && (
                    <Link href={`/events/${event.slug}/feedback`}>
                      <button className="w-full h-10 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold text-sm hover:from-purple-600 hover:to-pink-600 transition-colors flex items-center justify-center gap-2">
                        <span className="material-symbols-outlined text-base">
                          reviews
                        </span>
                        Submit Feedback
                      </button>
                    </Link>
                  )}

                <EventActionButtons
                  eventSlug={event.slug}
                  eventTitle={event.title}
                  eventDescription={event.description}
                  googleCalendarLink={googleCalendarLink}
                  enableFeed={event.enableFeed}
                  isRegistered={isRegistered}
                />
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </main>
      </div>
    </AppLayout>
  );
}
