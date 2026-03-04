import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { generateQRCode } from '@/lib/qr';

export const dynamic = 'force-dynamic';

export default async function RegistrationConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ registration?: string }>;
}) {
  const { slug } = await params;
  const { registration: registrationId } = await searchParams;

  if (!registrationId) {
    redirect(`/events/${slug}`);
  }

  // Fetch registration with event and user details
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: {
      event: true,
      user: true,
    },
  });

  if (!registration || registration.event.slug !== slug) {
    notFound();
  }

  const event = registration.event;
  const isConfirmed = registration.status === 'CONFIRMED';
  const isWaitlisted = registration.status === 'WAITLISTED';

  // Generate QR code
  const qrCodeDataUrl = isConfirmed ? await generateQRCode(registration.qrToken) : null;

  return (
    <AppLayout title="Registration Confirmed">
      <div className="min-h-screen bg-hero-gradient">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500 mb-4">
              <span className="material-symbols-outlined text-white text-5xl">
                check_circle
              </span>
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
              {isConfirmed ? 'Registration Confirmed!' : 'You\'re on the Waitlist'}
            </h1>
            <p className="text-white/80">
              {isConfirmed
                ? 'Your spot is reserved. Check your email for details.'
                : 'We\'ll notify you if a spot becomes available.'}
            </p>
          </div>

          {/* Event Details Card */}
          <GlassCard className="p-6 mb-6">
            <h2 className="text-[#0d0d1b] dark:text-white text-xl font-bold mb-4">
              Event Details
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                  Event
                </p>
                <p className="text-[#0d0d1b] dark:text-white font-medium">
                  {event.title}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                  Date & Time
                </p>
                <p className="text-[#0d0d1b] dark:text-white font-medium">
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
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                  Venue
                </p>
                <p className="text-[#0d0d1b] dark:text-white font-medium">
                  {event.venue}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                  Status
                </p>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span className="text-green-700 dark:text-green-300 font-semibold text-sm">
                    {isConfirmed ? 'Confirmed' : 'Waitlisted'}
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* QR Code Card */}
          {isConfirmed && qrCodeDataUrl && (
            <GlassCard className="p-6 mb-6">
              <h2 className="text-[#0d0d1b] dark:text-white text-xl font-bold mb-4 text-center">
                Your Entry Ticket
              </h2>
              <div className="bg-white p-6 rounded-xl mx-auto max-w-xs">
                <div className="aspect-square w-full bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <Image
                    src={qrCodeDataUrl}
                    alt="QR Code"
                    width={256}
                    height={256}
                    className="w-full h-full"
                  />
                </div>
                <p className="text-center text-xs text-gray-500 font-mono">
                  {registration.qrToken}
                </p>
              </div>
              <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
                Show this QR code at the event entrance for check-in
              </p>
            </GlassCard>
          )}

          {/* Registration Info Card */}
          <GlassCard className="p-6 mb-6">
            <h2 className="text-[#0d0d1b] dark:text-white text-xl font-bold mb-4">
              Registration Information
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                  Name
                </p>
                <p className="text-[#0d0d1b] dark:text-white font-medium">
                  {registration.user.email}
                </p>
              </div>
              {registration.user.company && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                    Company
                  </p>
                  <p className="text-[#0d0d1b] dark:text-white font-medium">
                    {registration.user.company}
                  </p>
                </div>
              )}
              {registration.user.designation && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                    Designation
                  </p>
                  <p className="text-[#0d0d1b] dark:text-white font-medium">
                    {registration.user.designation}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-semibold mb-1">
                  Registration Date
                </p>
                <p className="text-[#0d0d1b] dark:text-white font-medium">
                  {new Date(registration.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Next Steps Card */}
          <GlassCard className="p-6 mb-6">
            <h2 className="text-[#0d0d1b] dark:text-white text-xl font-bold mb-4">
              What's Next?
            </h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                  email
                </span>
                <div>
                  <p className="text-[#0d0d1b] dark:text-white font-semibold">
                    Check your email
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    We've sent a confirmation email with your ticket and calendar invite
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                  calendar_add_on
                </span>
                <div>
                  <p className="text-[#0d0d1b] dark:text-white font-semibold">
                    Add to calendar
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Save the event to your calendar so you don't miss it
                  </p>
                </div>
              </li>
              {isConfirmed && (
                <li className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-theme-primary text-xl mt-0.5">
                    qr_code_scanner
                  </span>
                  <div>
                    <p className="text-[#0d0d1b] dark:text-white font-semibold">
                      Save your QR code
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Screenshot or save the QR code for quick check-in at the event
                    </p>
                  </div>
                </li>
              )}
            </ul>
          </GlassCard>

          {/* Action Buttons */}
          <div className="space-y-3 pb-8">
            <Link href={`/events/${slug}`}>
              <button className="w-full h-12 rounded-xl bg-white/20 backdrop-blur-sm text-white font-bold text-base hover:bg-white/30 transition-all flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-xl">
                  info
                </span>
                View Event Details
              </button>
            </Link>
            {event.enableFeed && (
              <Link href={`/events/${slug}/feed`}>
                <button className="w-full h-12 rounded-xl bg-white/20 backdrop-blur-sm text-white font-bold text-base hover:bg-white/30 transition-all flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined text-xl">
                    forum
                  </span>
                  Join Event Feed
                </button>
              </Link>
            )}
            <Link href="/events">
              <button className="w-full h-12 rounded-xl border-2 border-white/30 text-white font-semibold text-base hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-xl">
                  arrow_back
                </span>
                Browse More Events
              </button>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
