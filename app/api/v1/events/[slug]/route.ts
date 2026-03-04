import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { updateEventSchema } from '@/lib/validations/event';
import { requireAdmin, getAuthenticatedUser } from '@/lib/middleware/dual-auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
        venueModel: true,
        scheduleItems: {
          orderBy: {
            order: 'asc',
          },
        },
        tracks: {
          orderBy: [{ order: 'asc' }, { name: 'asc' }],
        },
        _count: {
          select: {
            registrations: {
              where: {
                status: 'CONFIRMED',
              },
            },
          },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // Check visibility
    const user = await getAuthenticatedUser(request);
    if (event.status !== 'PUBLISHED' || event.visibility !== 'PUBLIC') {
      if (!user || user.role !== 'ADMIN') {
        return NextResponse.json(
          { error: 'Event not found' },
          { status: 404 }
        );
      }
    }

    return NextResponse.json({
      event: {
        ...event,
        tags: event.tags.map(t => t.tag),
        confirmedCount: event._count.registrations,
        availableSeats: event.capacity - event._count.registrations,
      },
    });
  } catch (error) {
    console.error('Get event error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const { slug } = await params;
    const body = await request.json();

    // Validate input
    const validation = updateEventSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { tagIds, ...eventData } = validation.data;

    // Check if event exists
    const existingEvent = await prisma.event.findUnique({
      where: { slug },
    });

    if (!existingEvent) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // If slug is being updated, check uniqueness
    if (eventData.slug && eventData.slug !== slug) {
      const slugExists = await prisma.event.findUnique({
        where: { slug: eventData.slug },
      });

      if (slugExists) {
        return NextResponse.json(
          { error: 'Event slug already exists' },
          { status: 409 }
        );
      }
    }

    // Validate dates if provided
    if (eventData.startTime || eventData.endTime) {
      const startTime = eventData.startTime
        ? new Date(eventData.startTime)
        : existingEvent.startTime;
      const endTime = eventData.endTime
        ? new Date(eventData.endTime)
        : existingEvent.endTime;

      if (endTime <= startTime) {
        return NextResponse.json(
          { error: 'End time must be after start time' },
          { status: 400 }
        );
      }
    }

    // Update event
    const event = await prisma.event.update({
      where: { slug },
      data: {
        ...eventData,
        startTime: eventData.startTime ? new Date(eventData.startTime) : undefined,
        endTime: eventData.endTime ? new Date(eventData.endTime) : undefined,
        tags: tagIds
          ? {
              deleteMany: {},
              create: tagIds.map(tagId => ({
                tag: { connect: { id: tagId } },
              })),
            }
          : undefined,
      },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    return NextResponse.json({
      message: 'Event updated successfully',
      event: {
        ...event,
        tags: event.tags.map(t => t.tag),
      },
    });
  } catch (error) {
    console.error('Update event error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const { slug } = await params;

    // Check if event exists
    const event = await prisma.event.findUnique({
      where: { slug },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // Delete event (cascades to registrations and tags)
    await prisma.event.delete({
      where: { slug },
    });

    return NextResponse.json({
      message: 'Event deleted successfully',
    });
  } catch (error) {
    console.error('Delete event error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
