import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import FeedbackManagementList from '@/components/admin/FeedbackManagementList';

export const dynamic = 'force-dynamic';

export default async function EventFeedbackPage({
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            Feedback Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            View and analyze feedback for {event.title}
          </p>
        </div>
        <button className="flex items-center gap-2 h-10 px-5 rounded-xl border border-theme-primary text-theme-primary font-semibold hover:bg-theme-primary/5 transition-colors">
          <span className="material-symbols-outlined text-xl">download</span>
          Export CSV
        </button>
      </div>

      <FeedbackManagementList eventId={event.id} />
    </div>
  );
}
