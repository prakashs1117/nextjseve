import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import FeedModerationList from '@/components/admin/FeedModerationList';

export const dynamic = 'force-dynamic';

export default async function EventFeedPage({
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
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Feed Moderation
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Review and moderate posts from attendees at {event.title}
        </p>
      </div>

      <FeedModerationList eventId={event.id} />
    </div>
  );
}
