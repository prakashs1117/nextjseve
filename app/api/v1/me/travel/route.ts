import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { travelInfoSchema } from '@/lib/validations/hotel';
import { auth } from '@/auth';

// GET /api/v1/me/travel - Get user's travel info
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json(
        { error: 'Event ID is required' },
        { status: 400 }
      );
    }

    const travelInfo = await prisma.travelInfo.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
            startTime: true,
            endTime: true,
          },
        },
      },
    });

    if (!travelInfo) {
      return NextResponse.json(
        { message: 'No travel info found', travelInfo: null },
        { status: 200 }
      );
    }

    return NextResponse.json({ travelInfo });
  } catch (error) {
    console.error('Get travel info error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch travel info' },
      { status: 500 }
    );
  }
}

// POST /api/v1/me/travel - Create/Update travel info
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = travelInfoSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const {
      eventId,
      arrivalDateTime,
      departureDateTime,
      ...travelData
    } = validation.data;

    // Check if travel info already exists
    const existing = await prisma.travelInfo.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
    });

    const data = {
      userId: user.id,
      eventId,
      ...travelData,
      arrivalDateTime: arrivalDateTime ? new Date(arrivalDateTime) : null,
      departureDateTime: departureDateTime ? new Date(departureDateTime) : null,
    };

    if (existing) {
      // Update existing travel info
      const travelInfo = await prisma.travelInfo.update({
        where: { id: existing.id },
        data,
      });

      return NextResponse.json({
        message: 'Travel info updated successfully',
        travelInfo,
      });
    } else {
      // Create new travel info
      const travelInfo = await prisma.travelInfo.create({
        data,
      });

      return NextResponse.json(
        { message: 'Travel info created successfully', travelInfo },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error('Save travel info error:', error);
    return NextResponse.json(
      { error: 'Failed to save travel info' },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/me/travel - Delete travel info
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json(
        { error: 'Event ID is required' },
        { status: 400 }
      );
    }

    await prisma.travelInfo.delete({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
    });

    return NextResponse.json({
      message: 'Travel info deleted successfully',
    });
  } catch (error) {
    console.error('Delete travel info error:', error);
    return NextResponse.json(
      { error: 'Failed to delete travel info' },
      { status: 500 }
    );
  }
}
