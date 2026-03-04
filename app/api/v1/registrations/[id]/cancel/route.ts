import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware/dual-auth';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication (supports both session and JWT)
    const authResult = await requireAuth(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const user = authResult;
    const { id } = await params;

    // Find registration
    const registration = await prisma.registration.findUnique({
      where: { id },
      include: { event: true },
    });

    if (!registration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }

    // Check ownership (only user or admin can cancel)
    if (registration.userId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'You do not have permission to cancel this registration' },
        { status: 403 }
      );
    }

    // Check if already cancelled or checked in
    if (registration.status === 'CANCELLED') {
      return NextResponse.json(
        { error: 'Registration is already cancelled' },
        { status: 400 }
      );
    }

    if (registration.status === 'CHECKED_IN') {
      return NextResponse.json(
        { error: 'Cannot cancel a registration that has been checked in' },
        { status: 400 }
      );
    }

    // Cancel registration
    const updatedRegistration = await prisma.registration.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    // If there was a waitlisted registration, promote it to confirmed
    if (registration.status === 'CONFIRMED') {
      const waitlistedRegistration = await prisma.registration.findFirst({
        where: {
          eventId: registration.eventId,
          status: 'WAITLISTED',
        },
        orderBy: {
          createdAt: 'asc',
        },
      });

      if (waitlistedRegistration) {
        await prisma.registration.update({
          where: { id: waitlistedRegistration.id },
          data: { status: 'CONFIRMED' },
        });
      }
    }

    return NextResponse.json({
      message: 'Registration cancelled successfully',
      registration: updatedRegistration,
    });
  } catch (error) {
    console.error('Cancel registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
