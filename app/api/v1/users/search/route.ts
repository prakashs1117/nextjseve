import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const eventId = searchParams.get('eventId');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    if (!query || query.length < 2) {
      return NextResponse.json({ users: [] });
    }

    const where: any = {
      OR: [
        { username: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
      ],
    };

    // If eventId provided, only show attendees of that event
    if (eventId) {
      where.registrations = {
        some: {
          eventId,
          status: { in: ['CONFIRMED', 'CHECKED_IN'] },
        },
      };
    }

    const users = await prisma.user.findMany({
      where,
      take: limit,
      select: {
        id: true,
        username: true,
        email: true,
        image: true,
        company: true,
        designation: true,
      },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error('Search users error:', error);
    return NextResponse.json({ error: 'Failed to search users' }, { status: 500 });
  }
}
