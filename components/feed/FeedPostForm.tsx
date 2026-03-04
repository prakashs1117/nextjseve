'use client';

import { useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { useRouter } from 'next/navigation';

interface FeedPostFormProps {
  eventId: string;
  userId: string;
  requireModeration: boolean;
}

export default function FeedPostForm({ eventId, userId, requireModeration }: FeedPostFormProps) {
  const router = useRouter();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      setError('Please write something before posting');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/v1/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId,
          content: content.trim(),
        }),
      });

      if (response.ok) {
        setContent('');
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to create post');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassCard className="p-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <span className="material-symbols-outlined text-theme-primary text-2xl">
            edit_note
          </span>
          <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">
            Share Your Thoughts
          </h2>
        </div>

        <textarea
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setError('');
          }}
          placeholder="What's on your mind? Share insights, ask questions, or connect with fellow attendees..."
          className="w-full min-h-[120px] p-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-[#0d0d1b] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-theme-primary resize-none"
          maxLength={1000}
          disabled={loading}
        />

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {content.length}/1000 characters
          </span>
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="flex items-center gap-2 h-10 px-6 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-xl">
                  progress_activity
                </span>
                Posting...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-xl">send</span>
                {requireModeration ? 'Submit for Review' : 'Post'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
            <span className="material-symbols-outlined text-red-600 text-xl">
              error
            </span>
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}
      </form>
    </GlassCard>
  );
}
