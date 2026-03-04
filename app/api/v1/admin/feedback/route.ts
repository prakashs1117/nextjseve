import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';

export async function GET(request: NextRequest) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const { searchParams } = new URL(request.url);
    const rating = searchParams.get('rating');
    const search = searchParams.get('search');
    const eventId = searchParams.get('eventId');

    // Build where clause
    const where: any = {};

    if (rating) {
      where.overallRating = parseInt(rating);
    }

    if (eventId) {
      where.eventId = eventId;
    }

    if (search) {
      where.OR = [
        { user: { username: { contains: search, mode: 'insensitive' } } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
        { event: { title: { contains: search, mode: 'insensitive' } } },
        { comments: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Fetch feedbacks
    const feedbacks = await prisma.feedback.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: {
          select: {
            username: true,
            email: true,
          },
        },
        event: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
    });

    // Map to match frontend interface
    const mappedFeedbacks = feedbacks.map((feedback) => ({
      id: feedback.id,
      rating: feedback.overallRating,
      comment: feedback.comments,
      createdAt: feedback.createdAt,
      user: feedback.user,
      event: feedback.event,
    }));

    // Calculate stats
    const statsWhere = eventId ? { eventId } : {};
    const allFeedbacks = await prisma.feedback.findMany({
      where: statsWhere,
      select: {
        overallRating: true,
      },
    });

    const total = allFeedbacks.length;
    const average = total > 0
      ? allFeedbacks.reduce((sum, f) => sum + f.overallRating, 0) / total
      : 0;

    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    allFeedbacks.forEach((f) => {
      distribution[f.overallRating] = (distribution[f.overallRating] || 0) + 1;
    });

    return NextResponse.json({
      feedbacks: mappedFeedbacks,
      stats: {
        total,
        average,
        distribution,
      },
    });
  } catch (error) {
    console.error('Get admin feedback error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
