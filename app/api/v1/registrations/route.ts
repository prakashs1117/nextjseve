import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createRegistrationSchema } from '@/lib/validations/registration';
import { generateQRCode } from '@/lib/qr';
import { generateICS, generateGoogleCalendarLink } from '@/lib/calendar';
import { sendEventRegistrationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = createRegistrationSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { eventId, email, username } = validation.data;

    // Check if event exists and is published
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    if (event.status !== 'PUBLISHED') {
      return NextResponse.json(
        { error: 'Event is not available for registration' },
        { status: 400 }
      );
    }

    // Find or create guest user
    let user = await prisma.user.findUnique({
      where: { email },
    });

    // If user doesn't exist, create a guest user
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          username,
          role: 'USER',
          // Guest users created via public registration don't have password
          // They can claim their account later via "forgot password" flow
        },
      });
    }

    // Check if user already registered
    const existingRegistration = await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
    });

    if (existingRegistration) {
      return NextResponse.json(
        { error: 'This email is already registered for this event' },
        { status: 409 }
      );
    }

    // Check capacity
    const confirmedCount = await prisma.registration.count({
      where: {
        eventId,
        status: 'CONFIRMED',
      },
    });

    const status = confirmedCount < event.capacity ? 'CONFIRMED' : 'WAITLISTED';

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        userId: user.id,
        eventId,
        status,
      },
      include: {
        event: true,
        user: true,
      },
    });

    // Generate QR code
    const qrCodeDataUrl = await generateQRCode(registration.qrToken);

    // Generate ICS file
    const icsContent = generateICS({
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      latitude: event.latitude ?? undefined,
      longitude: event.longitude ?? undefined,
    });

    // Send confirmation email with QR code and ICS
    if (qrCodeDataUrl && icsContent) {
      await sendEventRegistrationEmail({
        email: registration.user.email,
        eventTitle: event.title,
        eventDate: event.startTime.toLocaleString(),
        qrCodeDataUrl,
        icsAttachment: icsContent,
      });
    }

    // Generate Google Calendar link
    const googleCalendarLink = generateGoogleCalendarLink({
      title: event.title,
      description: event.description,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
    });

    return NextResponse.json(
      {
        message: `Registration ${status === 'CONFIRMED' ? 'confirmed' : 'added to waitlist'}`,
        registration: {
          id: registration.id,
          status: registration.status,
          qrToken: registration.qrToken,
          qrCodeDataUrl,
          googleCalendarLink,
          event: {
            id: event.id,
            title: event.title,
            slug: event.slug,
            startTime: event.startTime,
            endTime: event.endTime,
            venue: event.venue,
          },
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
