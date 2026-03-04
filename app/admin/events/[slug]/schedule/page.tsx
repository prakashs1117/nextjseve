import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import ScheduleManager from '@/components/admin/ScheduleManager';

export const dynamic = 'force-dynamic';

export default async function AdminEventSchedulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  if (!session?.user?.email) {
    redirect('/auth/signin');
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user || user.role !== 'ADMIN') {
    redirect('/');
  }

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      scheduleItems: {
        orderBy: [{ order: 'asc' }, { startTime: 'asc' }],
      },
    },
  });

  if (!event) {
    redirect('/admin/events');
  }

  return (
    <AppLayout title="Manage Schedule">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Link href={`/admin/events/${slug}`}>
                <span className="material-symbols-outlined text-white dark:text-gray-300 cursor-pointer hover:text-white/80">
                  arrow_back
                </span>
              </Link>
              <h1 className="text-3xl lg:text-4xl font-bold text-white">
                Manage Schedule
              </h1>
            </div>
            <p className="text-white/80">{event.title}</p>
          </div>

          {/* Event Info Card */}
          <GlassCard className="p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                  Event Date
                </p>
                <p className="font-bold text-gray-900 dark:text-white">
                  {new Date(event.startTime).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                  Duration
                </p>
                <p className="font-bold text-gray-900 dark:text-white">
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
                <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                  Schedule Items
                </p>
                <p className="font-bold text-gray-900 dark:text-white">
                  {event.scheduleItems.length} sessions
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Schedule Manager */}
          <ScheduleManager
            eventId={event.id}
            eventSlug={slug}
            eventStartTime={event.startTime}
            eventEndTime={event.endTime}
            initialScheduleItems={JSON.parse(JSON.stringify(event.scheduleItems))}
          />
        </div>
      </div>
    </AppLayout>
  );
}
