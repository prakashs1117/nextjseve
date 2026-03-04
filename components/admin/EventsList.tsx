'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Event {
  id: string;
  title: string;
  slug: string;
  status: string;
  visibility: string;
  startTime: string;
  capacity: number;
  _count: { registrations: number };
}

export default function EventsList() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchEvents();
  }, [search, statusFilter, visibilityFilter, page]);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(statusFilter && { status: statusFilter }),
        ...(visibilityFilter && { visibility: visibilityFilter }),
        ...(search && { search }),
      });

      const response = await fetch(`/api/v1/events?${params}`);
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      const response = await fetch(`/api/v1/events/${slug}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchEvents();
      } else {
        alert('Failed to delete event');
      }
    } catch (error) {
      alert('Error deleting event');
    }
  };

  const handlePublish = async (slug: string, currentStatus: string) => {
    const action = currentStatus === 'PUBLISHED' ? 'unpublish' : 'publish';

    try {
      const response = await fetch(`/api/v1/events/${slug}/${action}`, {
        method: 'POST',
      });

      if (response.ok) {
        fetchEvents();
      } else {
        alert(`Failed to ${action} event`);
      }
    } catch (error) {
      alert(`Error ${action}ing event`);
    }
  };

  const handleExport = async (slug: string) => {
    window.open(`/api/v1/events/${slug}/export`, '_blank');
  };

  return (
    <GlassCard className="p-6">
      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
            search
          </span>
          <Input
            placeholder="Search events..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-10 h-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
          />
        </div>

        <Select value={statusFilter || 'all'} onValueChange={(value) => {
          setStatusFilter(value === 'all' ? '' : value);
          setPage(1);
        }}>
          <SelectTrigger className="w-full sm:w-[180px] h-10 bg-white dark:bg-gray-900">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="DRAFT">Draft</SelectItem>
            <SelectItem value="PUBLISHED">Published</SelectItem>
            <SelectItem value="ARCHIVED">Archived</SelectItem>
          </SelectContent>
        </Select>

        <Select value={visibilityFilter || 'all'} onValueChange={(value) => {
          setVisibilityFilter(value === 'all' ? '' : value);
          setPage(1);
        }}>
          <SelectTrigger className="w-full sm:w-[180px] h-10 bg-white dark:bg-gray-900">
            <SelectValue placeholder="All Visibility" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Visibility</SelectItem>
            <SelectItem value="PUBLIC">Public</SelectItem>
            <SelectItem value="PRIVATE">Private</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Events Table */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900">
        {loading ? (
          <div className="p-8 text-center">
            <span className="material-symbols-outlined text-theme-primary text-5xl mb-3 animate-spin">
              progress_activity
            </span>
            <p className="text-gray-600 dark:text-gray-400">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-6xl mb-4">
              event_busy
            </span>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No events found. Create your first event to get started.
            </p>
            <Link href="/admin/events/new">
              <button className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover transition-colors">
                <span className="material-symbols-outlined text-xl">add_circle</span>
                Create Event
              </button>
            </Link>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Visibility</TableHead>
                <TableHead>Start Date</TableHead>
                <TableHead className="text-right">Registrations</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="font-semibold">
                    <Link
                      href={`/admin/events/${event.slug}`}
                      className="text-theme-primary hover:text-theme-primary-hover transition-colors"
                    >
                      {event.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        event.status === 'PUBLISHED'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : event.status === 'DRAFT'
                          ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                          : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                      }`}
                    >
                      {event.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                      {event.visibility}
                    </span>
                  </TableCell>
                  <TableCell>
                    {new Date(event.startTime).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    {event._count.registrations} / {event.capacity}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="inline-flex items-center justify-center size-8 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                          <span className="material-symbols-outlined text-gray-600 dark:text-gray-400">
                            more_vert
                          </span>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem onClick={() => router.push(`/admin/events/${event.slug}`)}>
                          <span className="material-symbols-outlined mr-2 text-base">dashboard</span>
                          Event Dashboard
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/admin/events/${event.slug}/settings`)}>
                          <span className="material-symbols-outlined mr-2 text-base">edit</span>
                          Edit Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/admin/events/${event.slug}/registrations`)}>
                          <span className="material-symbols-outlined mr-2 text-base">how_to_reg</span>
                          Registrations
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/admin/events/${event.slug}/hotels`)}>
                          <span className="material-symbols-outlined mr-2 text-base">hotel</span>
                          Hotel Assignments
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/admin/events/${event.slug}/checkin`)}>
                          <span className="material-symbols-outlined mr-2 text-base">qr_code_scanner</span>
                          Check-in
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => router.push(`/admin/events/${event.slug}/schedule`)}>
                          <span className="material-symbols-outlined mr-2 text-base">event_note</span>
                          Schedule
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => window.open(`/events/${event.slug}`, '_blank')}>
                          <span className="material-symbols-outlined mr-2 text-base">visibility</span>
                          View Public Page
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handlePublish(event.slug, event.status)}>
                          <span className="material-symbols-outlined mr-2 text-base">
                            {event.status === 'PUBLISHED' ? 'unpublished' : 'publish'}
                          </span>
                          {event.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleExport(event.slug)}>
                          <span className="material-symbols-outlined mr-2 text-base">download</span>
                          Export CSV
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(event.slug)}
                          className="text-red-600 dark:text-red-400"
                        >
                          <span className="material-symbols-outlined mr-2 text-base">delete</span>
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span className="material-symbols-outlined text-base">chevron_left</span>
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-gray-300 dark:border-gray-600 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <span className="material-symbols-outlined text-base">chevron_right</span>
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
