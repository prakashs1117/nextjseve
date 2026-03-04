'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Feedback {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    username: string;
    email: string;
  };
  event: {
    title: string;
    slug: string;
  };
}

interface FeedbackManagementListProps {
  eventId?: string;
}

export default function FeedbackManagementList({ eventId }: FeedbackManagementListProps = {}) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('');
  const [stats, setStats] = useState({
    total: 0,
    average: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });

  useEffect(() => {
    fetchFeedbacks();
  }, [search, ratingFilter]);

  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...(ratingFilter && { rating: ratingFilter }),
        ...(search && { search }),
        ...(eventId && { eventId }),
      });

      const response = await fetch(`/api/v1/admin/feedback?${params}`);
      if (response.ok) {
        const data = await response.json();
        setFeedbacks(data.feedbacks || []);
        setStats(data.stats || stats);
      }
    } catch (error) {
      console.error('Failed to fetch feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`material-symbols-outlined text-xl ${
          i < rating ? 'text-yellow-500 fill-1' : 'text-gray-300 dark:text-gray-700'
        }`}
      >
        star
      </span>
    ));
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Feedback
            </span>
            <span className="material-symbols-outlined text-blue-600 text-2xl">
              feedback
            </span>
          </div>
          <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            {stats.total}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Average Rating
            </span>
            <span className="material-symbols-outlined text-yellow-500 text-2xl fill-1">
              star
            </span>
          </div>
          <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            {stats.average.toFixed(1)}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              5 Stars
            </span>
            <span className="material-symbols-outlined text-green-600 text-2xl">
              sentiment_very_satisfied
            </span>
          </div>
          <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            {stats.distribution[5]}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Low Ratings
            </span>
            <span className="material-symbols-outlined text-red-600 text-2xl">
              sentiment_dissatisfied
            </span>
          </div>
          <div className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            {stats.distribution[1] + stats.distribution[2]}
          </div>
        </GlassCard>
      </div>

      {/* Filters */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
              search
            </span>
            <Input
              placeholder="Search by user or event..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
            />
          </div>

          <Select value={ratingFilter || 'all'} onValueChange={(value) => setRatingFilter(value === 'all' ? '' : value)}>
            <SelectTrigger className="w-full sm:w-[180px] h-10 bg-white dark:bg-gray-900">
              <SelectValue placeholder="All Ratings" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              <SelectItem value="5">5 Stars</SelectItem>
              <SelectItem value="4">4 Stars</SelectItem>
              <SelectItem value="3">3 Stars</SelectItem>
              <SelectItem value="2">2 Stars</SelectItem>
              <SelectItem value="1">1 Star</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Feedback List */}
        <div className="space-y-4">
          {loading ? (
            <div className="p-12 text-center">
              <span className="material-symbols-outlined text-theme-primary text-5xl mb-3 animate-spin">
                progress_activity
              </span>
              <p className="text-gray-600 dark:text-gray-400">Loading feedback...</p>
            </div>
          ) : feedbacks.length === 0 ? (
            <div className="p-12 text-center">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-6xl mb-4">
                reviews
              </span>
              <p className="text-gray-600 dark:text-gray-400">No feedback found</p>
            </div>
          ) : (
            feedbacks.map((feedback) => (
              <div
                key={feedback.id}
                className="p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-[#0d0d1b] dark:text-white">
                        {feedback.user.username}
                      </h4>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        for {feedback.event.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {renderStars(feedback.rating)}
                      <span className="ml-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {feedback.rating}/5
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-500">
                    {new Date(feedback.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {feedback.comment && (
                  <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {feedback.comment}
                    </p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  );
}
