import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// PATCH - Update schedule item (Admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; itemId: string }> }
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

    const { slug, itemId } = await params;
    const body = await request.json();

    const {
      title,
      description,
      speaker,
      speakers,
      startTime,
      endTime,
      location,
      type,
      trackIds,  // NEW: Array of track IDs
      tags,
      difficultyLevel,
      targetAudience,
      capacity,
      prerequisites,
      materials,
      recordingUrl,
      slidesUrl,
      isHighlight,
    } = body;

    // Verify the item belongs to this event
    const existingItem = await prisma.scheduleItem.findUnique({
      where: { id: itemId },
      include: { event: true },
    });

    if (!existingItem || existingItem.event.slug !== slug) {
      return NextResponse.json(
        { error: 'Schedule item not found' },
        { status: 404 }
      );
    }

    // Validate trackIds if provided
    if (trackIds !== undefined && !Array.isArray(trackIds)) {
      return NextResponse.json(
        { error: 'trackIds must be an array' },
        { status: 400 }
      );
    }

    // If trackIds provided, replace all tracks
    if (trackIds !== undefined) {
      // Delete existing tracks
      await prisma.scheduleItemTrack.deleteMany({
        where: { scheduleItemId: itemId },
      });

      // Create new tracks
      if (trackIds.length > 0) {
        await prisma.scheduleItemTrack.createMany({
          data: trackIds.map((trackId: string) => ({
            scheduleItemId: itemId,
            trackId,
          })),
        });
      }
    }

    // Update the schedule item
    const scheduleItem = await prisma.scheduleItem.update({
      where: { id: itemId },
      data: {
        title: title !== undefined ? title : existingItem.title,
        description: description !== undefined ? description : existingItem.description,
        speaker: speaker !== undefined ? speaker : existingItem.speaker,
        speakers: speakers !== undefined ? speakers : existingItem.speakers,
        startTime: startTime ? new Date(startTime) : existingItem.startTime,
        endTime: endTime ? new Date(endTime) : existingItem.endTime,
        location: location !== undefined ? location : existingItem.location,
        type: type !== undefined ? type : existingItem.type,
        tags: tags !== undefined ? tags : existingItem.tags,
        difficultyLevel: difficultyLevel !== undefined ? difficultyLevel : existingItem.difficultyLevel,
        targetAudience: targetAudience !== undefined ? targetAudience : existingItem.targetAudience,
        capacity: capacity !== undefined ? capacity : existingItem.capacity,
        prerequisites: prerequisites !== undefined ? prerequisites : existingItem.prerequisites,
        materials: materials !== undefined ? materials : existingItem.materials,
        recordingUrl: recordingUrl !== undefined ? recordingUrl : existingItem.recordingUrl,
        slidesUrl: slidesUrl !== undefined ? slidesUrl : existingItem.slidesUrl,
        isHighlight: isHighlight !== undefined ? isHighlight : existingItem.isHighlight,
      },
      include: {
        tracks: {
          include: {
            track: true,
          },
        },
      },
    });

    // Transform response to flatten tracks
    return NextResponse.json({
      scheduleItem: {
        ...scheduleItem,
        tracks: scheduleItem.tracks.map(st => st.track),
      },
    });
  } catch (error) {
    console.error('Update schedule item error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete schedule item (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; itemId: string }> }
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

    const { slug, itemId } = await params;

    // Verify the item belongs to this event
    const existingItem = await prisma.scheduleItem.findUnique({
      where: { id: itemId },
      include: { event: true },
    });

    if (!existingItem || existingItem.event.slug !== slug) {
      return NextResponse.json(
        { error: 'Schedule item not found' },
        { status: 404 }
      );
    }

    // Delete schedule item (junction table records will be auto-deleted due to onDelete: Cascade)
    await prisma.scheduleItem.delete({
      where: { id: itemId },
    });

    return NextResponse.json({ message: 'Schedule item deleted successfully' });
  } catch (error) {
    console.error('Delete schedule item error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
