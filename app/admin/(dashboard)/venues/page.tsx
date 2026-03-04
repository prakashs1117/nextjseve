import Link from 'next/link';
import VenuesList from '@/components/admin/VenuesList';

export default function VenuesManagementPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            Venue Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Create and manage event venues
          </p>
        </div>
        <Link href="/admin/venues/new">
          <button className="flex items-center gap-2 h-10 px-5 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
            <span className="material-symbols-outlined text-xl">add_circle</span>
            Add Venue
          </button>
        </Link>
      </div>

      <VenuesList />
    </div>
  );
}
