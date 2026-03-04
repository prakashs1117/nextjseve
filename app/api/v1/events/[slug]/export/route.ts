import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Require admin authentication (supports both session and JWT)
    await requireAdmin(request);

    const { slug } = await params;

    // Get event with registrations
    const event = await prisma.event.findUnique({
      where: { slug },
      include: {
        registrations: {
          include: {
            user: {
              select: {
                username: true,
                email: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: 'Event not found' },
        { status: 404 }
      );
    }

    // Generate CSV
    const headers = [
      'Registration ID',
      'Username',
      'Email',
      'Status',
      'QR Token',
      'Registered At',
      'Checked In At',
    ];

    const rows = event.registrations.map((reg) => [
      reg.id,
      reg.user.username,
      reg.user.email,
      reg.status,
      reg.qrToken,
      new Date(reg.createdAt).toISOString(),
      reg.checkedInAt ? new Date(reg.checkedInAt).toISOString() : '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="registrations-${slug}-${new Date().toISOString()}.csv"`,
      },
    });
  } catch (error) {
    console.error('Export registrations error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
