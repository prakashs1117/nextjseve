import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hotelAssignmentSchema } from '@/lib/validations/hotel';
import { requireAdmin } from '@/lib/middleware/dual-auth';

// POST /api/v1/admin/hotel-assignments - Assign hotel to user (admin only)
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validation = hotelAssignmentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { checkInDate, checkOutDate, ...assignmentData } = validation.data;

    // Check if assignment already exists
    const existing = await prisma.hotelAssignment.findUnique({
      where: {
        userId_eventId: {
          userId: assignmentData.userId,
          eventId: assignmentData.eventId,
        },
      },
    });

    if (existing) {
      // Update existing assignment
      const assignment = await prisma.hotelAssignment.update({
        where: { id: existing.id },
        data: {
          ...assignmentData,
          checkInDate: new Date(checkInDate),
          checkOutDate: new Date(checkOutDate),
        },
        include: {
          hotel: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          event: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
        },
      });

      return NextResponse.json({
        message: 'Hotel assignment updated successfully',
        assignment,
      });
    } else {
      // Create new assignment
      const assignment = await prisma.hotelAssignment.create({
        data: {
          ...assignmentData,
          checkInDate: new Date(checkInDate),
          checkOutDate: new Date(checkOutDate),
        },
        include: {
          hotel: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          event: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
        },
      });

      return NextResponse.json(
        { message: 'Hotel assigned successfully', assignment },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error('Hotel assignment error:', error);
    return NextResponse.json(
      { error: 'Failed to assign hotel' },
      { status: 500 }
    );
  }
}

// GET /api/v1/admin/hotel-assignments - List all assignments (admin only)
export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');
    const hotelId = searchParams.get('hotelId');
    const search = searchParams.get('search');
    const sortBy = searchParams.get('sortBy') || 'name';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    const where: any = {};
    if (eventId) where.eventId = eventId;
    if (hotelId) where.hotelId = hotelId;

    if (search) {
      where.OR = [
        { user: { username: { contains: search, mode: 'insensitive' } } },
        { user: { firstName: { contains: search, mode: 'insensitive' } } },
        { user: { lastName: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { user: { company: { contains: search, mode: 'insensitive' } } },
        { hotel: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    // Build orderBy
    let orderBy: any = {};
    switch (sortBy) {
      case 'company':
        orderBy = { user: { company: 'asc' } };
        break;
      case 'hotel':
        orderBy = { hotel: { name: 'asc' } };
        break;
      case 'name':
      default:
        orderBy = { user: { firstName: 'asc' } };
        break;
    }

    const [assignments, total] = await Promise.all([
      prisma.hotelAssignment.findMany({
        where,
        orderBy,
        take: limit,
        skip: (page - 1) * limit,
        include: {
          hotel: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true,
              state: true,
              roomCount: true,
            },
          },
          user: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              email: true,
              company: true,
              designation: true,
            },
          },
        },
      }),
      prisma.hotelAssignment.count({ where }),
    ]);

    return NextResponse.json({
      assignments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get assignments error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch assignments' },
      { status: 500 }
    );
  }
}
