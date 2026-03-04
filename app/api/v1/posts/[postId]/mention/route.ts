import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { createNotification } from '@/lib/notification';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const body = await request.json();
    const { mentionedUsernames } = body;

    if (!Array.isArray(mentionedUsernames) || mentionedUsernames.length === 0) {
      return NextResponse.json({ error: 'No users to mention' }, { status: 400 });
    }

    const { postId } = await params;

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: { event: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Find mentioned users
    const mentionedUsers = await prisma.user.findMany({
      where: {
        username: {
          in: mentionedUsernames.map((u: string) => u.replace('@', '')),
        },
      },
    });

    // Create notifications for mentioned users
    for (const mentionedUser of mentionedUsers) {
      if (mentionedUser.id !== user.id) {
        await createNotification({
          userId: mentionedUser.id,
          type: 'mention',
          title: `${user.username} mentioned you`,
          message: `${user.username} mentioned you in a post at ${post.event.title}`,
          link: `/events/${post.event.slug}/feed`,
          eventId: post.eventId,
        });
      }
    }

    return NextResponse.json({
      message: 'Mentions processed',
      notifiedCount: mentionedUsers.length,
    });
  } catch (error) {
    console.error('Process mentions error:', error);
    return NextResponse.json({ error: 'Failed to process mentions' }, { status: 500 });
  }
}
