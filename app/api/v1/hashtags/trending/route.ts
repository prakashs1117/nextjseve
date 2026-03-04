import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50);

    // Get recent approved posts
    const where: any = { status: 'APPROVED', createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } };
    if (eventId) where.eventId = eventId;

    const posts = await prisma.post.findMany({
      where,
      select: { content: true },
      take: 1000,
    });

    // Extract hashtags from posts
    const hashtagMap = new Map<string, number>();
    const hashtagRegex = /#(\w+)/g;

    posts.forEach(post => {
      const matches = post.content.match(hashtagRegex);
      if (matches) {
        matches.forEach(match => {
          const tag = match.toLowerCase();
          hashtagMap.set(tag, (hashtagMap.get(tag) || 0) + 1);
        });
      }
    });

    // Sort by count and get top N
    const trending = Array.from(hashtagMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([hashtag, count]) => ({ hashtag: hashtag.slice(1), count }));

    return NextResponse.json({ trending });
  } catch (error) {
    console.error('Get trending hashtags error:', error);
    return NextResponse.json({ error: 'Failed to fetch trending hashtags' }, { status: 500 });
  }
}
