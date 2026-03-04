import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// GET /api/v1/me/hotel - Get user's hotel assignment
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

    const assignment = await prisma.hotelAssignment.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
      include: {
        hotel: true,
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

    if (!assignment) {
      return NextResponse.json(
        { message: 'No hotel assignment found', assignment: null },
        { status: 200 }
      );
    }

    return NextResponse.json({ assignment });
  } catch (error) {
    console.error('Get hotel assignment error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hotel assignment' },
      { status: 500 }
    );
  }
}
