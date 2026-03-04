'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { GlassCard } from '@/components/ui/glass-card';

interface Post {
  id: string;
  content: string;
  createdAt: Date;
  user: {
    id: string;
    username: string;
    email: string;
    company: string | null;
    designation: string | null;
  };
  event: {
    id: string;
    title: string;
    slug: string;
  };
}

interface PostModerationCardProps {
  post: Post;
  adminId: string;
}

export default function PostModerationCard({ post, adminId }: PostModerationCardProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showDeclineReason, setShowDeclineReason] = useState(false);
  const [declineReason, setDeclineReason] = useState('');

  const handleApprove = async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/v1/posts/${post.id}/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
        }),
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to approve post');
      }
    } catch (err) {
      alert('Error approving post');
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async () => {
    if (!declineReason.trim()) {
      alert('Please provide a reason for declining');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/v1/posts/${post.id}/moderate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'decline',
          reason: declineReason.trim(),
        }),
      });

      if (response.ok) {
        router.refresh();
      } else {
        alert('Failed to decline post');
      }
    } catch (err) {
      alert('Error declining post');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <GlassCard className="p-6">
      {/* Event Info */}
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-200 dark:border-gray-700">
        <span className="material-symbols-outlined text-theme-primary text-xl">
          event
        </span>
        <Link
          href={`/events/${post.event.slug}/feed`}
          className="font-semibold text-theme-primary hover:underline"
        >
          {post.event.title}
        </Link>
      </div>

      {/* Author Info */}
      <div className="flex items-start gap-4 mb-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-theme-primary to-theme-primary-hover text-white font-bold text-lg">
          {post.user.username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1">
          <h3 className="font-bold text-[#0d0d1b] dark:text-white">
            {post.user.username}
          </h3>
          {post.user.designation && post.user.company && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {post.user.designation} at {post.user.company}
            </p>
          )}
          <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1 mt-1">
            <span className="material-symbols-outlined text-xs">schedule</span>
            {formatDate(post.createdAt)}
          </p>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
        <p className="text-[#0d0d1b] dark:text-white whitespace-pre-wrap break-words">
          {post.content}
        </p>
      </div>

      {/* Actions */}
      {!showDeclineReason ? (
        <div className="flex gap-3">
          <button
            onClick={handleApprove}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span className="material-symbols-outlined text-xl">check_circle</span>
            Approve
          </button>
          <button
            onClick={() => setShowDeclineReason(true)}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span className="material-symbols-outlined text-xl">cancel</span>
            Decline
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <textarea
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
            placeholder="Reason for declining (will be sent to the user)..."
            className="w-full min-h-[80px] p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-[#0d0d1b] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            disabled={loading}
          />
          <div className="flex gap-3">
            <button
              onClick={handleDecline}
              disabled={loading || !declineReason.trim()}
              className="flex-1 flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Declining...' : 'Confirm Decline'}
            </button>
            <button
              onClick={() => {
                setShowDeclineReason(false);
                setDeclineReason('');
              }}
              disabled={loading}
              className="px-4 h-10 rounded-lg border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </GlassCard>
  );
}
