import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { checkInSchema } from '@/lib/validations/registration';
import { requireAdmin } from '@/lib/middleware/dual-auth';

export async function POST(request: NextRequest) {
  try {
    // Require admin authentication (supports both session and JWT)
    const authResult = await requireAdmin(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const user = authResult;
    const body = await request.json();

    // Validate input
    const validation = checkInSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const data = validation.data;

    // Find registration by QR token OR by email + eventId
    let registration;

    if ('qrToken' in data) {
      // Check-in using QR token
      registration = await prisma.registration.findUnique({
        where: { qrToken: data.qrToken },
        include: {
          event: true,
          user: true,
        },
      });
    } else if ('email' in data && 'eventId' in data) {
      // Check-in using email + eventId
      const userByEmail = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (!userByEmail) {
        return NextResponse.json(
          { error: 'User not found with this email' },
          { status: 404 }
        );
      }

      registration = await prisma.registration.findUnique({
        where: {
          userId_eventId: {
            userId: userByEmail.id,
            eventId: data.eventId,
          },
        },
        include: {
          event: true,
          user: true,
        },
      });
    }

    if (!registration) {
      return NextResponse.json(
        { error: 'Registration not found' },
        { status: 404 }
      );
    }

    // Check if registration is confirmed
    if (registration.status !== 'CONFIRMED') {
      return NextResponse.json(
        { error: `Cannot check in. Registration status is ${registration.status}` },
        { status: 400 }
      );
    }

    // Check if already checked in
    if (registration.checkedInAt) {
      return NextResponse.json(
        {
          error: 'Already checked in',
          checkedInAt: registration.checkedInAt,
        },
        { status: 400 }
      );
    }

    // Check in the registration
    const updatedRegistration = await prisma.registration.update({
      where: { id: registration.id },
      data: {
        status: 'CHECKED_IN',
        checkedInAt: new Date(),
        checkedInBy: user.id,
      },
      include: {
        event: true,
        user: true,
      },
    });

    return NextResponse.json({
      message: 'Check-in successful',
      registration: {
        id: updatedRegistration.id,
        status: updatedRegistration.status,
        checkedInAt: updatedRegistration.checkedInAt,
        user: {
          username: updatedRegistration.user.username,
          email: updatedRegistration.user.email,
        },
        event: {
          title: updatedRegistration.event.title,
          startTime: updatedRegistration.event.startTime,
        },
      },
    });
  } catch (error) {
    console.error('Check-in error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
