'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { GlassCard } from '@/components/ui/glass-card';

interface CheckInResult {
  id: string;
  user: {
    username: string;
    email: string;
  };
  event: {
    title: string;
    startTime: string;
  };
  checkedInAt: string;
}

interface CheckInInterfaceProps {
  eventId?: string;
}

export default function CheckInInterface({ eventId }: CheckInInterfaceProps = {}) {
  const [qrToken, setQrToken] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    data?: CheckInResult;
  } | null>(null);
  const [recentCheckIns, setRecentCheckIns] = useState<CheckInResult[]>([]);

  useEffect(() => {
    fetchRecentCheckIns();
  }, []);

  const fetchRecentCheckIns = async () => {
    try {
      const params = new URLSearchParams({
        ...(eventId && { eventId }),
      });
      const response = await fetch(`/api/v1/admin/recent-checkins?${params}`);
      if (response.ok) {
        const data = await response.json();
        setRecentCheckIns(data.checkIns || []);
      }
    } catch (error) {
      console.error('Failed to fetch recent check-ins');
    }
  };

  const handleCheckIn = async (token: string, isEmailSearch: boolean = false) => {
    if (!token.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      // Build request body based on search type
      let requestBody: any;

      if (isEmailSearch) {
        // Email/username search requires eventId
        if (!eventId) {
          setResult({
            success: false,
            message: 'Event ID is required for email search',
          });
          setLoading(false);
          return;
        }
        requestBody = {
          email: token.trim(),
          eventId
        };
      } else {
        // QR token check-in
        requestBody = { qrToken: token.trim() };
      }

      const response = await fetch('/api/v1/registrations/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        setResult({
          success: true,
          message: data.message,
          data: data.registration,
        });
        setQrToken('');
        setSearchTerm('');
        fetchRecentCheckIns();

        // Auto-clear success message after 5 seconds
        setTimeout(() => setResult(null), 5000);
      } else {
        setResult({
          success: false,
          message: data.error || 'Check-in failed',
        });
      }
    } catch (error) {
      setResult({
        success: false,
        message: 'Network error. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleCheckIn(qrToken, false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleCheckIn(searchTerm, true);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Check-in Form */}
      <div className="space-y-6">
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-theme-primary text-2xl">
              qr_code_scanner
            </span>
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">
              QR Code Check-In
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Input
                placeholder="Scan or paste QR token (UUID)"
                value={qrToken}
                onChange={(e) => setQrToken(e.target.value)}
                disabled={loading}
                autoFocus
                className="font-mono h-12 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
              </p>
            </div>
            <button
              type="submit"
              disabled={loading || !qrToken}
              className="w-full h-12 px-5 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  Checking in...
                </span>
              ) : (
                'Check In'
              )}
            </button>
          </form>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-theme-primary text-2xl">
              search
            </span>
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">
              Search by Email/Username
            </h2>
          </div>

          <form onSubmit={handleSearch} className="space-y-4">
            <Input
              placeholder="Enter email address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={loading || !eventId}
              className="h-12 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
            />
            <button
              type="submit"
              disabled={loading || !searchTerm || !eventId}
              className="w-full h-12 px-5 rounded-xl border-2 border-theme-primary text-theme-primary font-semibold hover:bg-theme-primary/5 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Search & Check In
            </button>
            {eventId ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Enter the attendee's email address to find and check in their registration.
              </p>
            ) : (
              <p className="text-xs text-yellow-600 dark:text-yellow-500">
                Email search is only available on event-specific check-in pages.
              </p>
            )}
          </form>
        </GlassCard>

        {/* Result Message */}
        {result && (
          <GlassCard className={`p-6 border-2 ${result.success ? 'border-green-500 bg-green-50/80 dark:bg-green-900/20' : 'border-red-500 bg-red-50/80 dark:bg-red-900/20'}`}>
            <div className="flex items-start gap-3">
              <span className={`material-symbols-outlined text-2xl flex-shrink-0 ${result.success ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {result.success ? 'check_circle' : 'cancel'}
              </span>
              <div className="flex-1">
                <p className={`font-semibold text-lg ${result.success ? 'text-green-800 dark:text-green-300' : 'text-red-800 dark:text-red-300'}`}>
                  {result.message}
                </p>

                {result.success && result.data && (
                  <div className="mt-4 space-y-2 text-sm text-green-700 dark:text-green-300">
                    <p><strong>User:</strong> {result.data.user.username}</p>
                    <p><strong>Email:</strong> {result.data.user.email}</p>
                    <p><strong>Event:</strong> {result.data.event.title}</p>
                    <p><strong>Time:</strong> {new Date(result.data.checkedInAt).toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        )}

        {/* Instructions */}
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="material-symbols-outlined text-theme-primary text-2xl">
              info
            </span>
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">
              Instructions
            </h2>
          </div>

          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-theme-primary text-lg mt-0.5">
                counter_1
              </span>
              <p>Ask attendees to show their QR code from the confirmation email</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-theme-primary text-lg mt-0.5">
                counter_2
              </span>
              <p>Scan the QR code or manually enter the token</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-theme-primary text-lg mt-0.5">
                counter_3
              </span>
              <p>The system will verify and check in the attendee</p>
            </div>
            <div className="mt-4 p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
              <p className="text-xs text-purple-700 dark:text-purple-300 flex items-center gap-2">
                <span className="material-symbols-outlined text-base">lightbulb</span>
                <strong>Tip:</strong> Click directly in the input field and scan with a barcode scanner for fastest check-in
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Recent Check-ins */}
      <div>
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-theme-primary text-2xl">
              schedule
            </span>
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">
              Recent Check-ins
            </h2>
          </div>

          {recentCheckIns.length === 0 ? (
            <div className="text-center py-12">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-6xl mb-4">
                no_accounts
              </span>
              <p className="text-gray-500 dark:text-gray-400">No check-ins yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {recentCheckIns.map((checkIn) => (
                <div
                  key={checkIn.id}
                  className="flex items-start justify-between p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-[#0d0d1b] dark:text-white">
                      {checkIn.user.username}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {checkIn.event.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">
                        schedule
                      </span>
                      {new Date(checkIn.checkedInAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    <span className="material-symbols-outlined text-sm">
                      check_circle
                    </span>
                    Checked In
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
