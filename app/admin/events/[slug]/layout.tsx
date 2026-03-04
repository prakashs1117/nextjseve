import { ReactNode } from 'react';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import EventSidebar from '@/components/admin/EventSidebar';
import EventTopNav from '@/components/admin/EventTopNav';

export const dynamic = 'force-dynamic';

export default async function EventLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Fetch event details for sidebar
  const event = await prisma.event.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
      startTime: true,
      endTime: true,
      bannerPath: true,
      status: true,
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen">
      <EventTopNav eventTitle={event.title} />
      <div className="flex flex-1">
        <EventSidebar event={event} />
        <main className="flex-1 lg:pl-64">
          <div className="p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
