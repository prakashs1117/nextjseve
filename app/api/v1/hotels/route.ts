import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hotelSchema } from '@/lib/validations/hotel';
import { requireAdmin } from '@/lib/middleware/dual-auth';

// GET /api/v1/hotels - List all hotels
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const city = searchParams.get('city');

    const where: any = {};
    if (city) {
      where.city = { contains: city, mode: 'insensitive' };
    }

    const [hotels, total] = await Promise.all([
      prisma.hotel.findMany({
        where,
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { name: 'asc' },
        include: {
          _count: {
            select: { assignments: true },
          },
        },
      }),
      prisma.hotel.count({ where }),
    ]);

    return NextResponse.json({
      hotels,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get hotels error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hotels' },
      { status: 500 }
    );
  }
}

// POST /api/v1/hotels - Create hotel (admin only)
export async function POST(request: NextRequest) {
  try {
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

    const validation = hotelSchema.safeParse(cleanedBody);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { amenities, checkInDate, checkOutDate, ...hotelData } = validation.data;

    const hotel = await prisma.hotel.create({
      data: {
        ...hotelData,
        amenities: amenities || [],
        checkInDate: checkInDate ? new Date(checkInDate) : null,
        checkOutDate: checkOutDate ? new Date(checkOutDate) : null,
      },
    });

    return NextResponse.json(
      { message: 'Hotel created successfully', hotel },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create hotel error:', error);
    return NextResponse.json(
      { error: 'Failed to create hotel' },
      { status: 500 }
    );
  }
}
