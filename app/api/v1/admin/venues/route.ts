import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';

// GET /api/v1/admin/venues - Get all venues (admin only)
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    const venues = await prisma.venue.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    return NextResponse.json({ venues }, { status: 200 });
  } catch (error) {
    console.error('Get venues error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/venues - Create new venue (admin only)
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const body = await request.json();
    const {
      name,
      address,
      city,
      state,
      zipCode,
      country,
      latitude,
      longitude,
      capacity,
      description,
      parking,
      publicTransport,
      contactEmail,
      contactPhone,
    } = body;

    // Validate required fields
    if (!name || !address || !city || !state || !zipCode || !country) {
      return NextResponse.json(
        { error: 'Missing required fields: name, address, city, state, zipCode, country' },
        { status: 400 }
      );
    }

    // Create venue
    const venue = await prisma.venue.create({
      data: {
        name,
        address,
        city,
        state,
        zipCode,
        country,
        latitude,
        longitude,
        capacity,
        description,
        parking,
        publicTransport,
        contactEmail,
        contactPhone,
      },
    });

    return NextResponse.json(
      {
        message: 'Venue created successfully',
        venue,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create venue error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
