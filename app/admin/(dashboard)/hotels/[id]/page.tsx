import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import DeleteHotelButton from '@/components/admin/DeleteHotelButton';

export const dynamic = 'force-dynamic';

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const hotel = await prisma.hotel.findUnique({
    where: { id },
    include: {
      assignments: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
            },
          },
          event: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  if (!hotel) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            {hotel.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Hotel details and assignments
          </p>
        </div>
        <div className="flex gap-3">
          <Link href={`/admin/hotels/${hotel.id}/edit`}>
            <Button variant="outline">
              <span className="material-symbols-outlined text-xl mr-2">
                edit
              </span>
              Edit Hotel
            </Button>
          </Link>
          <DeleteHotelButton
            hotelId={hotel.id}
            hotelName={hotel.name}
            hasAssignments={hotel.assignments.length > 0}
          />
        </div>
      </div>

      {/* Hotel Information */}
      <GlassCard className="p-6">
        {hotel.imageUrl && (
          <div className="mb-6">
            <img
              src={hotel.imageUrl}
              alt={hotel.name}
              className="w-full h-64 object-cover rounded-lg"
            />
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Info */}
          <div>
            <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-4">
              Basic Information
            </h3>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Hotel Name</dt>
                <dd className="text-[#0d0d1b] dark:text-white font-medium">{hotel.name}</dd>
              </div>
              {hotel.roomCount && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Number of Rooms</dt>
                  <dd className="text-[#0d0d1b] dark:text-white font-medium">{hotel.roomCount}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Address */}
          <div>
            <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-4">
              Address
            </h3>
            <dl className="space-y-3">
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Street Address</dt>
                <dd className="text-[#0d0d1b] dark:text-white font-medium">{hotel.address}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">City</dt>
                <dd className="text-[#0d0d1b] dark:text-white font-medium">{hotel.city}</dd>
              </div>
              {hotel.state && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">State/Province</dt>
                  <dd className="text-[#0d0d1b] dark:text-white font-medium">{hotel.state}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm text-gray-500 dark:text-gray-400">Country</dt>
                <dd className="text-[#0d0d1b] dark:text-white font-medium">{hotel.country}</dd>
              </div>
            </dl>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-4">
              Contact Information
            </h3>
            <dl className="space-y-3">
              {hotel.contactEmail && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Email</dt>
                  <dd className="text-[#0d0d1b] dark:text-white font-medium">
                    <a href={`mailto:${hotel.contactEmail}`} className="hover:text-theme-primary">
                      {hotel.contactEmail}
                    </a>
                  </dd>
                </div>
              )}
              {hotel.contactPhone && (
                <div>
                  <dt className="text-sm text-gray-500 dark:text-gray-400">Phone</dt>
                  <dd className="text-[#0d0d1b] dark:text-white font-medium">
                    <a href={`tel:${hotel.contactPhone}`} className="hover:text-theme-primary">
                      {hotel.contactPhone}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {hotel.description && (
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-3">
              Description
            </h3>
            <p className="text-gray-600 dark:text-gray-400">{hotel.description}</p>
          </div>
        )}
      </GlassCard>

      {/* Assignments */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-4">
          Hotel Assignments ({hotel.assignments.length})
        </h3>

        {hotel.assignments.length === 0 ? (
          <p className="text-gray-600 dark:text-gray-400 text-center py-8">
            No assignments yet for this hotel
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    User
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Event
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Room
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Check-in
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Check-out
                  </th>
                </tr>
              </thead>
              <tbody>
                {hotel.assignments.map((assignment) => (
                  <tr
                    key={assignment.id}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="py-3 px-4">
                      <div>
                        <div className="font-medium text-[#0d0d1b] dark:text-white">
                          {assignment.user.username}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {assignment.user.email}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Link
                        href={`/admin/events/${assignment.event.slug}`}
                        className="text-theme-primary hover:underline"
                      >
                        {assignment.event.title}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-[#0d0d1b] dark:text-white">
                      {assignment.roomNumber || '-'}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {new Date(assignment.checkInDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                      {new Date(assignment.checkOutDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
