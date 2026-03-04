import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { privacySettingsSchema } from '@/lib/validations/privacy';
import { auth } from '@/auth';

// GET /api/v1/me/privacy - Get user's privacy settings
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get or create privacy settings
    let settings = await prisma.userPrivacySettings.findUnique({
      where: { userId: user.id },
    });

    if (!settings) {
      // Create default settings if they don't exist
      settings = await prisma.userPrivacySettings.create({
        data: {
          userId: user.id,
        },
      });
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Get privacy settings error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch privacy settings' },
      { status: 500 }
    );
  }
}

// PATCH /api/v1/me/privacy - Update privacy settings
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = privacySettingsSchema.partial().safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    // Check if settings exist
    const existing = await prisma.userPrivacySettings.findUnique({
      where: { userId: user.id },
    });

    let settings;
    if (existing) {
      // Update existing settings
      settings = await prisma.userPrivacySettings.update({
        where: { userId: user.id },
        data: validation.data,
      });
    } else {
      // Create new settings
      settings = await prisma.userPrivacySettings.create({
        data: {
          userId: user.id,
          ...validation.data,
        },
      });
    }

    return NextResponse.json({
      message: 'Privacy settings updated successfully',
      settings,
    });
  } catch (error) {
    console.error('Update privacy settings error:', error);
    return NextResponse.json(
      { error: 'Failed to update privacy settings' },
      { status: 500 }
    );
  }
}
