import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function POST(request: NextRequest) {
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

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { eventId, content } = body;

    if (!eventId || !content?.trim()) {
      return NextResponse.json(
        { error: 'Event ID and content are required' },
        { status: 400 }
      );
    }

    // Check if event exists and has feed enabled
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    if (!event.enableFeed) {
      return NextResponse.json(
        { error: 'Feed is not enabled for this event' },
        { status: 403 }
      );
    }

    // Check if user is registered for the event
    const registration = await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId: event.id,
        },
      },
    });

    if (!registration) {
      return NextResponse.json(
        { error: 'You must be registered for this event to post' },
        { status: 403 }
      );
    }

    // Determine post status based on moderation settings
    const status = event.requirePostModeration ? 'PENDING' : 'APPROVED';

    // Create the post
    const post = await prisma.post.create({
      data: {
        userId: user.id,
        eventId: event.id,
        content: content.trim(),
        status,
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
      },
    });

    return NextResponse.json(
      {
        message: status === 'PENDING'
          ? 'Post submitted for moderation'
          : 'Post created successfully',
        post,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create post error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
