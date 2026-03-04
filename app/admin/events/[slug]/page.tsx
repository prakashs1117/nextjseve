import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

export default async function EventDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      _count: {
        select: {
          registrations: true,
          feedback: true,
          posts: true,
          hotelAssignments: true,
        },
      },
    },
  });

  if (!event) {
    notFound();
  }

  // Get registration stats
  const registrationStats = await prisma.registration.groupBy({
    by: ['status'],
    where: { eventId: event.id },
    _count: true,
  });

  const stats = {
    pending: registrationStats.find(s => s.status === 'PENDING')?._count || 0,
    confirmed: registrationStats.find(s => s.status === 'CONFIRMED')?._count || 0,
    waitlisted: registrationStats.find(s => s.status === 'WAITLISTED')?._count || 0,
    cancelled: registrationStats.find(s => s.status === 'CANCELLED')?._count || 0,
    checkedIn: registrationStats.find(s => s.status === 'CHECKED_IN')?._count || 0,
  };

  const totalRegistrations = event._count.registrations;
  const totalFeedback = event._count.feedback;
  const totalPosts = event._count.posts;
  const totalHotels = event._count.hotelAssignments;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Event Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Overview and statistics for {event.title}
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Registrations</p>
              <p className="text-3xl font-bold text-[#0d0d1b] dark:text-white mt-1">
                {totalRegistrations}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                / {event.capacity} capacity
              </p>
            </div>
            <span className="material-symbols-outlined text-4xl text-theme-primary">
              how_to_reg
            </span>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Checked In</p>
              <p className="text-3xl font-bold text-[#0d0d1b] dark:text-white mt-1">
                {stats.checkedIn}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {totalRegistrations > 0 ? Math.round((stats.checkedIn / totalRegistrations) * 100) : 0}% of total
              </p>
            </div>
            <span className="material-symbols-outlined text-4xl text-blue-600">
              qr_code_scanner
            </span>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Hotel Assignments</p>
              <p className="text-3xl font-bold text-[#0d0d1b] dark:text-white mt-1">
                {totalHotels}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {stats.confirmed > 0 ? Math.round((totalHotels / stats.confirmed) * 100) : 0}% assigned
              </p>
            </div>
            <span className="material-symbols-outlined text-4xl text-orange-600">
              hotel
            </span>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Feedback Received</p>
              <p className="text-3xl font-bold text-[#0d0d1b] dark:text-white mt-1">
                {totalFeedback}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                responses
              </p>
            </div>
            <span className="material-symbols-outlined text-4xl text-green-600">
              reviews
            </span>
          </div>
        </GlassCard>
      </div>

      {/* Registration Status Breakdown */}
      <GlassCard className="p-6">
        <h2 className="text-xl font-semibold text-[#0d0d1b] dark:text-white mb-4">
          Registration Status
        </h2>
        <div className="grid gap-4 md:grid-cols-5">
          <Link href={`/admin/events/${slug}/registrations?status=PENDING`}>
            <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors cursor-pointer">
              <p className="text-sm text-orange-700 dark:text-orange-400">Pending</p>
              <p className="text-2xl font-bold text-orange-700 dark:text-orange-400 mt-1">
                {stats.pending}
              </p>
            </div>
          </Link>

          <Link href={`/admin/events/${slug}/registrations?status=CONFIRMED`}>
            <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors cursor-pointer">
              <p className="text-sm text-green-700 dark:text-green-400">Confirmed</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-400 mt-1">
                {stats.confirmed}
              </p>
            </div>
          </Link>

          <Link href={`/admin/events/${slug}/registrations?status=WAITLISTED`}>
            <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors cursor-pointer">
              <p className="text-sm text-yellow-700 dark:text-yellow-400">Waitlisted</p>
              <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-400 mt-1">
                {stats.waitlisted}
              </p>
            </div>
          </Link>

          <Link href={`/admin/events/${slug}/registrations?status=CHECKED_IN`}>
            <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors cursor-pointer">
              <p className="text-sm text-blue-700 dark:text-blue-400">Checked In</p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400 mt-1">
                {stats.checkedIn}
              </p>
            </div>
          </Link>

          <Link href={`/admin/events/${slug}/registrations?status=CANCELLED`}>
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer">
              <p className="text-sm text-gray-700 dark:text-gray-400">Cancelled</p>
              <p className="text-2xl font-bold text-gray-700 dark:text-gray-400 mt-1">
                {stats.cancelled}
              </p>
            </div>
          </Link>
        </div>
      </GlassCard>

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h2 className="text-xl font-semibold text-[#0d0d1b] dark:text-white mb-4">
          Quick Actions
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Link href={`/admin/events/${slug}/registrations`}>
            <Button className="w-full" variant="outline">
              <span className="material-symbols-outlined mr-2">how_to_reg</span>
              Manage Registrations
            </Button>
          </Link>

          <Link href={`/admin/events/${slug}/hotels`}>
            <Button className="w-full" variant="outline">
              <span className="material-symbols-outlined mr-2">hotel</span>
              Assign Hotels
            </Button>
          </Link>

          <Link href={`/admin/events/${slug}/checkin`}>
            <Button className="w-full" variant="outline">
              <span className="material-symbols-outlined mr-2">qr_code_scanner</span>
              Check-in Attendees
            </Button>
          </Link>

          <Link href={`/admin/events/${slug}/feed`}>
            <Button className="w-full" variant="outline">
              <span className="material-symbols-outlined mr-2">admin_panel_settings</span>
              Moderate Feed
            </Button>
          </Link>

          <Link href={`/admin/events/${slug}/feedback`}>
            <Button className="w-full" variant="outline">
              <span className="material-symbols-outlined mr-2">reviews</span>
              View Feedback
            </Button>
          </Link>

          <Link href={`/admin/events/${slug}/settings`}>
            <Button className="w-full" variant="outline">
              <span className="material-symbols-outlined mr-2">settings</span>
              Event Settings
            </Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}
