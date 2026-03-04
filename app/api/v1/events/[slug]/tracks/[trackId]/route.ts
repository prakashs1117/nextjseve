import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// PATCH - Update track (Admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; trackId: string }> }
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

    const { slug, trackId } = await params;
    const body = await request.json();

    const { name, slug: trackSlug, description, color, icon, order } = body;

    // Verify the track belongs to this event
    const existingTrack = await prisma.track.findUnique({
      where: { id: trackId },
      include: { event: true },
    });

    if (!existingTrack || existingTrack.event.slug !== slug) {
      return NextResponse.json(
        { error: 'Track not found' },
        { status: 404 }
      );
    }

    // If slug is being changed, check for conflicts
    if (trackSlug && trackSlug !== existingTrack.slug) {
      const conflictingTrack = await prisma.track.findFirst({
        where: {
          eventId: existingTrack.eventId,
          slug: trackSlug,
          NOT: { id: trackId },
        },
      });

      if (conflictingTrack) {
        return NextResponse.json(
          { error: 'Track with this slug already exists for this event' },
          { status: 400 }
        );
      }
    }

    const track = await prisma.track.update({
      where: { id: trackId },
      data: {
        name: name !== undefined ? name : existingTrack.name,
        slug: trackSlug !== undefined ? trackSlug : existingTrack.slug,
        description: description !== undefined ? description : existingTrack.description,
        color: color !== undefined ? color : existingTrack.color,
        icon: icon !== undefined ? icon : existingTrack.icon,
        order: order !== undefined ? order : existingTrack.order,
      },
      include: {
        _count: {
          select: { scheduleItems: true },
        },
      },
    });

    return NextResponse.json({ track });
  } catch (error) {
    console.error('Update track error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete track (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; trackId: string }> }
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

    const { slug, trackId } = await params;

    // Verify the track belongs to this event
    const existingTrack = await prisma.track.findUnique({
      where: { id: trackId },
      include: { event: true },
    });

    if (!existingTrack || existingTrack.event.slug !== slug) {
      return NextResponse.json(
        { error: 'Track not found' },
        { status: 404 }
      );
    }

    // Delete track (junction table records will be auto-deleted due to onDelete: Cascade)
    await prisma.track.delete({
      where: { id: trackId },
    });

    return NextResponse.json({ message: 'Track deleted successfully' });
  } catch (error) {
    console.error('Delete track error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
