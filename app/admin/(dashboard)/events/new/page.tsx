import EventForm from '@/components/admin/EventForm';

export default function CreateEventPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create Event</h1>
        <p className="text-gray-500 mt-2">Add a new event to your system</p>
      </div>

      <EventForm />
    </div>
  );
}
