import HotelForm from '@/components/admin/HotelForm';

export default function CreateHotelPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Create Hotel
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Add a new hotel to the system
        </p>
      </div>

      <HotelForm />
    </div>
  );
}
