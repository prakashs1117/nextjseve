'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Search, ChevronRight } from 'lucide-react';

interface Registration {
  id: string;
  status: string;
  createdAt: string;
  checkedInAt: string | null;
  user: {
    id: string;
    username: string;
    firstName?: string;
    lastName?: string;
    email: string;
    company?: string;
    department?: string;
    designation?: string;
  };
  event: {
    id: string;
    title: string;
    slug: string;
    startTime: string;
    capacity: number;
  };
}

const STATUS_TABS = [
  { value: 'ALL', label: 'All', color: 'text-gray-700' },
  { value: 'PENDING', label: 'Pending', color: 'text-orange-600' },
  { value: 'CONFIRMED', label: 'Confirmed', color: 'text-green-600' },
  { value: 'WAITLISTED', label: 'Waitlisted', color: 'text-yellow-600' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'text-gray-600' },
  { value: 'CHECKED_IN', label: 'Checked In', color: 'text-blue-600' },
];

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  CONFIRMED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  WAITLISTED: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  CANCELLED: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  CHECKED_IN: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

interface RegistrationsListProps {
  eventId?: string;
  eventSlug?: string;
  initialStatus?: string;
}

export default function RegistrationsList({ eventId, eventSlug, initialStatus }: RegistrationsListProps = {}) {
  const router = useRouter();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<string>(initialStatus || 'ALL');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  useEffect(() => {
    fetchRegistrations();
  }, [search, activeTab, page]);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(activeTab !== 'ALL' && { status: activeTab }),
        ...(search && { search }),
        ...(eventId && { eventId }),
      });

      const response = await fetch(`/api/v1/admin/registrations?${params}`);

      if (!response.ok) {
        console.error('Failed to fetch registrations');
        setLoading(false);
        return;
      }

      const data = await response.json();
      setRegistrations(data.registrations || []);
      setTotalPages(data.pagination?.totalPages || 1);
      setTotal(data.pagination?.total || 0);
    } catch (error) {
      console.error('Failed to fetch registrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    return STATUS_COLORS[status] || STATUS_COLORS.CANCELLED;
  };

  const getStatusCount = (status: string) => {
    if (status === 'ALL') return total;
    // This will show real count when tab is active
    if (status === activeTab) return total;
    return 0;
  };

  const getDisplayName = (user: Registration['user']) => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    if (user.lastName) {
      return user.lastName;
    }
    return user.username;
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search by name, email, company, or event..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-10"
            />
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(value) => {
          setActiveTab(value);
          setPage(1);
        }}>
          <TabsList className="grid w-full grid-cols-6 mb-6">
            {STATUS_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className={tab.color}>
                {tab.label}
                {(tab.value === activeTab || tab.value === 'ALL') && !loading && (
                  <Badge variant="secondary" className="ml-2">
                    {getStatusCount(tab.value)}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-0">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="w-12 h-12 text-theme-primary animate-spin mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Loading registrations...</p>
              </div>
            ) : registrations.length === 0 ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4 block">
                  assignment_late
                </span>
                <p className="text-gray-600 dark:text-gray-400">
                  No registrations found.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {registrations.map((registration) => (
                  <Link
                    key={registration.id}
                    href={eventSlug
                      ? `/admin/events/${eventSlug}/registrations/${registration.id}`
                      : `/admin/registrations/${registration.id}`
                    }
                  >
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-theme-primary dark:hover:border-theme-primary hover:shadow-md transition-all cursor-pointer group">
                      <div className="flex items-start justify-between gap-4">
                        {/* User & Event Info */}
                        <div className="flex-1 space-y-3">
                          {/* User Details */}
                          <div>
                            <div className="font-semibold text-[#0d0d1b] dark:text-white flex items-center gap-2">
                              {getDisplayName(registration.user)}
                              <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-theme-primary group-hover:translate-x-1 transition-all" />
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
                                  <span className="material-symbols-outlined text-xs mr-1">business</span>
                                  {registration.user.company}
                                </Badge>
                              )}
                              {registration.user.designation && (
                                <Badge variant="outline" className="bg-purple-50 dark:bg-purple-900/20">
                                  <span className="material-symbols-outlined text-xs mr-1">badge</span>
                                  {registration.user.designation}
                                </Badge>
                              )}
                            </div>
                          )}

                          {/* Event Info */}
                          <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="material-symbols-outlined text-theme-primary text-lg">event</span>
                              <span className="font-medium text-[#0d0d1b] dark:text-white">
                                {registration.event.title}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                              <div className="flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">calendar_today</span>
                                {new Date(registration.event.startTime).toLocaleDateString()}
                              </div>
                              <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusColor(registration.status)}`}>
                                {registration.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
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
