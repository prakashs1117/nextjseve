import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// GET - List all schedule items for an event
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        scheduleItems: {
          include: {
            tracks: {
              include: {
                track: true,
              },
            },
          },
          orderBy: [{ order: 'asc' }, { startTime: 'asc' }],
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Transform response to flatten tracks
    const scheduleItems = event.scheduleItems.map(item => ({
      ...item,
      tracks: item.tracks.map(st => st.track),
    }));

    return NextResponse.json({
      scheduleItems,
    });
  } catch (error) {
    console.error('Get schedule error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new schedule item (Admin only)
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

    const {
      title,
      description,
      speaker,
      speakers,
      startTime,
      endTime,
      location,
      type,
      trackIds,  // NEW: Array of track IDs
      tags,
      difficultyLevel,
      targetAudience,
      capacity,
      prerequisites,
      materials,
      recordingUrl,
      slidesUrl,
      isHighlight,
    } = body;

    if (!title || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate trackIds
    if (trackIds && !Array.isArray(trackIds)) {
      return NextResponse.json(
        { error: 'trackIds must be an array' },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Get the current max order
    const maxOrderItem = await prisma.scheduleItem.findFirst({
      where: { eventId: event.id },
      orderBy: { order: 'desc' },
    });

    const scheduleItem = await prisma.scheduleItem.create({
      data: {
        eventId: event.id,
        title,
        description: description || null,
        speaker: speaker || null,
        speakers: speakers || null,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        location: location || null,
        type: type || 'session',
        tags: tags || null,
        difficultyLevel: difficultyLevel || null,
        targetAudience: targetAudience || null,
        capacity: capacity || null,
        prerequisites: prerequisites || null,
        materials: materials || null,
        recordingUrl: recordingUrl || null,
        slidesUrl: slidesUrl || null,
        isHighlight: isHighlight || false,
        order: (maxOrderItem?.order || 0) + 1,
        // Create track relationships
        tracks: trackIds && trackIds.length > 0 ? {
          create: trackIds.map((trackId: string) => ({ trackId })),
        } : undefined,
      },
      include: {
        tracks: {
          include: {
            track: true,
          },
        },
      },
    });

    // Transform response to flatten tracks
    return NextResponse.json({
      scheduleItem: {
        ...scheduleItem,
        tracks: scheduleItem.tracks.map(st => st.track),
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Create schedule item error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
