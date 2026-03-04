import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hash } from 'bcryptjs';
import { generateQRCode } from '@/lib/qr';
import { generateICS, generateGoogleCalendarLink } from '@/lib/calendar';
import { sendEventRegistrationEmail } from '@/lib/email';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const body = await request.json();

    const {
      fullName,
      email,
      company,
      department,
      designation,
      specialization,
      experienceYears,
    } = body;

    // Validate required fields
    if (!fullName || !email) {
      return NextResponse.json(
        { error: 'Full name and email are required' },
        { status: 400 }
      );
    }

    // Find event by slug
    const event = await prisma.event.findUnique({
      where: { slug },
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

    // Check if user exists, if not create one
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    let isNewUser = false;
    let generatedPassword: string | undefined;

    if (!user) {
      // Create a username from email (before @ symbol)
      const username = email.split('@')[0] + '_' + Date.now();

      // Create user with a random password (they can reset it later if they want to login)
      const randomPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await hash(randomPassword, 12);

      user = await prisma.user.create({
        data: {
          email: email.toLowerCase(),
          username,
          password: hashedPassword,
          emailVerifiedAt: new Date(), // Auto-verify for event registration
          company,
          department,
          designation,
          specialization,
          experienceYears,
        },
      });

      isNewUser = true;
      generatedPassword = randomPassword;
    } else {
      // Update professional info if user exists
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          company: company || user.company,
          department: department || user.department,
          designation: designation || user.designation,
          specialization: specialization || user.specialization,
          experienceYears: experienceYears || user.experienceYears,
        },
      });
    }

    // Check if user already registered for this event
    const existingRegistration = await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId: event.id,
        },
      },
    });

    if (existingRegistration) {
      return NextResponse.json(
        { error: 'You are already registered for this event' },
        { status: 409 }
      );
    }

    // Check capacity
    const confirmedCount = await prisma.registration.count({
      where: {
        eventId: event.id,
        status: 'CONFIRMED',
      },
    });

    const status = confirmedCount < event.capacity ? 'CONFIRMED' : 'WAITLISTED';

    // Create registration
    const registration = await prisma.registration.create({
      data: {
        userId: user.id,
        eventId: event.id,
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
        email: user.email,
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
        // Return credentials for auto-signin if new user
        ...(isNewUser && generatedPassword ? {
          credentials: {
            email: user.email,
            password: generatedPassword,
          }
        } : {}),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Event registration error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
