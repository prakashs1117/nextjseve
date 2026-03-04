import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import RegistrationDetailForm from '@/components/admin/RegistrationDetailForm';

export const dynamic = 'force-dynamic';

export default async function RegistrationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const registration = await prisma.registration.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          email: true,
          company: true,
          department: true,
          designation: true,
          specialization: true,
          experienceYears: true,
        },
      },
      event: {
        select: {
          id: true,
          title: true,
          slug: true,
          startTime: true,
          endTime: true,
          capacity: true,
        },
      },
    },
  });

  if (!registration) {
    notFound();
  }

  // Get hotel assignment if exists
  const hotelAssignment = await prisma.hotelAssignment.findUnique({
    where: {
      userId_eventId: {
        userId: registration.userId,
        eventId: registration.eventId,
      },
    },
    include: {
      hotel: {
        select: {
          id: true,
          name: true,
          address: true,
          city: true,
          state: true,
        },
      },
    },
  });

  // Get all hotels for dropdown
  const hotels = await prisma.hotel.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      address: true,
      city: true,
      state: true,
      roomCount: true,
    },
  });

  return (
    <div className="space-y-6">
      <RegistrationDetailForm
        registration={registration}
        hotelAssignment={hotelAssignment}
        hotels={hotels}
      />
    </div>
  );
}
