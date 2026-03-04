import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { GlassCard } from '@/components/ui/glass-card';

export default async function HotelsPage() {
  const hotels = await prisma.hotel.findMany({
    include: {
      _count: {
        select: { assignments: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            Hotels
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage event hotels and accommodations
          </p>
        </div>
        <Link href="/admin/hotels/new">
          <button className="flex items-center gap-2 px-4 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover transition-colors">
            <span className="material-symbols-outlined text-xl">add</span>
            Add Hotel
          </button>
        </Link>
      </div>

      {/* Hotels Grid */}
      {hotels.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <span className="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4 block">
            hotel
          </span>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No hotels added yet
          </p>
          <Link href="/admin/hotels/new">
            <button className="px-4 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover transition-colors">
              Add Your First Hotel
            </button>
          </Link>
        </GlassCard>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {hotels.map((hotel) => (
            <Link key={hotel.id} href={`/admin/hotels/${hotel.id}`}>
              <GlassCard className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                {hotel.imageUrl && (
                  <div className="mb-4 h-40 rounded-lg overflow-hidden">
                    <img
                      src={hotel.imageUrl}
                      alt={hotel.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <h3 className="text-lg font-bold text-[#0d0d1b] dark:text-white mb-2">
                  {hotel.name}
                </h3>
                <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-sm">
                      location_on
                    </span>
                    <span>{hotel.city}, {hotel.country}</span>
                  </div>
                  {hotel.contactEmail && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">
                        mail
                      </span>
                      <span>{hotel.contactEmail}</span>
                    </div>
                  )}
                  {hotel.contactPhone && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm">
                        phone
                      </span>
                      <span>{hotel.contactPhone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                    <span className="material-symbols-outlined text-sm">
                      group
                    </span>
                    <span>{hotel._count.assignments} assignments</span>
                  </div>
                </div>
              </GlassCard>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
