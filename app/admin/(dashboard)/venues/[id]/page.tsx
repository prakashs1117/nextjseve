'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';
import { notFound } from 'next/navigation';

interface VenueEditPageProps {
  params: Promise<{ id: string }>;
}

export default function VenueEditPage({ params }: VenueEditPageProps) {
  const router = useRouter();
  const [id, setId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notFoundError, setNotFoundError] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [capacity, setCapacity] = useState('');
  const [description, setDescription] = useState('');
  const [parking, setParking] = useState('');
  const [publicTransport, setPublicTransport] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  useEffect(() => {
    params.then((p) => {
      setId(p.id);
      fetchVenue(p.id);
    });
  }, [params]);

  const fetchVenue = async (venueId: string) => {
    try {
      const response = await fetch(`/api/v1/admin/venues/${venueId}`);

      if (response.status === 404) {
        setNotFoundError(true);
        return;
      }

      if (response.ok) {
        const data = await response.json();
        const venue = data.venue;

        setName(venue.name || '');
        setAddress(venue.address || '');
        setCity(venue.city || '');
        setState(venue.state || '');
        setZipCode(venue.zipCode || '');
        setCountry(venue.country || '');
        setLatitude(venue.latitude?.toString() || '');
        setLongitude(venue.longitude?.toString() || '');
        setCapacity(venue.capacity?.toString() || '');
        setDescription(venue.description || '');
        setParking(venue.parking || '');
        setPublicTransport(venue.publicTransport || '');
        setContactEmail(venue.contactEmail || '');
        setContactPhone(venue.contactPhone || '');
      } else {
        setError('Failed to load venue');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const response = await fetch(`/api/v1/admin/venues/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          address,
          city,
          state,
          zipCode,
          country,
          latitude: latitude ? parseFloat(latitude) : null,
          longitude: longitude ? parseFloat(longitude) : null,
          capacity: capacity ? parseInt(capacity) : null,
          description: description || null,
          parking: parking || null,
          publicTransport: publicTransport || null,
          contactEmail: contactEmail || null,
          contactPhone: contactPhone || null,
        }),
      });

      if (response.ok) {
        router.push('/admin/venues');
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to update venue');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (notFoundError) {
    notFound();
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <span className="material-symbols-outlined text-theme-primary text-5xl mb-3 animate-spin">
            progress_activity
          </span>
          <p className="text-gray-600 dark:text-gray-400">Loading venue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/venues">
          <span className="material-symbols-outlined text-gray-600 dark:text-gray-400 cursor-pointer hover:text-theme-primary">
            arrow_back
          </span>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            Edit Venue
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Update venue information
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-theme-primary">
              place
            </span>
            Basic Information
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                Venue Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Grand Conference Center"
                className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
              />
            </div>

            <div>
              <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the venue..."
                rows={3}
                className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 p-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400 resize-none"
              />
            </div>

            <div>
              <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                Capacity
              </label>
              <input
                type="number"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                placeholder="Maximum number of attendees"
                min="1"
                className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
              />
            </div>
          </div>
        </GlassCard>

        {/* Address Information */}
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-theme-primary">
              location_on
            </span>
            Address
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                Street Address *
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                placeholder="123 Main Street"
                className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  City *
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  placeholder="San Francisco"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  State *
                </label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                  placeholder="CA"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  required
                  placeholder="94102"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  Country *
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                  placeholder="USA"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  placeholder="37.7749"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  placeholder="-122.4194"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Additional Details */}
        <GlassCard className="p-6">
          <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-theme-primary">
              info
            </span>
            Additional Details
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                Parking Information
              </label>
              <textarea
                value={parking}
                onChange={(e) => setParking(e.target.value)}
                placeholder="e.g. Free parking available on-site"
                rows={2}
                className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 p-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400 resize-none"
              />
            </div>

            <div>
              <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                Public Transport
              </label>
              <textarea
                value={publicTransport}
                onChange={(e) => setPublicTransport(e.target.value)}
                placeholder="e.g. Accessible via Metro Line 1, Bus 45"
                rows={2}
                className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 p-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400 resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="venue@example.com"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>

              <div>
                <label className="text-[#0d0d1b] dark:text-gray-300 text-sm font-medium pb-1.5 ml-1 block">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="form-input w-full rounded-lg border border-[#cfcfe7] dark:border-gray-700 bg-white dark:bg-[#0e0c1a]/50 h-12 px-4 text-[#0d0d1b] dark:text-white focus:ring-2 focus:ring-theme-primary focus:border-theme-primary placeholder:text-gray-400"
                />
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Error Message */}
        {error && (
          <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-800 dark:text-red-300">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 h-12 rounded-xl bg-theme-primary text-white font-bold text-base shadow-lg shadow-primary/20 hover:bg-theme-primary-hover transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <span className="material-symbols-outlined animate-spin">
                  progress_activity
                </span>
                Saving...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined">save</span>
                Update Venue
              </>
            )}
          </button>
          <Link href="/admin/venues">
            <button
              type="button"
              className="h-12 px-6 rounded-xl border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
          </Link>
        </div>
      </form>
    </div>
  );
}
