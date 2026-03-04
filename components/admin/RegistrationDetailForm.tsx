'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Edit, Save, X, Loader2, Calendar, Hotel as HotelIcon } from 'lucide-react';

interface Registration {
  id: string;
  status: string;
  createdAt: Date;
  checkedInAt: Date | null;
  user: {
    id: string;
    username: string;
    firstName?: string | null;
    lastName?: string | null;
    email: string;
    company?: string | null;
    department?: string | null;
    designation?: string | null;
    specialization?: string | null;
    experienceYears?: number | null;
  };
  event: {
    id: string;
    title: string;
    slug: string;
    startTime: Date;
    endTime: Date;
    capacity: number;
  };
}

interface HotelAssignment {
  id: string;
  hotelId: string;
  roomNumber?: string | null;
  checkInDate: Date;
  checkOutDate: Date;
  specialRequests?: string | null;
  hotel: {
    id: string;
    name: string;
    address: string;
    city: string;
    state?: string | null;
  };
}

interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  state?: string | null;
  roomCount?: number | null;
}

interface RegistrationDetailFormProps {
  registration: Registration;
  hotelAssignment: HotelAssignment | null;
  hotels: Hotel[];
}

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
  { value: 'CONFIRMED', label: 'Confirmed', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  { value: 'WAITLISTED', label: 'Waitlisted', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400' },
  { value: 'CHECKED_IN', label: 'Checked In', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
];

export default function RegistrationDetailForm({
  registration,
  hotelAssignment: initialHotelAssignment,
  hotels,
}: RegistrationDetailFormProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Helper function to get display name
  const getDisplayName = () => {
    if (registration.user.firstName && registration.user.lastName) {
      return `${registration.user.firstName} ${registration.user.lastName}`;
    }
    if (registration.user.firstName) {
      return registration.user.firstName;
    }
    if (registration.user.lastName) {
      return registration.user.lastName;
    }
    return registration.user.username;
  };

  // Form state
  const [editedStatus, setEditedStatus] = useState(registration.status);
  const [hotelId, setHotelId] = useState(initialHotelAssignment?.hotelId || '');
  const [roomNumber, setRoomNumber] = useState(initialHotelAssignment?.roomNumber || '');
  const [checkInDate, setCheckInDate] = useState(
    initialHotelAssignment
      ? new Date(initialHotelAssignment.checkInDate).toISOString().split('T')[0]
      : getDefaultCheckInDate()
  );
  const [checkOutDate, setCheckOutDate] = useState(
    initialHotelAssignment
      ? new Date(initialHotelAssignment.checkOutDate).toISOString().split('T')[0]
      : getDefaultCheckOutDate()
  );
  const [specialRequests, setSpecialRequests] = useState(initialHotelAssignment?.specialRequests || '');

  function getDefaultCheckInDate() {
    const date = new Date(registration.event.startTime);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  }

  function getDefaultCheckOutDate() {
    const date = new Date(registration.event.endTime);
    return date.toISOString().split('T')[0];
  }

  const handleEdit = () => {
    setIsEditing(true);
    setError('');
    setSuccess('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form to original values
    setEditedStatus(registration.status);
    setHotelId(initialHotelAssignment?.hotelId || '');
    setRoomNumber(initialHotelAssignment?.roomNumber || '');
    setCheckInDate(
      initialHotelAssignment
        ? new Date(initialHotelAssignment.checkInDate).toISOString().split('T')[0]
        : getDefaultCheckInDate()
    );
    setCheckOutDate(
      initialHotelAssignment
        ? new Date(initialHotelAssignment.checkOutDate).toISOString().split('T')[0]
        : getDefaultCheckOutDate()
    );
    setSpecialRequests(initialHotelAssignment?.specialRequests || '');
    setError('');
    setSuccess('');
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // Update status if changed
      if (editedStatus !== registration.status) {
        const statusResponse = await fetch(`/api/v1/admin/registrations/${registration.id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: editedStatus }),
        });

        if (!statusResponse.ok) {
          const data = await statusResponse.json();
          throw new Error(data.error || 'Failed to update status');
        }
      }

      // Update hotel assignment if confirmed and hotel selected
      if ((editedStatus === 'CONFIRMED' || editedStatus === 'CHECKED_IN') && hotelId) {
        // Convert date strings to ISO datetime format
        const checkInDateTime = new Date(checkInDate).toISOString();
        const checkOutDateTime = new Date(checkOutDate).toISOString();

        const hotelResponse = await fetch('/api/v1/admin/hotel-assignments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: registration.user.id,
            eventId: registration.event.id,
            hotelId,
            roomNumber: roomNumber || undefined,
            checkInDate: checkInDateTime,
            checkOutDate: checkOutDateTime,
            specialRequests: specialRequests || undefined,
          }),
        });

        if (!hotelResponse.ok) {
          const data = await hotelResponse.json();
          throw new Error(data.error || 'Failed to update hotel assignment');
        }
      }

      setSuccess('Changes saved successfully!');
      setIsEditing(false);

      // Refresh the page data
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    const statusOption = STATUS_OPTIONS.find(s => s.value === status);
    return statusOption?.color || 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/registrations">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Registrations
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
              Registration Details
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {getDisplayName()} - {registration.event.title}
            </p>
          </div>
        </div>
        {!isEditing ? (
          <Button onClick={handleEdit} className="bg-theme-primary hover:bg-theme-primary/90">
            <Edit className="w-4 h-4 mr-2" />
            Edit Registration
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel} disabled={saving}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-green-600 hover:bg-green-700 text-white">
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Messages */}
      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg">
          {success}
        </div>
      )}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* User Information */}
        <GlassCard className="p-6">
          <h2 className="text-xl font-semibold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">person</span>
            User Information
          </h2>
          <div className="space-y-4">
            <div>
              <Label className="text-gray-500">Name</Label>
              <p className="font-medium text-[#0d0d1b] dark:text-white">{getDisplayName()}</p>
              {(registration.user.firstName || registration.user.lastName) && (
                <p className="text-sm text-gray-500 dark:text-gray-400">Username: {registration.user.username}</p>
              )}
            </div>
            <div>
              <Label className="text-gray-500">Email</Label>
              <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.user.email}</p>
            </div>
            {registration.user.company && (
              <div>
                <Label className="text-gray-500">Company</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.user.company}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              {registration.user.designation && (
                <div>
                  <Label className="text-gray-500">Designation</Label>
                  <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.user.designation}</p>
                </div>
              )}
              {registration.user.department && (
                <div>
                  <Label className="text-gray-500">Department</Label>
                  <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.user.department}</p>
                </div>
              )}
            </div>
            {registration.user.specialization && (
              <div>
                <Label className="text-gray-500">Specialization</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.user.specialization}</p>
              </div>
            )}
            {registration.user.experienceYears && (
              <div>
                <Label className="text-gray-500">Experience</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.user.experienceYears} years</p>
              </div>
            )}
          </div>
        </GlassCard>

        {/* Event Information */}
        <GlassCard className="p-6">
          <h2 className="text-xl font-semibold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined">event</span>
            Event Information
          </h2>
          <div className="space-y-4">
            <div>
              <Label className="text-gray-500">Event Name</Label>
              <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.event.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-500">Start Date</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white">
                  {new Date(registration.event.startTime).toLocaleDateString()}
                </p>
              </div>
              <div>
                <Label className="text-gray-500">End Date</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white">
                  {new Date(registration.event.endTime).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div>
              <Label className="text-gray-500">Capacity</Label>
              <p className="font-medium text-[#0d0d1b] dark:text-white">{registration.event.capacity} attendees</p>
            </div>
            <div>
              <Label className="text-gray-500">Registered On</Label>
              <p className="font-medium text-[#0d0d1b] dark:text-white">
                {new Date(registration.createdAt).toLocaleString()}
              </p>
            </div>
            {registration.checkedInAt && (
              <div>
                <Label className="text-gray-500">Checked In At</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-green-600 text-base">check_circle</span>
                  {new Date(registration.checkedInAt).toLocaleString()}
                </p>
              </div>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Registration Status */}
      <GlassCard className="p-6">
        <h2 className="text-xl font-semibold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
          <span className="material-symbols-outlined">check_circle</span>
          Registration Status
        </h2>
        <div className="max-w-md">
          <Label>Current Status</Label>
          {isEditing ? (
            <Select value={editedStatus} onValueChange={setEditedStatus}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="mt-2">
              <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold ${getStatusColor(registration.status)}`}>
                {registration.status}
              </span>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Hotel Assignment */}
      {(editedStatus === 'CONFIRMED' || editedStatus === 'CHECKED_IN') && (
        <GlassCard className="p-6">
          <h2 className="text-xl font-semibold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
            <HotelIcon className="w-5 h-5" />
            Hotel Assignment
          </h2>

          {isEditing ? (
            <div className="space-y-6">
              <div className="max-w-md">
                <Label>Hotel</Label>
                <Select value={hotelId} onValueChange={setHotelId}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select hotel (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {hotels.map((hotel) => (
                      <SelectItem key={hotel.id} value={hotel.id}>
                        {hotel.name} - {hotel.city}, {hotel.state}
                        {hotel.roomCount && ` (${hotel.roomCount} rooms)`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {hotelId && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label>Room Number</Label>
                      <Input
                        className="mt-2"
                        placeholder="e.g., 301"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label>Check-in Date</Label>
                      <div className="relative mt-2">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="date"
                          value={checkInDate}
                          onChange={(e) => setCheckInDate(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Check-out Date</Label>
                      <div className="relative mt-2">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          type="date"
                          value={checkOutDate}
                          onChange={(e) => setCheckOutDate(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Special Requests</Label>
                    <Textarea
                      className="mt-2"
                      placeholder="Any special requests or notes..."
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      rows={4}
                    />
                  </div>
                </>
              )}
            </div>
          ) : initialHotelAssignment ? (
            <div className="space-y-4">
              <div>
                <Label className="text-gray-500">Hotel</Label>
                <p className="font-medium text-[#0d0d1b] dark:text-white mt-1">{initialHotelAssignment.hotel.name}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {initialHotelAssignment.hotel.address}, {initialHotelAssignment.hotel.city}, {initialHotelAssignment.hotel.state}
                </p>
              </div>
              {initialHotelAssignment.roomNumber && (
                <div>
                  <Label className="text-gray-500">Room Number</Label>
                  <p className="font-medium text-[#0d0d1b] dark:text-white mt-1">{initialHotelAssignment.roomNumber}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">Check-in Date</Label>
                  <p className="font-medium text-[#0d0d1b] dark:text-white mt-1">
                    {new Date(initialHotelAssignment.checkInDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-500">Check-out Date</Label>
                  <p className="font-medium text-[#0d0d1b] dark:text-white mt-1">
                    {new Date(initialHotelAssignment.checkOutDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              {initialHotelAssignment.specialRequests && (
                <div>
                  <Label className="text-gray-500">Special Requests</Label>
                  <p className="font-medium text-[#0d0d1b] dark:text-white mt-1">{initialHotelAssignment.specialRequests}</p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              No hotel assigned yet. Click Edit to assign a hotel.
            </p>
          )}
        </GlassCard>
      )}
    </div>
  );
}
