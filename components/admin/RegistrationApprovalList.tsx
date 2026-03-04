'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Check, X, Loader2, Search, Hotel, Calendar } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface User {
  id: string;
  username: string;
  email: string;
  company?: string | null;
  department?: string | null;
  designation?: string | null;
  specialization?: string | null;
  experienceYears?: number | null;
}

interface Event {
  id: string;
  title: string;
  slug: string;
  startTime: Date;
  endTime: Date;
  capacity: number;
  _count: {
    registrations: number;
  };
}

interface Registration {
  id: string;
  userId: string;
  eventId: string;
  status: string;
  createdAt: Date;
  user: User;
  event: Event;
}

interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  state?: string | null;
  roomCount?: number | null;
}

interface RegistrationApprovalListProps {
  registrations: Registration[];
  hotels: Hotel[];
}

export default function RegistrationApprovalList({
  registrations: initialRegistrations,
  hotels,
}: RegistrationApprovalListProps) {
  const router = useRouter();
  const [registrations, setRegistrations] = useState(initialRegistrations);
  const [loading, setLoading] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);

  // Hotel assignment form state
  const [hotelId, setHotelId] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  const resetHotelForm = () => {
    setHotelId('');
    setRoomNumber('');
    setCheckInDate('');
    setCheckOutDate('');
    setSpecialRequests('');
  };

  const openDetailsDialog = (registration: Registration) => {
    setSelectedRegistration(registration);
    setShowDetailsDialog(true);

    // Set default dates from event
    const eventStart = new Date(registration.event.startTime);
    const eventEnd = new Date(registration.event.endTime);

    // Default check-in: day before event
    const defaultCheckIn = new Date(eventStart);
    defaultCheckIn.setDate(defaultCheckIn.getDate() - 1);
    setCheckInDate(defaultCheckIn.toISOString().split('T')[0]);

    // Default check-out: same as event end or day after
    const defaultCheckOut = new Date(eventEnd);
    setCheckOutDate(defaultCheckOut.toISOString().split('T')[0]);
  };

  const closeDetailsDialog = () => {
    setShowDetailsDialog(false);
    setSelectedRegistration(null);
    resetHotelForm();
    setError('');
    setSuccess('');
  };

  const handleApproveWithHotel = async () => {
    if (!selectedRegistration) return;

    setLoading(selectedRegistration.id);
    setError('');
    setSuccess('');

    try {
      // Check if event has capacity
      const availableSeats = selectedRegistration.event.capacity - selectedRegistration.event._count.registrations;
      const status = availableSeats > 0 ? 'CONFIRMED' : 'WAITLISTED';

      // Approve registration
      const approveResponse = await fetch(`/api/v1/admin/registrations/${selectedRegistration.id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (!approveResponse.ok) {
        const data = await approveResponse.json();
        throw new Error(data.error || 'Failed to approve registration');
      }

      // If hotel is selected, assign it
      if (hotelId && status === 'CONFIRMED') {
        const hotelResponse = await fetch('/api/v1/admin/hotel-assignments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: selectedRegistration.userId,
            eventId: selectedRegistration.eventId,
            hotelId,
            roomNumber: roomNumber || undefined,
            checkInDate,
            checkOutDate,
            specialRequests: specialRequests || undefined,
          }),
        });

        if (!hotelResponse.ok) {
          const data = await hotelResponse.json();
          throw new Error(data.error || 'Approved but failed to assign hotel');
        }

        setSuccess(`Registration approved and hotel assigned successfully!`);
      } else {
        setSuccess(`Registration ${status === 'CONFIRMED' ? 'approved' : 'added to waitlist'} successfully!`);
      }

      // Remove from list
      setRegistrations((prev) => prev.filter((r) => r.id !== selectedRegistration.id));
      router.refresh();

      setTimeout(() => {
        closeDetailsDialog();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to process registration');
    } finally {
      setLoading(null);
    }
  };

  const handleApproveOnly = async (registrationId: string, eventCapacity: number, confirmedCount: number) => {
    setLoading(registrationId);
    setError('');
    setSuccess('');

    try {
      // Check if event has capacity
      const status = confirmedCount < eventCapacity ? 'CONFIRMED' : 'WAITLISTED';

      const response = await fetch(`/api/v1/admin/registrations/${registrationId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        setSuccess(`Registration ${status === 'CONFIRMED' ? 'approved' : 'added to waitlist'} successfully`);
        // Remove from list
        setRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
        router.refresh();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to approve registration');
      }
    } catch (err) {
      setError('Failed to approve registration');
    } finally {
      setLoading(null);
    }
  };

  const handleReject = async (registrationId: string) => {
    setLoading(registrationId);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`/api/v1/admin/registrations/${registrationId}/reject`, {
        method: 'POST',
      });

      if (response.ok) {
        setSuccess('Registration rejected successfully');
        // Remove from list
        setRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
        router.refresh();

        if (selectedRegistration?.id === registrationId) {
          setTimeout(() => {
            closeDetailsDialog();
          }, 1500);
        } else {
          setTimeout(() => setSuccess(''), 3000);
        }
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to reject registration');
      }
    } catch (err) {
      setError('Failed to reject registration');
    } finally {
      setLoading(null);
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      reg.user.username.toLowerCase().includes(searchLower) ||
      reg.user.email.toLowerCase().includes(searchLower) ||
      reg.event.title.toLowerCase().includes(searchLower) ||
      (reg.user.company && reg.user.company.toLowerCase().includes(searchLower))
    );
  });

  return (
    <div className="space-y-6">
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

      {/* Statistics */}
      <GlassCard className="p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Pending Approvals</div>
            <div className="text-2xl font-bold text-[#0d0d1b] dark:text-white">
              {registrations.length}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Filtered Results</div>
            <div className="text-2xl font-bold text-theme-primary">
              {filteredRegistrations.length}
            </div>
          </div>
          <div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Hotels Available</div>
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {hotels.length}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Search */}
      <GlassCard className="p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search by name, email, company, or event..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </GlassCard>

      {/* Registrations List */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold text-[#0d0d1b] dark:text-white mb-4">
          Pending Registrations
        </h3>

        {filteredRegistrations.length === 0 ? (
          <div className="text-center py-12">
            <span className="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4 block">
              check_circle
            </span>
            <p className="text-gray-600 dark:text-gray-400">
              {registrations.length === 0
                ? 'No pending registrations'
                : 'No registrations match your search'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredRegistrations.map((registration) => {
              const isLoading = loading === registration.id;
              const availableSeats = registration.event.capacity - registration.event._count.registrations;
              const isFull = availableSeats <= 0;

              return (
                <div
                  key={registration.id}
                  className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-theme-primary dark:hover:border-theme-primary transition-colors cursor-pointer"
                  onClick={() => openDetailsDialog(registration)}
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* User & Event Info */}
                    <div className="flex-1 space-y-3">
                      {/* User Details */}
                      <div>
                        <div className="font-semibold text-[#0d0d1b] dark:text-white">
                          {registration.user.username}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {registration.user.email}
                        </div>
                      </div>

                      {/* Professional Info */}
                      {(registration.user.company || registration.user.designation) && (
                        <div className="flex flex-wrap gap-2 text-sm">
                          {registration.user.company && (
                            <Badge variant="outline" className="bg-blue-50 dark:bg-blue-900/20">
                              <span className="material-symbols-outlined text-xs mr-1">
                                business
                              </span>
                              {registration.user.company}
                            </Badge>
                          )}
                          {registration.user.designation && (
                            <Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/20">
                              <span className="material-symbols-outlined text-xs mr-1">
                                badge
                              </span>
                              {registration.user.designation}
                            </Badge>
                          )}
                          {registration.user.department && (
                            <Badge variant="outline" className="bg-green-50 dark:bg-green-900/20">
                              <span className="material-symbols-outlined text-xs mr-1">
                                apartment
                              </span>
                              {registration.user.department}
                            </Badge>
                          )}
                        </div>
                      )}

                      {/* Event Info */}
                      <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="material-symbols-outlined text-theme-primary text-lg">
                            event
                          </span>
                          <span className="font-medium text-[#0d0d1b] dark:text-white">
                            {registration.event.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">calendar_today</span>
                            {new Date(registration.event.startTime).toLocaleDateString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">groups</span>
                            {availableSeats} / {registration.event.capacity} seats available
                          </div>
                          {isFull && (
                            <Badge variant="outline" className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400">
                              Will be Waitlisted
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                          Registered: {new Date(registration.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="flex flex-col gap-2 min-w-[140px]" onClick={(e) => e.stopPropagation()}>
                      <Button
                        onClick={() => handleApproveOnly(registration.id, registration.event.capacity, registration.event._count.registrations)}
                        disabled={isLoading}
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                      >
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Approve
                          </>
                        )}
                      </Button>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            disabled={isLoading}
                            className="w-full border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Reject
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Reject Registration</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to reject this registration for{' '}
                              <strong>{registration.user.username}</strong>? This action cannot be
                              undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleReject(registration.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Reject
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Details Dialog with Hotel Assignment */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Registration Details & Approval</DialogTitle>
            <DialogDescription>
              Review user details and optionally assign hotel accommodation
            </DialogDescription>
          </DialogHeader>

          {selectedRegistration && (
            <div className="space-y-6">
              {/* Messages in Dialog */}
              {success && (
                <div className="p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded text-sm">
                  {success}
                </div>
              )}
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded text-sm">
                  {error}
                </div>
              )}

              {/* User Information */}
              <div className="space-y-4">
                <h4 className="font-semibold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined">person</span>
                  User Information
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-500">Name</Label>
                    <p className="font-medium">{selectedRegistration.user.username}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Email</Label>
                    <p className="font-medium">{selectedRegistration.user.email}</p>
                  </div>
                  {selectedRegistration.user.company && (
                    <div>
                      <Label className="text-gray-500">Company</Label>
                      <p className="font-medium">{selectedRegistration.user.company}</p>
                    </div>
                  )}
                  {selectedRegistration.user.designation && (
                    <div>
                      <Label className="text-gray-500">Designation</Label>
                      <p className="font-medium">{selectedRegistration.user.designation}</p>
                    </div>
                  )}
                  {selectedRegistration.user.department && (
                    <div>
                      <Label className="text-gray-500">Department</Label>
                      <p className="font-medium">{selectedRegistration.user.department}</p>
                    </div>
                  )}
                  {selectedRegistration.user.specialization && (
                    <div>
                      <Label className="text-gray-500">Specialization</Label>
                      <p className="font-medium">{selectedRegistration.user.specialization}</p>
                    </div>
                  )}
                  {selectedRegistration.user.experienceYears && (
                    <div>
                      <Label className="text-gray-500">Experience</Label>
                      <p className="font-medium">{selectedRegistration.user.experienceYears} years</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Event Information */}
              <div className="space-y-4">
                <h4 className="font-semibold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined">event</span>
                  Event Information
                </h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-500">Event</Label>
                    <p className="font-medium">{selectedRegistration.event.title}</p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Date</Label>
                    <p className="font-medium">
                      {new Date(selectedRegistration.event.startTime).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Capacity</Label>
                    <p className="font-medium">
                      {selectedRegistration.event._count.registrations} / {selectedRegistration.event.capacity} confirmed
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-500">Registered</Label>
                    <p className="font-medium">
                      {new Date(selectedRegistration.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hotel Assignment (Optional) */}
              <div className="space-y-4 border-t pt-4">
                <h4 className="font-semibold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                  <Hotel className="w-5 h-5" />
                  Hotel Assignment (Optional)
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  You can assign a hotel now or do it later from the event's hotel assignments page.
                </p>

                <div className="space-y-4">
                  <div>
                    <Label>Hotel</Label>
                    <Select value={hotelId} onValueChange={setHotelId}>
                      <SelectTrigger>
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
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Room Number</Label>
                          <Input
                            placeholder="e.g., 301"
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                          />
                        </div>
                        <div></div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label>Check-in Date</Label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                              type="date"
                              value={checkInDate}
                              onChange={(e) => setCheckInDate(e.target.value)}
                              className="pl-10"
                              required={!!hotelId}
                            />
                          </div>
                        </div>
                        <div>
                          <Label>Check-out Date</Label>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                              type="date"
                              value={checkOutDate}
                              onChange={(e) => setCheckOutDate(e.target.value)}
                              className="pl-10"
                              required={!!hotelId}
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <Label>Special Requests</Label>
                        <Textarea
                          placeholder="Any special requests or notes..."
                          value={specialRequests}
                          onChange={(e) => setSpecialRequests(e.target.value)}
                          rows={3}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="flex gap-2">
            <Button
              variant="outline"
              onClick={closeDetailsDialog}
              disabled={!!loading}
            >
              Cancel
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  disabled={!!loading}
                  className="border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400"
                >
                  <X className="w-4 h-4 mr-2" />
                  Reject
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reject Registration</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to reject this registration? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => selectedRegistration && handleReject(selectedRegistration.id)}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Reject
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              onClick={handleApproveWithHotel}
              disabled={!!loading || (!!hotelId && (!checkInDate || !checkOutDate))}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  {hotelId ? 'Approve & Assign Hotel' : 'Approve'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
