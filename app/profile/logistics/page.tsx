'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';

interface HotelAssignment {
  id: string;
  roomNumber: string | null;
  checkInDate: string;
  checkOutDate: string;
  specialRequests: string | null;
  hotel: {
    id: string;
    name: string;
    address: string;
    city: string;
    contactEmail: string | null;
    contactPhone: string | null;
    imageUrl: string | null;
  };
  event: {
    id: string;
    title: string;
    slug: string;
  };
}

interface TravelInfo {
  id: string;
  arrivalDateTime: string | null;
  arrivalFlight: string | null;
  departureDateTime: string | null;
  departureFlight: string | null;
  transportMode: string | null;
  notes: string | null;
  event: {
    id: string;
    title: string;
    slug: string;
  };
}

export default function LogisticsPage() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get('eventId');

  const [hotelAssignment, setHotelAssignment] = useState<HotelAssignment | null>(null);
  const [travelInfo, setTravelInfo] = useState<TravelInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingTravel, setEditingTravel] = useState(false);
  const [travelForm, setTravelForm] = useState({
    arrivalDateTime: '',
    arrivalFlight: '',
    departureDateTime: '',
    departureFlight: '',
    transportMode: '',
    notes: '',
  });

  useEffect(() => {
    if (eventId) {
      fetchLogistics();
    }
  }, [eventId]);

  const fetchLogistics = async () => {
    try {
      setLoading(true);
      const [hotelRes, travelRes] = await Promise.all([
        fetch(`/api/v1/me/hotel?eventId=${eventId}`),
        fetch(`/api/v1/me/travel?eventId=${eventId}`),
      ]);

      if (hotelRes.ok) {
        const hotelData = await hotelRes.json();
        setHotelAssignment(hotelData.assignment);
      }

      if (travelRes.ok) {
        const travelData = await travelRes.json();
        setTravelInfo(travelData.travelInfo);
        if (travelData.travelInfo) {
          setTravelForm({
            arrivalDateTime: travelData.travelInfo.arrivalDateTime || '',
            arrivalFlight: travelData.travelInfo.arrivalFlight || '',
            departureDateTime: travelData.travelInfo.departureDateTime || '',
            departureFlight: travelData.travelInfo.departureFlight || '',
            transportMode: travelData.travelInfo.transportMode || '',
            notes: travelData.travelInfo.notes || '',
          });
        }
      }
    } catch (err) {
      setError('Failed to load logistics information');
    } finally {
      setLoading(false);
    }
  };

  const saveTravelInfo = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/me/travel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, ...travelForm }),
      });

      if (response.ok) {
        await fetchLogistics();
        setEditingTravel(false);
      } else {
        setError('Failed to save travel information');
      }
    } catch (err) {
      setError('Failed to save travel information');
    } finally {
      setLoading(false);
    }
  };

  if (!eventId) {
    return (
      <AppLayout title="Logistics">
        <div className="min-h-screen bg-hero-gradient p-8">
          <div className="max-w-4xl mx-auto">
            <GlassCard className="p-8 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                Please select an event to view logistics information
              </p>
              <Link href="/profile/registrations" className="mt-4 inline-block">
                <button className="px-4 py-2 bg-theme-primary text-white rounded-lg">
                  View My Registrations
                </button>
              </Link>
            </GlassCard>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (loading && !hotelAssignment && !travelInfo) {
    return (
      <AppLayout title="Logistics">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">
            progress_activity
          </span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Logistics">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
              Travel & Logistics
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage your accommodations and travel details
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg">
              {error}
            </div>
          )}

          {/* Hotel Assignment */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-theme-primary">
                hotel
              </span>
              Hotel Accommodation
            </h2>

            {hotelAssignment ? (
              <div className="space-y-4">
                {hotelAssignment.hotel.imageUrl && (
                  <img
                    src={hotelAssignment.hotel.imageUrl}
                    alt={hotelAssignment.hotel.name}
                    className="w-full h-48 object-cover rounded-lg"
                  />
                )}
                <div>
                  <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white">
                    {hotelAssignment.hotel.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {hotelAssignment.hotel.address}, {hotelAssignment.hotel.city}
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {hotelAssignment.roomNumber && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-theme-primary">
                        meeting_room
                      </span>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Room</p>
                        <p className="font-semibold text-[#0d0d1b] dark:text-white">
                          {hotelAssignment.roomNumber}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-theme-primary">
                      login
                    </span>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Check-in</p>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">
                        {new Date(hotelAssignment.checkInDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-theme-primary">
                      logout
                    </span>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">Check-out</p>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">
                        {new Date(hotelAssignment.checkOutDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {hotelAssignment.hotel.contactPhone && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-theme-primary">
                        phone
                      </span>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Contact</p>
                        <p className="font-semibold text-[#0d0d1b] dark:text-white">
                          {hotelAssignment.hotel.contactPhone}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {hotelAssignment.specialRequests && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                      Special Requests
                    </p>
                    <p className="text-[#0d0d1b] dark:text-white">
                      {hotelAssignment.specialRequests}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                No hotel accommodation assigned yet. The event organizer will provide details soon.
              </p>
            )}
          </GlassCard>

          {/* Travel Information */}
          <GlassCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-theme-primary">
                  flight
                </span>
                Travel Information
              </h2>
              <button
                onClick={() => setEditingTravel(!editingTravel)}
                className="text-sm text-theme-primary hover:text-theme-primary-hover font-semibold"
              >
                {editingTravel ? 'Cancel' : travelInfo ? 'Edit' : 'Add'}
              </button>
            </div>

            {editingTravel ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Arrival Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={travelForm.arrivalDateTime}
                      onChange={(e) => setTravelForm({ ...travelForm, arrivalDateTime: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Arrival Flight/Train
                    </label>
                    <input
                      type="text"
                      value={travelForm.arrivalFlight}
                      onChange={(e) => setTravelForm({ ...travelForm, arrivalFlight: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      placeholder="e.g., AA123"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Departure Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={travelForm.departureDateTime}
                      onChange={(e) => setTravelForm({ ...travelForm, departureDateTime: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Departure Flight/Train
                    </label>
                    <input
                      type="text"
                      value={travelForm.departureFlight}
                      onChange={(e) => setTravelForm({ ...travelForm, departureFlight: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                      placeholder="e.g., UA456"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Transport Mode
                    </label>
                    <select
                      value={travelForm.transportMode}
                      onChange={(e) => setTravelForm({ ...travelForm, transportMode: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    >
                      <option value="">Select</option>
                      <option value="flight">Flight</option>
                      <option value="train">Train</option>
                      <option value="car">Car</option>
                      <option value="bus">Bus</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Additional Notes
                  </label>
                  <textarea
                    value={travelForm.notes}
                    onChange={(e) => setTravelForm({ ...travelForm, notes: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800"
                    rows={3}
                    placeholder="Any special requirements or notes..."
                  />
                </div>
                <button
                  onClick={saveTravelInfo}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover disabled:opacity-50 transition-colors"
                >
                  {loading ? 'Saving...' : 'Save Travel Information'}
                </button>
              </div>
            ) : travelInfo ? (
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  {travelInfo.arrivalDateTime && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-theme-primary">
                        flight_land
                      </span>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Arrival</p>
                        <p className="font-semibold text-[#0d0d1b] dark:text-white">
                          {new Date(travelInfo.arrivalDateTime).toLocaleString()}
                        </p>
                        {travelInfo.arrivalFlight && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {travelInfo.arrivalFlight}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  {travelInfo.departureDateTime && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-theme-primary">
                        flight_takeoff
                      </span>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Departure</p>
                        <p className="font-semibold text-[#0d0d1b] dark:text-white">
                          {new Date(travelInfo.departureDateTime).toLocaleString()}
                        </p>
                        {travelInfo.departureFlight && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {travelInfo.departureFlight}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  {travelInfo.transportMode && (
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-theme-primary">
                        directions
                      </span>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Transport</p>
                        <p className="font-semibold text-[#0d0d1b] dark:text-white capitalize">
                          {travelInfo.transportMode}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                {travelInfo.notes && (
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Notes</p>
                    <p className="text-[#0d0d1b] dark:text-white">{travelInfo.notes}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">
                Click "Add" to provide your travel information
              </p>
            )}
          </GlassCard>
        </div>
      </div>
    </AppLayout>
  );
}
