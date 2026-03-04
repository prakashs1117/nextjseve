import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// Get all venues
export async function GET(request: NextRequest) {
  try {
    const venues = await prisma.venue.findMany({
      orderBy: { createdAt: 'desc' },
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

// Create new venue
export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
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
