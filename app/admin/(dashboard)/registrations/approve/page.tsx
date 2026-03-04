import { prisma } from '@/lib/prisma';
import RegistrationApprovalList from '@/components/admin/RegistrationApprovalList';

export const dynamic = 'force-dynamic';

export default async function RegistrationApprovalPage() {
  // Get all pending registrations
  const pendingRegistrations = await prisma.registration.findMany({
    where: {
      status: 'PENDING',
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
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
          _count: {
            select: {
              registrations: {
                where: { status: 'CONFIRMED' },
              },
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  // Get all hotels for assignment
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
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Registration Approvals
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Review and approve pending event registrations
        </p>
      </div>

      <RegistrationApprovalList
        registrations={pendingRegistrations}
        hotels={hotels}
      />
    </div>
  );
}
