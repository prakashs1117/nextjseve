import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const { postId } = await params;
    const body = await request.json();
    const { action, reason } = body;

    if (!['approve', 'decline'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be "approve" or "decline"' },
        { status: 400 }
      );
    }

    // Find the post
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return NextResponse.json(
        { error: 'Post not found' },
        { status: 404 }
      );
    }

    if (post.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Post is not pending moderation' },
        { status: 400 }
      );
    }

    // Update post based on action
    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: {
        status: action === 'approve' ? 'APPROVED' : 'DECLINED',
        moderatedBy: user.id,
        moderatedAt: new Date(),
        ...(action === 'decline' && reason ? { declineReason: reason } : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
        event: {
          select: {
            title: true,
          },
        },
      },
    });

    // TODO: Send email notification to user about moderation decision

    return NextResponse.json(
      {
        message: `Post ${action === 'approve' ? 'approved' : 'declined'} successfully`,
        post: updatedPost,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Moderate post error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
