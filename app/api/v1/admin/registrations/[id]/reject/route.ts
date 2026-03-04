import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// POST /api/v1/admin/registrations/:id/reject - Reject registration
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

    // Update registration status to CANCELLED
    const registration = await prisma.registration.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        user: true,
        event: true,
      },
    });

    // TODO: Send rejection email to user

    return NextResponse.json({
      message: 'Registration rejected successfully',
      registration,
    });
  } catch (error) {
    console.error('Reject registration error:', error);
    return NextResponse.json(
      { error: 'Failed to reject registration' },
      { status: 500 }
    );
  }
}
