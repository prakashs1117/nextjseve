import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware/dual-auth';
import { submitFeedbackSchema } from '@/lib/validations/feedback';

// POST /api/v1/feedback - Submit event feedback (user must be checked in)
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const authResult = await requireAuth(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const user = authResult;
    const body = await request.json();

    // Validate input
    const validation = submitFeedbackSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { eventId, ...feedbackData } = validation.data;

    // Check if event exists and feedback is enabled
    const event = await prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    if (!event.enableFeedback) {
      return NextResponse.json(
        { error: 'Feedback is not enabled for this event' },
        { status: 400 }
      );
    }

    // Check if user is registered and checked in to the event
    const registration = await prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
    });

    if (!registration) {
      return NextResponse.json(
        { error: 'You must be registered for this event to submit feedback' },
        { status: 403 }
      );
    }

    if (registration.status !== 'CHECKED_IN') {
      return NextResponse.json(
        { error: 'You must be checked in to this event to submit feedback' },
        { status: 403 }
      );
    }

    // Check if user already submitted feedback
    const existingFeedback = await prisma.feedback.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId: user.id,
        },
      },
    });

    if (existingFeedback) {
      return NextResponse.json(
        { error: 'You have already submitted feedback for this event' },
        { status: 409 }
      );
    }

    // Create feedback
    const feedback = await prisma.feedback.create({
      data: {
        userId: user.id,
        eventId,
        ...feedbackData,
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: 'Feedback submitted successfully',
        feedback,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Submit feedback error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/v1/feedback?eventId=xxx - Get user's feedback for an event
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const authResult = await requireAuth(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const user = authResult;

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json(
        { error: 'Event ID is required' },
        { status: 400 }
      );
    }

    // Get user's feedback for the event
    const feedback = await prisma.feedback.findUnique({
      where: {
        eventId_userId: {
          eventId,
          userId: user.id,
        },
      },
      include: {
        event: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    if (!feedback) {
      return NextResponse.json(
        { error: 'Feedback not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error('Get feedback error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
