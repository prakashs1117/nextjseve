import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';

// GET /api/v1/admin/venues/[id] - Get venue by ID (admin only)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const { id } = await params;

    const venue = await prisma.venue.findUnique({
      where: { id },
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    if (!venue) {
      return NextResponse.json(
        { error: 'Venue not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ venue }, { status: 200 });
  } catch (error) {
    console.error('Get venue error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/v1/admin/venues/[id] - Update venue (admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const { id } = await params;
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

    const venue = await prisma.venue.update({
      where: { id },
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
        message: 'Venue updated successfully',
        venue,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Update venue error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/admin/venues/[id] - Delete venue (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const { id } = await params;

    // Check if venue has any events
    const venue = await prisma.venue.findUnique({
      where: { id },
      include: {
        _count: {
          select: { events: true },
        },
      },
    });

    if (!venue) {
      return NextResponse.json(
        { error: 'Venue not found' },
        { status: 404 }
      );
    }

    if (venue._count.events > 0) {
      return NextResponse.json(
        { error: 'Cannot delete venue with associated events' },
        { status: 400 }
      );
    }

    await prisma.venue.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: 'Venue deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete venue error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
