'use client';

import { useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Save, X, Edit } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  username: string;
  email: string;
  fullName?: string;
}

interface Registration {
  id: string;
  userId: string;
  user: User;
}

interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  roomCount?: number | null;
}

interface Assignment {
  id: string;
  userId: string;
  hotelId: string;
  roomNumber: string | null;
  checkInDate: Date;
  checkOutDate: Date;
  specialRequests: string | null;
  hotel: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
}

interface HotelAssignmentsManagerProps {
  event: {
    id: string;
    title: string;
    slug: string;
    startTime: Date;
    endTime: Date;
  };
  registrations: Registration[];
  hotels: Hotel[];
  assignments: Map<string, Assignment>;
}

export default function HotelAssignmentsManager({
  event,
  registrations,
  hotels,
  assignments: initialAssignments,
}: HotelAssignmentsManagerProps) {
  const router = useRouter();
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState<{
    [userId: string]: {
      hotelId: string;
      roomNumber: string;
      checkInDate: string;
      checkOutDate: string;
      specialRequests: string;
    };
  }>({});

  const getDefaultCheckInDate = () => {
    const date = new Date(event.startTime);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  };

  const getDefaultCheckOutDate = () => {
    const date = new Date(event.endTime);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const startEditing = (userId: string, assignment?: Assignment) => {
    setEditingUserId(userId);
    setFormData({
      ...formData,
      [userId]: assignment
        ? {
            hotelId: assignment.hotelId,
            roomNumber: assignment.roomNumber || '',
            checkInDate: new Date(assignment.checkInDate).toISOString().split('T')[0],
            checkOutDate: new Date(assignment.checkOutDate).toISOString().split('T')[0],
            specialRequests: assignment.specialRequests || '',
          }
        : {
            hotelId: '',
            roomNumber: '',
            checkInDate: getDefaultCheckInDate(),
            checkOutDate: getDefaultCheckOutDate(),
            specialRequests: '',
          },
    });
  };

  const cancelEditing = () => {
    setEditingUserId(null);
    setError('');
  };

  const saveAssignment = async (userId: string) => {
    const data = formData[userId];
    if (!data?.hotelId) {
      setError('Please select a hotel');
      return;
    }

    setLoading(userId);
    setError('');
    setSuccess('');

    try {
      const response = await fetch('/api/v1/admin/hotel-assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          eventId: event.id,
          hotelId: data.hotelId,
          roomNumber: data.roomNumber || null,
          checkInDate: new Date(data.checkInDate).toISOString(),
          checkOutDate: new Date(data.checkOutDate).toISOString(),
          specialRequests: data.specialRequests || null,
        }),
      });

      if (response.ok) {
        setSuccess('Hotel assigned successfully');
        setEditingUserId(null);
        router.refresh();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const result = await response.json();
        setError(result.error || 'Failed to assign hotel');
      }
    } catch (err) {
      setError('Failed to assign hotel');
    } finally {
      setLoading(null);
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      reg.user.username.toLowerCase().includes(searchLower) ||
      reg.user.email.toLowerCase().includes(searchLower) ||
      (reg.user.fullName && reg.user.fullName.toLowerCase().includes(searchLower))
    );
  });

  const assignedCount = Array.from(initialAssignments.keys()).length;
  const totalCount = registrations.length;

  return (
    <div className="space-y-6">
      {/* Success/Error Messages */}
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

      {/* Stats */}
      <GlassCard className="p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Total Registrations</div>
            <div className="text-2xl font-bold text-[#0d0d1b] dark:text-white">{totalCount}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Hotels Assigned</div>
            <div className="text-2xl font-bold text-theme-primary">{assignedCount}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Remaining</div>
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
              {totalCount - assignedCount}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Search */}
      <GlassCard className="p-6">
        <Input
          placeholder="Search by name, username, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </GlassCard>

      {/* Assignments List */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-4">
          Attendees & Hotel Assignments
        </h3>

        <div className="space-y-4">
          {filteredRegistrations.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400 text-center py-8">
              No attendees found
            </p>
          ) : (
            filteredRegistrations.map((registration) => {
              const assignment = initialAssignments.get(registration.userId);
              const isEditing = editingUserId === registration.userId;
              const isLoading = loading === registration.userId;

              return (
                <div
                  key={registration.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                >
                  {/* User Info */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="font-semibold text-[#0d0d1b] dark:text-white">
                        {registration.user.fullName || registration.user.username}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {registration.user.email}
                      </div>
                    </div>
                    {!isEditing && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEditing(registration.userId, assignment)}
                      >
                        {assignment ? (
                          <>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-sm mr-2">add</span>
                            Assign Hotel
                          </>
                        )}
                      </Button>
                    )}
                  </div>

                  {/* Current Assignment or Edit Form */}
                  {isEditing ? (
                    <div className="space-y-4 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-lg">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <Label>Hotel *</Label>
                          <Select
                            value={formData[registration.userId]?.hotelId || ''}
                            onValueChange={(value) =>
                              setFormData({
                                ...formData,
                                [registration.userId]: {
                                  ...formData[registration.userId],
                                  hotelId: value,
                                },
                              })
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select hotel" />
                            </SelectTrigger>
                            <SelectContent>
                              {hotels.map((hotel) => (
                                <SelectItem key={hotel.id} value={hotel.id}>
                                  {hotel.name} - {hotel.city}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Room Number</Label>
                          <Input
                            value={formData[registration.userId]?.roomNumber || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [registration.userId]: {
                                  ...formData[registration.userId],
                                  roomNumber: e.target.value,
                                },
                              })
                            }
                            placeholder="101"
                          />
                        </div>
                        <div>
                          <Label>Check-in Date *</Label>
                          <Input
                            type="date"
                            value={formData[registration.userId]?.checkInDate || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [registration.userId]: {
                                  ...formData[registration.userId],
                                  checkInDate: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                        <div>
                          <Label>Check-out Date *</Label>
                          <Input
                            type="date"
                            value={formData[registration.userId]?.checkOutDate || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [registration.userId]: {
                                  ...formData[registration.userId],
                                  checkOutDate: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                      </div>
                      <div>
                        <Label>Special Requests</Label>
                        <Textarea
                          value={formData[registration.userId]?.specialRequests || ''}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              [registration.userId]: {
                                ...formData[registration.userId],
                                specialRequests: e.target.value,
                              },
                            })
                          }
                          placeholder="Any special requirements..."
                          rows={2}
                        />
                      </div>
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" onClick={cancelEditing} disabled={isLoading}>
                          <X className="w-4 h-4 mr-2" />
                          Cancel
                        </Button>
                        <Button
                          onClick={() => saveAssignment(registration.userId)}
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Saving...
                            </>
                          ) : (
                            <>
                              <Save className="w-4 h-4 mr-2" />
                              Save Assignment
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  ) : assignment ? (
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Hotel</div>
                          <div className="font-medium text-[#0d0d1b] dark:text-white">
                            {assignment.hotel.name}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {assignment.hotel.city}
                          </div>
                        </div>
                        {assignment.roomNumber && (
                          <div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Room</div>
                            <div className="font-medium text-[#0d0d1b] dark:text-white">
                              {assignment.roomNumber}
                            </div>
                          </div>
                        )}
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Check-in</div>
                          <div className="font-medium text-[#0d0d1b] dark:text-white">
                            {new Date(assignment.checkInDate).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">Check-out</div>
                          <div className="font-medium text-[#0d0d1b] dark:text-white">
                            {new Date(assignment.checkOutDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      {assignment.specialRequests && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            Special Requests
                          </div>
                          <div className="text-sm text-[#0d0d1b] dark:text-white mt-1">
                            {assignment.specialRequests}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-gray-500 dark:text-gray-400 italic">
                      No hotel assigned yet
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </GlassCard>
    </div>
  );
}
