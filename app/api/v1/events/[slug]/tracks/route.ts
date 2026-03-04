import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// GET - List all tracks for an event
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        tracks: {
          include: {
            _count: {
              select: { scheduleItems: true },
            },
          },
          orderBy: [{ order: 'asc' }, { name: 'asc' }],
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json({
      tracks: event.tracks,
    });
  } catch (error) {
    console.error('Get tracks error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new track (Admin only)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { slug } = await params;
    const body = await request.json();

    const { name, slug: trackSlug, description, color, icon } = body;

    if (!name || !trackSlug) {
      return NextResponse.json(
        { error: 'Missing required fields: name, slug' },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check if slug already exists for this event
    const existingTrack = await prisma.track.findFirst({
      where: {
        eventId: event.id,
        slug: trackSlug,
      },
    });

    if (existingTrack) {
      return NextResponse.json(
        { error: 'Track with this slug already exists for this event' },
        { status: 400 }
      );
    }

    // Get the current max order
    const maxOrderTrack = await prisma.track.findFirst({
      where: { eventId: event.id },
      orderBy: { order: 'desc' },
    });

    const track = await prisma.track.create({
      data: {
        eventId: event.id,
        name,
        slug: trackSlug,
        description: description || null,
        color: color || null,
        icon: icon || null,
        order: (maxOrderTrack?.order || 0) + 1,
      },
      include: {
        _count: {
          select: { scheduleItems: true },
        },
      },
    });

    return NextResponse.json({ track }, { status: 201 });
  } catch (error) {
    console.error('Create track error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
