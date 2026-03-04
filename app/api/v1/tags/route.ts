import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createTagSchema } from '@/lib/validations/event';
import { requireAdmin } from '@/lib/middleware/dual-auth';

export async function GET(request: NextRequest) {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    return NextResponse.json({
      tags: tags.map(tag => ({
        ...tag,
        eventCount: tag._count.events,
      })),
    });
  } catch (error) {
    console.error('List tags error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const body = await request.json();

    // Validate input
    const validation = createTagSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { name, slug } = validation.data;

    // Check if tag already exists
    const existingTag = await prisma.tag.findFirst({
      where: {
        OR: [{ name }, { slug }],
      },
    });

    if (existingTag) {
      if (existingTag.name === name) {
        return NextResponse.json(
          { error: 'Tag name already exists' },
          { status: 409 }
        );
      }
      if (existingTag.slug === slug) {
        return NextResponse.json(
          { error: 'Tag slug already exists' },
          { status: 409 }
        );
      }
    }

    // Create tag
    const tag = await prisma.tag.create({
      data: { name, slug },
    });

    return NextResponse.json(
      {
        message: 'Tag created successfully',
        tag,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create tag error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
