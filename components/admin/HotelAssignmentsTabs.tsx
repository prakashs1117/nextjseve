'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Search, Hotel as HotelIcon, Edit, Trash2 } from 'lucide-react';
import HotelAssignmentForm from './HotelAssignmentForm';

interface User {
  id: string;
  username: string;
  firstName?: string | null;
  lastName?: string | null;
  email: string;
  company?: string | null;
  designation?: string | null;
}

interface Registration {
  id: string;
  userId: string;
  status: string;
  user: User;
}

interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  state?: string | null;
  roomCount?: number | null;
}

interface Assignment {
  id: string;
  userId: string;
  hotelId: string;
  roomNumber?: string | null;
  checkInDate: string;
  checkOutDate: string;
  specialRequests?: string | null;
  hotel: Hotel;
  user: User;
}

interface HotelAssignmentsTabsProps {
  eventId: string;
  eventSlug: string;
  eventTitle: string;
  eventStartTime: Date;
  eventEndTime: Date;
}

export default function HotelAssignmentsTabs({
  eventId,
  eventSlug,
  eventTitle,
  eventStartTime,
  eventEndTime,
}: HotelAssignmentsTabsProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'unassigned' | 'assigned'>('unassigned');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [sortBy, setSortBy] = useState<'name' | 'company' | 'hotel'>('name');
  const limit = 20;

  // For unassigned tab
  const [unassignedRegistrations, setUnassignedRegistrations] = useState<Registration[]>([]);

  // For assigned tab
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  // Hotels list
  const [hotels, setHotels] = useState<Hotel[]>([]);

  // Editing state
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [editingRegistrationId, setEditingRegistrationId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Form data for both new assignments and edits
  const [formData, setFormData] = useState<{
    [key: string]: {
      hotelId: string;
      roomNumber: string;
      checkInDate: string;
      checkOutDate: string;
      specialRequests: string;
    };
  }>({});

  useEffect(() => {
    fetchData();
  }, [activeTab, search, page, sortBy]);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      const response = await fetch('/api/v1/hotels');
      if (response.ok) {
        const data = await response.json();
        setHotels(data.hotels || []);
      }
    } catch (error) {
      console.error('Failed to fetch hotels:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'unassigned') {
        await fetchUnassigned();
      } else {
        await fetchAssigned();
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUnassigned = async () => {
    const params = new URLSearchParams({
      eventId,
      status: 'CONFIRMED,CHECKED_IN',
      assigned: 'false',
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
      ...(sortBy && { sortBy }),
    });

    const response = await fetch(`/api/v1/admin/hotel-assignments/unassigned?${params}`);
    if (response.ok) {
      const data = await response.json();
      setUnassignedRegistrations(data.registrations || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    }
  };

  const fetchAssigned = async () => {
    const params = new URLSearchParams({
      eventId,
      page: page.toString(),
      limit: limit.toString(),
      ...(search && { search }),
      ...(sortBy && { sortBy }),
    });

    const response = await fetch(`/api/v1/admin/hotel-assignments?${params}`);
    if (response.ok) {
      const data = await response.json();
      setAssignments(data.assignments || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    }
  };

  const getDisplayName = (user: User) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) return user.firstName;
    if (user.lastName) return user.lastName;
    return user.username;
  };

  const getDefaultCheckInDate = () => {
    const date = new Date(eventStartTime);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
  };

  const getDefaultCheckOutDate = () => {
    const date = new Date(eventEndTime);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const startEditingNew = (registration: Registration) => {
    setEditingRegistrationId(registration.id);
    setEditingAssignmentId(null);
    setFormData({
      ...formData,
      [registration.id]: {
        hotelId: '',
        roomNumber: '',
        checkInDate: getDefaultCheckInDate(),
        checkOutDate: getDefaultCheckOutDate(),
        specialRequests: '',
      },
    });
  };

  const startEditingExisting = (assignment: Assignment) => {
    setEditingAssignmentId(assignment.id);
    setEditingRegistrationId(null);
    setFormData({
      ...formData,
      [assignment.id]: {
        hotelId: assignment.hotel.id,
        roomNumber: assignment.roomNumber || '',
        checkInDate: new Date(assignment.checkInDate).toISOString().split('T')[0],
        checkOutDate: new Date(assignment.checkOutDate).toISOString().split('T')[0],
        specialRequests: assignment.specialRequests || '',
      },
    });
  };

  const cancelEditing = () => {
    setEditingRegistrationId(null);
    setEditingAssignmentId(null);
  };

  const saveAssignment = async (key: string, userId: string, isNew: boolean) => {
    const data = formData[key];
    if (!data?.hotelId) {
      alert('Please select a hotel');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/v1/admin/hotel-assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          eventId,
          hotelId: data.hotelId,
          roomNumber: data.roomNumber || null,
          checkInDate: new Date(data.checkInDate).toISOString(),
          checkOutDate: new Date(data.checkOutDate).toISOString(),
          specialRequests: data.specialRequests || null,
        }),
      });

      if (response.ok) {
        cancelEditing();
        fetchData();
        router.refresh();
      } else {
        alert('Failed to save assignment');
      }
    } catch (error) {
      alert('Error saving assignment');
    } finally {
      setSaving(false);
    }
  };

  const updateFormData = (key: string, field: string, value: string) => {
    setFormData({
      ...formData,
      [key]: {
        ...formData[key],
        [field]: value,
      },
    });
  };

  const handleUnassign = async (assignmentId: string) => {
    if (!confirm('Are you sure you want to remove this hotel assignment?')) return;

    try {
      const response = await fetch(`/api/v1/admin/hotel-assignments/${assignmentId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchData();
        router.refresh();
      } else {
        alert('Failed to remove assignment');
      }
    } catch (error) {
      alert('Error removing assignment');
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search by name, email, company, or hotel..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10"
            />
          </div>

          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Sort by Name</SelectItem>
              <SelectItem value="company">Sort by Company</SelectItem>
              {activeTab === 'assigned' && <SelectItem value="hotel">Sort by Hotel</SelectItem>}
            </SelectContent>
          </Select>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(value: any) => {
          setActiveTab(value);
          setPage(1);
        }}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="unassigned" className="text-orange-600">
              Not Assigned
              {activeTab === 'unassigned' && !loading && (
                <Badge variant="secondary" className="ml-2">
                  {total}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="assigned" className="text-green-600">
              Assigned
              {activeTab === 'assigned' && !loading && (
                <Badge variant="secondary" className="ml-2">
                  {total}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Unassigned Tab */}
          <TabsContent value="unassigned" className="mt-0">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="w-12 h-12 text-theme-primary animate-spin mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Loading...</p>
              </div>
            ) : unassignedRegistrations.length === 0 ? (
              <div className="text-center py-12">
                <HotelIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  All attendees have been assigned hotels
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {unassignedRegistrations.map((registration) => {
                  const isEditing = editingRegistrationId === registration.id;
                  const data = formData[registration.id];

                  return (
                    <div
                      key={registration.id}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="font-semibold text-[#0d0d1b] dark:text-white">
                            {getDisplayName(registration.user)}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {registration.user.email}
                          </div>
                          {registration.user.company && (
                            <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
                                {registration.user.company}
                              </Badge>
                              {registration.user.designation && (
                                <Badge variant="outline" className="ml-2 bg-purple-50 dark:bg-purple-900/20">
                                  {registration.user.designation}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                        {!isEditing && (
                          <Button
                            onClick={() => startEditingNew(registration)}
                            size="sm"
                            className="ml-4"
                          >
                            <HotelIcon className="w-4 h-4 mr-2" />
                            Assign Hotel
                          </Button>
                        )}
                      </div>

                      {isEditing && data && (
                        <HotelAssignmentForm
                          hotels={hotels}
                          formData={data}
                          onUpdateField={(field, value) => updateFormData(registration.id, field, value)}
                          onSave={() => saveAssignment(registration.id, registration.userId, true)}
                          onCancel={cancelEditing}
                          saving={saving}
                          saveLabel="Save Assignment"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Assigned Tab */}
          <TabsContent value="assigned" className="mt-0">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="w-12 h-12 text-theme-primary animate-spin mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Loading...</p>
              </div>
            ) : assignments.length === 0 ? (
              <div className="text-center py-12">
                <HotelIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  No hotel assignments yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {assignments.map((assignment) => {
                  const isEditing = editingAssignmentId === assignment.id;
                  const data = formData[assignment.id];

                  return (
                    <div
                      key={assignment.id}
                      className="p-4 border border-green-200 dark:border-green-900/30 rounded-lg bg-green-50/50 dark:bg-green-900/10"
                    >
                      {!isEditing ? (
                        <>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-semibold text-[#0d0d1b] dark:text-white">
                                {getDisplayName(assignment.user)}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {assignment.user.email}
                              </div>
                              <div className="mt-2 space-y-1">
                                <div className="flex items-center gap-2 text-sm">
                                  <HotelIcon className="w-4 h-4 text-green-600" />
                                  <span className="font-medium text-green-700 dark:text-green-400">
                                    {assignment.hotel.name}
                                  </span>
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  {assignment.hotel.address}, {assignment.hotel.city}
                                </div>
                                {assignment.roomNumber && (
                                  <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Room: {assignment.roomNumber}
                                  </div>
                                )}
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  {new Date(assignment.checkInDate).toLocaleDateString()} - {new Date(assignment.checkOutDate).toLocaleDateString()}
                                </div>
                                {assignment.specialRequests && (
                                  <div className="text-sm text-gray-600 dark:text-gray-400 italic">
                                    Note: {assignment.specialRequests}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2 ml-4">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => startEditingExisting(assignment)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleUnassign(assignment.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="mb-4">
                            <div className="font-semibold text-[#0d0d1b] dark:text-white">
                              {getDisplayName(assignment.user)}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {assignment.user.email}
                            </div>
                          </div>
                          {data && (
                            <HotelAssignmentForm
                              hotels={hotels}
                              formData={data}
                              onUpdateField={(field, value) => updateFormData(assignment.id, field, value)}
                              onSave={() => saveAssignment(assignment.id, assignment.userId, false)}
                              onCancel={cancelEditing}
                              saving={saving}
                              saveLabel="Save Changes"
                            />
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Page {page} of {totalPages} ({total} total)
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <span className="material-symbols-outlined text-base">chevron_left</span>
                Previous
              </Button>
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </Button>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
