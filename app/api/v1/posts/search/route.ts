import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const eventId = searchParams.get('eventId');
    const hashtag = searchParams.get('hashtag');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);

    const where: any = { status: 'APPROVED' };

    if (eventId) {
      where.eventId = eventId;
    }

    if (query) {
      where.content = {
        contains: query,
        mode: 'insensitive',
      };
    }

    if (hashtag) {
      where.content = {
        contains: `#${hashtag}`,
        mode: 'insensitive',
      };
    }

    const [posts, total] = await Promise.all([
      prisma.post.findMany({
        where,
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, username: true, image: true } },
          event: { select: { title: true, slug: true } },
          _count: { select: { reactions: true, comments: true } },
        },
      }),
      prisma.post.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Search posts error:', error);
    return NextResponse.json({ error: 'Failed to search posts' }, { status: 500 });
  }
}
