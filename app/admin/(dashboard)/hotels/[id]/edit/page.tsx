import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import HotelForm from '@/components/admin/HotelForm';

export const dynamic = 'force-dynamic';

export default async function EditHotelPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const hotel = await prisma.hotel.findUnique({
    where: { id },
  });

  if (!hotel) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Edit Hotel
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Update hotel details
        </p>
      </div>

      <HotelForm hotel={hotel} isEdit />
    </div>
  );
}
