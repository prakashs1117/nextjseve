import Link from 'next/link';
import EventsList from '@/components/admin/EventsList';

export default function AdminEventsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            Events Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Create, edit, and manage your events
          </p>
        </div>
        <Link href="/admin/events/new">
          <button className="flex items-center gap-2 h-10 px-5 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
            <span className="material-symbols-outlined text-xl">add_circle</span>
            Create Event
          </button>
        </Link>
      </div>

      <EventsList />
    </div>
  );
}
