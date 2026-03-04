import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import RegistrationsList from '@/components/admin/RegistrationsList';

export const dynamic = 'force-dynamic';

export default async function EventRegistrationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { slug } = await params;
  const { status } = await searchParams;

  const event = await prisma.event.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Registrations
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage registrations for {event.title}
        </p>
      </div>

      <RegistrationsList eventId={event.id} eventSlug={slug} initialStatus={status} />
    </div>
  );
}
