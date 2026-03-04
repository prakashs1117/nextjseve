import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import EventForm from '@/components/admin/EventForm';

export const dynamic = 'force-dynamic';

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      tags: {
        include: { tag: true },
      },
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Event</h1>
        <p className="text-gray-500 mt-2">Update event details</p>
      </div>

      <EventForm event={event} isEdit />
    </div>
  );
}
