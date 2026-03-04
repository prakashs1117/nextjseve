import { prisma } from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { HeroSection } from '@/components/home/HeroSection';
import { StatsCards } from '@/components/home/StatsCards';
import { HighlightCarousel } from '@/components/home/HighlightCarousel';
import { CTAButtons } from '@/components/home/CTAButtons';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  // Fetch published events for highlights
  const events = await prisma?.event?.findMany({
    where: {
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
      startTime: {
        gte: new Date(),
      },
    },
    orderBy: { startTime: 'asc' },
    take: 3,
    include: {
      _count: {
        select: {
          registrations: {
            where: { status: 'CONFIRMED' },
          },
        },
      },
    },
  });

  // Calculate stats
  const totalEvents = await prisma.event.count({
    where: {
      status: 'PUBLISHED',
      visibility: 'PUBLIC',
    },
  });

  const totalAttendees = await prisma.registration.count({
    where: {
      status: { in: ['CONFIRMED', 'CHECKED_IN'] },
    },
  });

  // Mock highlights - in production, fetch from EventHighlight table
  const highlights = events.slice(0, 3).map((event) => ({
    id: event.id,
    title: event.title,
    subtitle: new Date(event.startTime).toLocaleDateString(),
    imagePath: event.bannerPath || '/placeholder-event.jpg',
  }));

  return (
    <AppLayout title="Home">
      <div className="bg-hero-gradient min-h-screen w-full overflow-x-hidden">
        <div className="w-full">
          <HeroSection
            title="Pharma Connect 2026"
            subtitle="The future of medical innovation and pharmaceutical excellence."
          />

          <div className="px-4 md:px-6">
            <StatsCards
              attendees={totalAttendees}
              sessions={totalEvents}
              speakers={15}
            />

            <CTAButtons />

            {highlights.length > 0 && <HighlightCarousel highlights={highlights} />}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
