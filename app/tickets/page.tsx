import Link from 'next/link';
import Image from 'next/image';
import { redirect } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { generateQRCode } from '@/lib/qr';

export const dynamic = 'force-dynamic';

export default async function TicketsPage() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/auth/signin');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    redirect('/auth/signin');
  }

  // Fetch user's registrations with event details
  const registrations = await prisma.registration.findMany({
    where: {
      userId: user.id,
      status: {
        in: ['CONFIRMED', 'CHECKED_IN'],
      },
    },
    include: {
      event: {
        include: {
          tags: {
            include: {
              tag: true,
            },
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

  // Generate QR codes for all registrations
  const registrationsWithQR = await Promise.all(
    registrations.map(async (registration) => {
      const qrCodeDataUrl = await generateQRCode(registration.qrToken);
      return {
        ...registration,
        qrCodeDataUrl,
      };
    })
  );

  return (
    <AppLayout title="My Tickets">
      <div className="bg-hero-gradient min-h-screen">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Page Header */}
            <div className="mb-6">
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                My Tickets
              </h1>
              <p className="text-white/80">
                Your event tickets and QR codes for check-in
              </p>
            </div>

            {registrationsWithQR.length === 0 ? (
              /* No Tickets Card */
              <GlassCard className="p-12">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-theme-primary to-theme-primary-hover mb-6">
                    <span className="material-symbols-outlined text-white text-6xl">
                      confirmation_number
                    </span>
                  </div>
                  <h2 className="text-3xl font-bold text-[#0d0d1b] dark:text-white mb-4">
                    No Tickets Yet
                  </h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                    Register for events to get your tickets with QR codes for easy check-in.
                  </p>

                  {/* CTA Buttons */}
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link href="/events">
                      <button className="flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
                        <span className="material-symbols-outlined text-xl">explore</span>
                        Browse Events
                      </button>
                    </Link>
                  </div>
                </div>
              </GlassCard>
            ) : (
              /* Tickets List */
              <div className="space-y-4">
                {registrationsWithQR.map((registration) => {
                  const event = registration.event;
                  const isUpcoming = new Date(event.startTime) > new Date();
                  const isCheckedIn = registration.status === 'CHECKED_IN';

                  return (
                    <GlassCard key={registration.id} className="p-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Event Details */}
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                                {event.title}
                              </h3>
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
                            </div>
                            <div>
                              {isCheckedIn ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs font-semibold">
                                  <span className="material-symbols-outlined text-sm">check_circle</span>
                                  Checked In
                                </span>
                              ) : isUpcoming ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                                  <span className="material-symbols-outlined text-sm">event</span>
                                  Upcoming
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-300 text-xs font-semibold">
                                  <span className="material-symbols-outlined text-sm">history</span>
                                  Past
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                              <span className="material-symbols-outlined text-theme-primary text-base">
                                calendar_today
                              </span>
                              <span>
                                {new Date(event.startTime).toLocaleDateString('en-US', {
                                  weekday: 'long',
                                  month: 'long',
                                  day: 'numeric',
                                  year: 'numeric',
                                })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                              <span className="material-symbols-outlined text-theme-primary text-base">
                                schedule
                              </span>
                              <span>
                                {new Date(event.startTime).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                              <span className="material-symbols-outlined text-theme-primary text-base">
                                location_on
                              </span>
                              <span>{event.venue}</span>
                            </div>
                          </div>

                          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <Link href={`/events/${event.slug}`}>
                              <button className="text-theme-primary font-semibold text-sm hover:underline">
                                View Event Details →
                              </button>
                            </Link>
                          </div>
                        </div>

                        {/* QR Code */}
                        <div className="lg:w-48 flex flex-col items-center justify-center">
                          <div className="bg-white p-4 rounded-xl">
                            {registration.qrCodeDataUrl ? (
                              <Image
                                src={registration.qrCodeDataUrl}
                                alt="QR Code"
                                width={160}
                                height={160}
                                className="rounded-lg"
                              />
                            ) : (
                              <div className="w-40 h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                                <div className="text-center">
                                  <span className="material-symbols-outlined text-gray-400 text-6xl">
                                    qr_code_2
                                  </span>
                                </div>
                              </div>
                            )}
                            <p className="text-center text-[10px] text-gray-500 font-mono mt-2 break-all">
                              {registration.qrToken.slice(0, 16)}...
                            </p>
                          </div>
                          <p className="text-xs text-center text-gray-600 dark:text-gray-400 mt-2">
                            Show at entrance
                          </p>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
