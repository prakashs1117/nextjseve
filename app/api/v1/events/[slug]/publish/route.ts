import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';

export async function POST(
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

    // Update event status to PUBLISHED
    const updatedEvent = await prisma.event.update({
      where: { slug },
      data: { status: 'PUBLISHED' },
    });

    return NextResponse.json({
      message: 'Event published successfully',
      event: updatedEvent,
    });
  } catch (error) {
    console.error('Publish event error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
