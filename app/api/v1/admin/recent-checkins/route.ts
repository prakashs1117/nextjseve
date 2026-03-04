import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';

export async function GET(request: NextRequest) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    const where: any = {
      status: 'CHECKED_IN',
      checkedInAt: {
        not: null,
      },
    };

    if (eventId) {
      where.eventId = eventId;
    }

    const checkIns = await prisma.registration.findMany({
      where,
      orderBy: { checkedInAt: 'desc' },
      take: 20,
      include: {
        user: {
          select: {
            username: true,
            email: true,
          },
        },
        event: {
          select: {
            title: true,
            startTime: true,
          },
        },
      },
    });

    return NextResponse.json({
      checkIns,
    });
  } catch (error) {
    console.error('Get recent check-ins error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
