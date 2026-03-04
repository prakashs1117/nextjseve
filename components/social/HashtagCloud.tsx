'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface HashtagCloudProps {
  eventId?: string;
  limit?: number;
}

export function HashtagCloud({ eventId, limit = 10 }: HashtagCloudProps) {
  const [trending, setTrending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrending();
  }, [eventId]);

  const fetchTrending = async () => {
    try {
      const url = eventId
        ? `/api/v1/hashtags/trending?eventId=${eventId}&limit=${limit}`
        : `/api/v1/hashtags/trending?limit=${limit}`;
      const res = await fetch(url);
      const data = await res.json();
      setTrending(data.trending || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-500 dark:text-gray-400">Loading trending...</div>;
  }

  if (trending.length === 0) {
    return <div className="text-sm text-gray-500 dark:text-gray-400">No trending hashtags yet</div>;
  }

  const maxCount = Math.max(...trending.map(t => t.count));

  return (
    <div className="flex flex-wrap gap-2">
      {trending.map(({ hashtag, count }) => {
        const size = Math.max(0.8, (count / maxCount) * 1.5);
        return (
          <Link
            key={hashtag}
            href={`/posts?hashtag=${hashtag}`}
            className="px-3 py-1 bg-theme-primary/10 text-theme-primary rounded-full hover:bg-theme-primary/20 transition-colors"
            style={{ fontSize: `${size}rem` }}
          >
            #{hashtag}
            <span className="ml-1 text-xs opacity-70">({count})</span>
          </Link>
        );
      })}
    </div>
  );
}
