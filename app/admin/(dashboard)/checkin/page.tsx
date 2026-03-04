import CheckInInterface from '@/components/admin/CheckInInterface';

export default function CheckInPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          QR Code Check-In
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Check in attendees for events using QR code scanner or manual entry
        </p>
      </div>

      <CheckInInterface />
    </div>
  );
}
