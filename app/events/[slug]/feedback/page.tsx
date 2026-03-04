import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import FeedbackForm from '@/components/feedback/FeedbackForm';

export const dynamic = 'force-dynamic';

export default async function EventFeedbackPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await requireSession();

  const user = await prisma.user.findUnique({
    where: { email: session.user?.email! },
  });

  if (!user) {
    redirect('/auth/signin');
  }

  const event = await prisma.event.findUnique({
    where: { slug },
  });

  if (!event) {
    redirect('/events');
  }

  // Check if feedback is enabled
  if (!event.enableFeedback) {
    return (
      <AppLayout title="Feedback Not Available">
        <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a] py-6">
          <div className="container mx-auto px-4 max-w-2xl">
            <GlassCard className="p-6 text-center">
              <span className="material-symbols-outlined text-6xl text-gray-400 mb-4">
                feedback
              </span>
              <h1 className="text-2xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                Feedback Not Available
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Feedback is not enabled for this event.
              </p>
            </GlassCard>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Check if user is registered and checked in
  const registration = await prisma.registration.findUnique({
    where: {
      userId_eventId: {
        userId: user.id,
        eventId: event.id,
      },
    },
  });

  if (!registration || registration.status !== 'CHECKED_IN') {
    return (
      <AppLayout title="Feedback Not Available">
        <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a] py-6">
          <div className="container mx-auto px-4 max-w-2xl">
            <GlassCard className="p-6 text-center">
              <span className="material-symbols-outlined text-6xl text-yellow-500 mb-4">
                lock
              </span>
              <h1 className="text-2xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                Check-in Required
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                You must be checked in to this event to submit feedback.
              </p>
            </GlassCard>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Check if user already submitted feedback
  const existingFeedback = await prisma.feedback.findUnique({
    where: {
      eventId_userId: {
        eventId: event.id,
        userId: user.id,
      },
    },
  });

  return (
    <AppLayout title={`Feedback - ${event.title}`}>
      <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a] py-6">
        <div className="container mx-auto px-4 max-w-2xl">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white mb-2">
              Event Feedback
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              {event.title}
            </p>
          </div>

          {existingFeedback ? (
            <GlassCard className="p-6">
              <div className="text-center">
                <span className="material-symbols-outlined text-6xl text-green-500 mb-4">
                  check_circle
                </span>
                <h2 className="text-2xl font-bold text-[#0d0d1b] dark:text-white mb-2">
                  Thank You!
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  You have already submitted feedback for this event.
                </p>

                {/* Show submitted feedback */}
                <div className="mt-6 text-left bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4">
                  <h3 className="font-semibold text-[#0d0d1b] dark:text-white mb-3">
                    Your Feedback
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">Overall Rating:</span>
                      <div className="flex gap-1 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`material-symbols-outlined text-xl ${
                              star <= existingFeedback.overallRating
                                ? 'text-yellow-500'
                                : 'text-gray-300 dark:text-gray-600'
                            }`}
                          >
                            star
                          </span>
                        ))}
                      </div>
                    </div>
                    {existingFeedback.comments && (
                      <div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Comments:</span>
                        <p className="text-[#0d0d1b] dark:text-white mt-1">
                          {existingFeedback.comments}
                        </p>
                      </div>
                    )}
                    {existingFeedback.suggestions && (
                      <div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">Suggestions:</span>
                        <p className="text-[#0d0d1b] dark:text-white mt-1">
                          {existingFeedback.suggestions}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </GlassCard>
          ) : (
            <GlassCard className="p-6">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                We'd love to hear your thoughts about this event. Your feedback helps us improve future events.
              </p>
              <FeedbackForm eventId={event.id} eventSlug={event.slug} />
            </GlassCard>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
