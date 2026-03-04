import { redirect } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireSession } from '@/lib/auth';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import FeedPostForm from '@/components/feed/FeedPostForm';
import UnifiedFeedList from '@/components/feed/UnifiedFeedList';

export const dynamic = 'force-dynamic';

export default async function EventFeedPage({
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
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  if (!event) {
    redirect('/events');
  }

  // Check if user is registered for this event
  const registration = await prisma.registration.findFirst({
    where: {
      userId: user.id,
      eventId: event.id,
    },
  });

  // Check if feed is enabled
  if (!event.enableFeed) {
    redirect(`/events/${slug}`);
  }

  // Fetch posts
  const posts = await prisma.post.findMany({
    where: {
      eventId: event.id,
      ...(event.requirePostModeration ? { status: 'APPROVED' } : {}),
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          company: true,
          designation: true,
        },
      },
      _count: {
        select: {
          reactions: true,
          comments: true,
        },
      },
      reactions: {
        where: { userId: user.id },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <AppLayout title="Event Feed">
      <div className="min-h-screen bg-[#f8f7fa] dark:bg-[#0e0c1a]">
        <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-[#0d0d1b] dark:text-white mb-2">
              Event Feed
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Share your thoughts and connect with other attendees
            </p>
          </div>

          {/* Registration Status Banner */}
          {!registration && (
            <GlassCard className="p-4 border-2 border-orange-500 bg-orange-50/80 dark:bg-orange-900/20">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-orange-600 text-2xl">
                  info
                </span>
                <div>
                  <p className="font-semibold text-orange-800 dark:text-orange-300">
                    Register to participate
                  </p>
                  <p className="text-sm text-orange-700 dark:text-orange-400">
                    You need to register for this event to post and interact.
                  </p>
                </div>
                <Link href={`/events/${slug}/register`} className="ml-auto">
                  <button className="h-10 px-5 rounded-xl bg-orange-600 text-white font-semibold hover:bg-orange-700 transition-colors whitespace-nowrap">
                    Register Now
                  </button>
                </Link>
              </div>
            </GlassCard>
          )}

          {/* Post Form */}
          {registration && (
            <FeedPostForm
              eventId={event.id}
              userId={user.id}
              requireModeration={event.requirePostModeration}
            />
          )}

          {/* Moderation Notice */}
          {event.requirePostModeration && registration && (
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-base">
                  admin_panel_settings
                </span>
                Posts are moderated and will appear after admin approval
              </p>
            </div>
          )}

          {/* Posts List */}
          <UnifiedFeedList
            initialPosts={posts as any}
            eventSlug={slug}
            currentUserId={user.id}
            isAdmin={false}
          />
        </div>
      </div>
      </div>
    </AppLayout>
  );
}
