import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createEventSchema, listEventsSchema } from '@/lib/validations/event';
import { requireAdmin, getAuthenticatedUser } from '@/lib/middleware/dual-auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const params = {
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '10',
      status: searchParams.get('status') as any,
      visibility: searchParams.get('visibility') as any,
      search: searchParams.get('search') || undefined,
      tagIds: searchParams.getAll('tagIds'),
    };

    const validation = listEventsSchema.safeParse(params);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { page, limit, status, visibility, search, tagIds } = validation.data;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build where clause
    const where: any = {};

    // Only show published public events to non-authenticated users
    const user = await getAuthenticatedUser(request);
    if (!user || user.role !== 'ADMIN') {
      where.status = 'PUBLISHED';
      where.visibility = 'PUBLIC';
    } else {
      // Admin can filter by status and visibility
      if (status) where.status = status;
      if (visibility) where.visibility = visibility;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (tagIds && tagIds.length > 0) {
      where.tags = {
        some: {
          tagId: { in: tagIds },
        },
      };
    }

    const [events, total] = await Promise.all([
      prisma.event.findMany({
        where,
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
        skip,
        take: limitNum,
        orderBy: { startTime: 'asc' },
      }),
      prisma.event.count({ where }),
    ]);

    return NextResponse.json({
      events: events.map(event => ({
        ...event,
        tags: event.tags.map(t => t.tag),
        confirmedCount: event._count.registrations,
        availableSeats: event.capacity - event._count.registrations,
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error('List events error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const body = await request.json();

    // Validate input
    const validation = createEventSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { tagIds, ...eventData } = validation.data;

    // Check if slug is unique
    const existingEvent = await prisma.event.findUnique({
      where: { slug: eventData.slug },
    });

    if (existingEvent) {
      return NextResponse.json(
        { error: 'Event slug already exists' },
        { status: 409 }
      );
    }

    // Validate dates
    const startTime = new Date(eventData.startTime);
    const endTime = new Date(eventData.endTime);

    if (endTime <= startTime) {
      return NextResponse.json(
        { error: 'End time must be after start time' },
        { status: 400 }
      );
    }

    // Create event
    const event = await prisma.event.create({
      data: {
        ...eventData,
        startTime,
        endTime,
        tags: tagIds
          ? {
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

    return NextResponse.json(
      {
        message: 'Event created successfully',
        event: {
          ...event,
          tags: event.tags.map(t => t.tag),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create event error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
