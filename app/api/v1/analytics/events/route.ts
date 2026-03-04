import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user ? await prisma.user.findUnique({ where: { email: session.user.email! } }) : null;
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const eventId = searchParams.get('eventId');

    if (eventId) {
      // Single event analytics
      const event = await prisma.event.findUnique({
        where: { id: eventId },
        include: {
          registrations: {
            include: { user: true },
          },
          posts: true,
          feedback: true,
        },
      });

      if (!event) {
        return NextResponse.json({ error: 'Event not found' }, { status: 404 });
      }

      const totalRegistrations = event.registrations.length;
      const confirmedRegistrations = event.registrations.filter(r => r.status === 'CONFIRMED').length;
      const checkedIn = event.registrations.filter(r => r.status === 'CHECKED_IN').length;
      const waitlisted = event.registrations.filter(r => r.status === 'WAITLISTED').length;
      const cancelled = event.registrations.filter(r => r.status === 'CANCELLED').length;

      const registrationsByDay = event.registrations.reduce((acc: any, reg) => {
        const date = new Date(reg.createdAt).toISOString().split('T')[0];
        acc[date] = (acc[date] || 0) + 1;
        return acc;
      }, {});

      const registrationTrend = Object.entries(registrationsByDay).map(([date, count]) => ({
        date,
        count,
      }));

      const averageRating = event.feedback.length > 0
        ? event.feedback.reduce((sum, f) => sum + f.overallRating, 0) / event.feedback.length
        : 0;

      const attendeesByCompany = event.registrations.reduce((acc: any, reg) => {
        const company = reg.user.company || 'Unknown';
        acc[company] = (acc[company] || 0) + 1;
        return acc;
      }, {});

      const companyDistribution = Object.entries(attendeesByCompany)
        .map(([company, count]) => ({ company, count }))
        .sort((a: any, b: any) => b.count - a.count)
        .slice(0, 10);

      return NextResponse.json({
        event: {
          id: event.id,
          title: event.title,
          capacity: event.capacity,
          startTime: event.startTime,
          endTime: event.endTime,
        },
        overview: {
          totalRegistrations,
          confirmedRegistrations,
          checkedIn,
          waitlisted,
          cancelled,
          utilizationRate: (totalRegistrations / event.capacity) * 100,
          checkInRate: totalRegistrations > 0 ? (checkedIn / totalRegistrations) * 100 : 0,
          averageRating,
          totalPosts: event.posts.length,
          totalFeedback: event.feedback.length,
        },
        registrationTrend,
        companyDistribution,
      });
    } else {
      // Overall analytics
      const [
        totalEvents,
        publishedEvents,
        totalRegistrations,
        totalUsers,
        recentEvents,
      ] = await Promise.all([
        prisma.event.count(),
        prisma.event.count({ where: { status: 'PUBLISHED' } }),
        prisma.registration.count(),
        prisma.user.count(),
        prisma?.event?.findMany({
          take: 5,
          orderBy: { startTime: 'desc' },
          include: {
            _count: { select: { registrations: true, posts: true, feedback: true } },
          },
        }),
      ]);

      const eventsByMonth = await prisma.event.groupBy({
        by: ['createdAt'],
        _count: true,
        orderBy: { createdAt: 'asc' },
      });

      const registrationsByMonth = await prisma.registration.groupBy({
        by: ['createdAt'],
        _count: true,
        orderBy: { createdAt: 'asc' },
      });

      return NextResponse.json({
        overview: {
          totalEvents,
          publishedEvents,
          totalRegistrations,
          totalUsers,
          averageRegistrationsPerEvent: totalEvents > 0 ? totalRegistrations / totalEvents : 0,
        },
        recentEvents: recentEvents.map(e => ({
          id: e.id,
          title: e.title,
          slug: e.slug,
          startTime: e.startTime,
          registrations: e._count.registrations,
          posts: e._count.posts,
          feedback: e._count.feedback,
        })),
        trends: {
          eventsByMonth: eventsByMonth.map(e => ({
            month: new Date(e.createdAt).toISOString().slice(0, 7),
            count: e._count,
          })),
          registrationsByMonth: registrationsByMonth.map(r => ({
            month: new Date(r.createdAt).toISOString().slice(0, 7),
            count: r._count,
          })),
        },
      });
    }
  } catch (error) {
    console.error('Get analytics error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
