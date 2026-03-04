import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const { slug } = await params;

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        scheduleItems: {
          where: date ? {
            startTime: {
              gte: new Date(`${date}T00:00:00`),
              lt: new Date(`${date}T23:59:59`),
            },
          } : undefined,
          orderBy: { startTime: 'asc' },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Group by date
    const itemsByDate = event.scheduleItems.reduce((acc: any, item) => {
      const dateKey = new Date(item.startTime).toISOString().split('T')[0];
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(item);
      return acc;
    }, {});

    return NextResponse.json({ event, itemsByDate });
  } catch (error) {
    console.error('Get itinerary error:', error);
    return NextResponse.json({ error: 'Failed to fetch itinerary' }, { status: 500 });
  }
}
