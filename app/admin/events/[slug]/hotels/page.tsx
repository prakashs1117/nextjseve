import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import HotelAssignmentsTabs from '@/components/admin/HotelAssignmentsTabs';

export const dynamic = 'force-dynamic';

export default async function HotelAssignmentsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
      startTime: true,
      endTime: true,
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Hotel Assignments
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Assign hotels to registered attendees for {event.title}
        </p>
      </div>

      <HotelAssignmentsTabs
        eventId={event.id}
        eventSlug={event.slug}
        eventTitle={event.title}
        eventStartTime={event.startTime}
        eventEndTime={event.endTime}
      />
    </div>
  );
}
