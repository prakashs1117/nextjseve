import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// POST /api/v1/admin/registrations/:id/approve - Approve registration
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const admin = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!admin || admin.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status } = body; // CONFIRMED or WAITLISTED

    // Update registration status
    const registration = await prisma.registration.update({
      where: { id },
      data: { status: status || 'CONFIRMED' },
      include: {
        user: true,
        event: true,
      },
    });

    // TODO: Send approval email to user

    return NextResponse.json({
      message: 'Registration approved successfully',
      registration,
    });
  } catch (error) {
    console.error('Approve registration error:', error);
    return NextResponse.json(
      { error: 'Failed to approve registration' },
      { status: 500 }
    );
  }
}
