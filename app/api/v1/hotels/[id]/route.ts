import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hotelSchema } from '@/lib/validations/hotel';
import { requireAdmin } from '@/lib/middleware/dual-auth';

// GET /api/v1/hotels/[id] - Get hotel details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const hotel = await prisma.hotel.findUnique({
      where: { id },
      include: {
        assignments: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                email: true,
              },
            },
            event: {
              select: {
                id: true,
                title: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    if (!hotel) {
      return NextResponse.json(
        { error: 'Hotel not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ hotel });
  } catch (error) {
    console.error('Get hotel error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hotel' },
      { status: 500 }
    );
  }
}

// PATCH /api/v1/hotels/[id] - Update hotel (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();

    // Clean empty strings to undefined for optional fields
    const cleanedBody = {
      ...body,
      imageUrl: body.imageUrl || undefined,
      contactEmail: body.contactEmail || undefined,
      contactPhone: body.contactPhone || undefined,
      description: body.description || undefined,
      state: body.state || undefined,
      checkInDate: body.checkInDate || undefined,
      checkOutDate: body.checkOutDate || undefined,
    };

    const validation = hotelSchema.partial().safeParse(cleanedBody);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { amenities, checkInDate, checkOutDate, ...hotelData } = validation.data;

    const updateData: any = { ...hotelData };
    if (amenities !== undefined) updateData.amenities = amenities;
    if (checkInDate !== undefined) updateData.checkInDate = new Date(checkInDate);
    if (checkOutDate !== undefined) updateData.checkOutDate = new Date(checkOutDate);

    const hotel = await prisma.hotel.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      message: 'Hotel updated successfully',
      hotel,
    });
  } catch (error) {
    console.error('Update hotel error:', error);
    return NextResponse.json(
      { error: 'Failed to update hotel' },
      { status: 500 }
    );
  }
}

// DELETE /api/v1/hotels/[id] - Delete hotel (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const admin = await requireAdmin(request);
    if (!admin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await prisma.hotel.delete({
      where: { id },
    });

    return NextResponse.json({
      message: 'Hotel deleted successfully',
    });
  } catch (error) {
    console.error('Delete hotel error:', error);
    return NextResponse.json(
      { error: 'Failed to delete hotel' },
      { status: 500 }
    );
  }
}
