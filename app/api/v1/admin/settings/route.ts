import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/middleware/dual-auth';
import { updateSiteSettingsSchema } from '@/lib/validations/settings';

// GET /api/v1/admin/settings - Get current site settings
export async function GET(request: NextRequest) {
  try {
    // Require admin authentication
    await requireAdmin(request);

    // Get the first (and should be only) settings record
    let settings = await prisma.siteSettings.findFirst();

    // If no settings exist, create default settings
    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          siteName: 'Event Management System',
          primaryColor: '#503291',
          accentColor: '#9a78d6',
          fontFamily: 'Manrope',
          heroTitle: 'Upcoming Events',
          heroSubtitle: 'Discover and register for events',
          showStats: true,
          showHighlights: true,
        },
      });
    }

    return NextResponse.json({
      settings,
    });
  } catch (error) {
    console.error('Get settings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/v1/admin/settings - Update site settings
export async function POST(request: NextRequest) {
  try {
    // Require admin authentication
    await requireAdmin(request);

    const body = await request.json();

    // Validate input
    const validation = updateSiteSettingsSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.issues },
        { status: 400 }
      );
    }

    // Get the first settings record
    let settings = await prisma.siteSettings.findFirst();

    if (settings) {
      // Update existing settings
      settings = await prisma.siteSettings.update({
        where: { id: settings.id },
        data: validation.data,
      });
    } else {
      // Create new settings with provided data
      settings = await prisma.siteSettings.create({
        data: {
          siteName: validation.data.siteName || 'Event Management System',
          primaryColor: validation.data.primaryColor || '#503291',
          accentColor: validation.data.accentColor || '#9a78d6',
          fontFamily: validation.data.fontFamily || 'Manrope',
          heroTitle: validation.data.heroTitle || 'Upcoming Events',
          heroSubtitle: validation.data.heroSubtitle || 'Discover and register for events',
          showStats: validation.data.showStats ?? true,
          showHighlights: validation.data.showHighlights ?? true,
          smtpHost: validation.data.smtpHost,
          smtpPort: validation.data.smtpPort,
          smtpUser: validation.data.smtpUser,
          smtpPassword: validation.data.smtpPassword,
          fromEmail: validation.data.fromEmail,
          fromName: validation.data.fromName,
        },
      });
    }

    return NextResponse.json({
      message: 'Settings updated successfully',
      settings,
    });
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
