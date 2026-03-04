import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/middleware/dual-auth';

export async function GET(request: NextRequest) {
  try {
    // Require authentication (supports both session and JWT)
    const authResult = await requireAuth(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const user = authResult;

    // Get user's registrations
    const registrations = await prisma.registration.findMany({
      where: { userId: user.id },
      include: {
        event: {
          include: {
            tags: {
              include: {
                tag: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      registrations: registrations.map(reg => ({
        id: reg.id,
        status: reg.status,
        qrToken: reg.qrToken,
        checkedInAt: reg.checkedInAt,
        createdAt: reg.createdAt,
        event: {
          id: reg.event.id,
          title: reg.event.title,
          slug: reg.event.slug,
          description: reg.event.description,
          startTime: reg.event.startTime,
          endTime: reg.event.endTime,
          venue: reg.event.venue,
          bannerPath: reg.event.bannerPath,
          tags: reg.event.tags.map(t => t.tag),
        },
      })),
    });
  } catch (error) {
    console.error('Get user registrations error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
