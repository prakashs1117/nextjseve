import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateICS } from '@/lib/calendar';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        scheduleItems: {
          orderBy: [{ startTime: 'asc' }],
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // Generate ICS file with schedule items if available
    let icsContent: string;

    if (event.scheduleItems.length > 0) {
      // Generate ICS with all schedule items
      const icsEvents = event.scheduleItems.map((item) => ({
        title: `${event.title} - ${item.title}`,
        description: item.description || item.title,
        startTime: item.startTime,
        endTime: item.endTime,
        venue: item.location || event.venue,
        latitude: event.latitude ?? undefined,
        longitude: event.longitude ?? undefined,
      }));

      // Generate multiple events in one ICS file
      const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Event Management System//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
      ];

      icsEvents.forEach((icsEvent) => {
        const eventICS = generateICS(icsEvent);
        if (eventICS) {
          // Extract just the VEVENT part (remove VCALENDAR wrapper)
          const veventMatch = eventICS.match(/BEGIN:VEVENT[\s\S]*END:VEVENT/);
          if (veventMatch) {
            icsLines.push(veventMatch[0]);
          }
        }
      });

      icsLines.push('END:VCALENDAR');
      icsContent = icsLines.join('\r\n');
    } else {
      // Generate ICS with just the main event
      icsContent = generateICS({
        title: event.title,
        description: event.description,
        startTime: event.startTime,
        endTime: event.endTime,
        venue: event.venue,
        latitude: event.latitude ?? undefined,
        longitude: event.longitude ?? undefined,
      }) || '';
    }

    if (!icsContent) {
      return NextResponse.json(
        { error: 'Failed to generate calendar file' },
        { status: 500 }
      );
    }

    // Return ICS file as download
    return new NextResponse(icsContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/calendar',
        'Content-Disposition': `attachment; filename="${event.slug}.ics"`,
      },
    });
  } catch (error) {
    console.error('Calendar download error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
