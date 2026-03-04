import { redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import AdminFeedWrapper from '@/components/admin/AdminFeedWrapper';

export const dynamic = 'force-dynamic';

export default async function AdminPostsPage() {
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

  // Fetch pending posts
  const pendingPosts = await prisma.post.findMany({
    where: {
      status: 'PENDING',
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
      event: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
      _count: {
        select: {
          reactions: true,
          comments: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <AppLayout title="Post Moderation">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <Link href="/admin">
                <span className="material-symbols-outlined text-white dark:text-gray-300 cursor-pointer hover:text-white/80">
                  arrow_back
                </span>
              </Link>
              <h1 className="text-3xl lg:text-4xl font-bold text-white">
                Post Moderation
              </h1>
            </div>
            <p className="text-white/80">
              Review and moderate user posts
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <GlassCard className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">
                    Pending Review
                  </p>
                  <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                    {pendingPosts.length}
                  </p>
                </div>
                <span className="material-symbols-outlined text-orange-600 dark:text-orange-400 text-3xl">
                  pending
                </span>
              </div>
            </GlassCard>
          </div>

          {/* Pending Posts */}
          <AdminFeedWrapper
            initialPosts={JSON.parse(JSON.stringify(pendingPosts))}
            currentUserId={user.id}
          />
        </div>
      </div>
    </AppLayout>
  );
}
