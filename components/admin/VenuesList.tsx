'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  capacity: number;
  _count: {
    events: number;
  };
}

export default function VenuesList() {
  const router = useRouter();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchVenues();
  }, [search]);

  const fetchVenues = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...(search && { search }),
      });

      const response = await fetch(`/api/v1/admin/venues?${params}`);
      if (response.ok) {
        const data = await response.json();
        setVenues(data.venues || []);
      }
    } catch (error) {
      console.error('Failed to fetch venues:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this venue?')) return;

    try {
      const response = await fetch(`/api/v1/admin/venues/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchVenues();
      } else {
        alert('Failed to delete venue');
      }
    } catch (error) {
      alert('Error deleting venue');
    }
  };

  return (
    <GlassCard className="p-6">
      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
            search
          </span>
          <Input
            placeholder="Search venues by name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
          />
        </div>
      </div>

      {/* Venues Grid */}
      {loading ? (
        <div className="p-12 text-center">
          <span className="material-symbols-outlined text-theme-primary text-5xl mb-3 animate-spin">
            progress_activity
          </span>
          <p className="text-gray-600 dark:text-gray-400">Loading venues...</p>
        </div>
      ) : venues.length === 0 ? (
        <div className="p-12 text-center">
          <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-6xl mb-4">
            location_off
          </span>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No venues found. Create your first venue to get started.
          </p>
          <Link href="/admin/venues/new">
            <button className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
              <span className="material-symbols-outlined text-xl">add_circle</span>
              Add Venue
            </button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {venues.map((venue) => (
            <div
              key={venue.id}
              className="p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-theme-primary transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-theme-primary text-2xl">
                    location_on
                  </span>
                  <div>
                    <h3 className="font-bold text-[#0d0d1b] dark:text-white">
                      {venue.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {venue.city}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {venue.address}
              </p>

              <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-blue-600 text-base">
                    groups
                  </span>
                  <span className="text-gray-700 dark:text-gray-300">
                    {venue.capacity} capacity
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="material-symbols-outlined text-purple-600 text-base">
                    event
                  </span>
                  <span className="text-gray-700 dark:text-gray-300">
                    {venue._count.events} events
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/admin/venues/${venue.id}`} className="flex-1">
                  <button className="w-full flex items-center justify-center gap-2 h-9 px-4 rounded-lg border-2 border-theme-primary text-theme-primary font-semibold hover:bg-theme-primary/5 transition-colors">
                    <span className="material-symbols-outlined text-base">edit</span>
                    Edit
                  </button>
                </Link>
                <button
                  onClick={() => handleDelete(venue.id)}
                  className="flex items-center justify-center gap-2 h-9 px-4 rounded-lg border-2 border-red-600 text-red-600 font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
