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
import { useRouter } from 'next/navigation';

interface Post {
  id: string;
  content: string;
  status: string;
  createdAt: string;
  user: {
    username: string;
    email: string;
    company: string | null;
    designation: string | null;
  };
  event: {
    title: string;
    slug: string;
  };
  _count: {
    reactions: number;
    comments: number;
  };
}

interface FeedModerationListProps {
  eventId?: string;
}

export default function FeedModerationList({ eventId }: FeedModerationListProps = {}) {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, [search, statusFilter]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        ...(statusFilter && statusFilter !== 'all' && { status: statusFilter }),
        ...(search && { search }),
        ...(eventId && { eventId }),
      });

      const response = await fetch(`/api/v1/admin/posts?${params}`);
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts || []);
      }
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModerate = async (postId: string, action: 'APPROVED' | 'REJECTED') => {
    setActionLoading(postId);

    try {
      const response = await fetch(`/api/v1/posts/${postId}/moderate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: action === 'APPROVED' ? 'approve' : 'decline',
          reason: action === 'REJECTED' ? 'Post does not meet community guidelines' : undefined
        }),
      });

      if (response.ok) {
        fetchPosts();
      } else {
        alert('Failed to moderate post');
      }
    } catch (error) {
      alert('Error moderating post');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    setActionLoading(postId);

    try {
      const response = await fetch(`/api/v1/posts/${postId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchPosts();
      } else {
        alert('Failed to delete post');
      }
    } catch (error) {
      alert('Error deleting post');
    } finally {
      setActionLoading(null);
    }
  };

  const formatTimeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

    return new Date(date).toLocaleDateString();
  };

  return (
    <GlassCard className="p-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xl">
            search
          </span>
          <Input
            placeholder="Search posts by content or author..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 h-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
          />
        </div>

        <Select value={statusFilter || 'PENDING'} onValueChange={(value) => setStatusFilter(value)}>
          <SelectTrigger className="w-full sm:w-[180px] h-10 bg-white dark:bg-gray-900">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Posts</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="APPROVED">Approved</SelectItem>
            <SelectItem value="REJECTED">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 text-center">
            <span className="material-symbols-outlined text-theme-primary text-5xl mb-3 animate-spin">
              progress_activity
            </span>
            <p className="text-gray-600 dark:text-gray-400">Loading posts...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center">
            <span className="material-symbols-outlined text-gray-300 dark:text-gray-700 text-6xl mb-4">
              forum
            </span>
            <p className="text-gray-600 dark:text-gray-400">No posts found</p>
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="p-6 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3 flex-1">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-theme-primary to-theme-primary-hover text-white font-bold">
                    {post.user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-[#0d0d1b] dark:text-white">
                        {post.user.username}
                      </h4>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                          post.status === 'APPROVED'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : post.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                            : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>
                    {post.user.designation && post.user.company && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {post.user.designation} at {post.user.company}
                      </p>
                    )}
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">event</span>
                        {post.event.title}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">schedule</span>
                        {formatTimeAgo(post.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="mb-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <p className="text-[#0d0d1b] dark:text-white whitespace-pre-wrap break-words">
                  {post.content}
                </p>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">favorite</span>
                  {post._count.reactions} likes
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-base">comment</span>
                  {post._count.comments} comments
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                {post.status === 'PENDING' && (
                  <>
                    <button
                      onClick={() => handleModerate(post.id, 'APPROVED')}
                      disabled={actionLoading === post.id}
                      className="flex items-center gap-2 h-9 px-4 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">check_circle</span>
                      Approve
                    </button>
                    <button
                      onClick={() => handleModerate(post.id, 'REJECTED')}
                      disabled={actionLoading === post.id}
                      className="flex items-center gap-2 h-9 px-4 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">cancel</span>
                      Reject
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(post.id)}
                  disabled={actionLoading === post.id}
                  className="flex items-center gap-2 h-9 px-4 rounded-lg border-2 border-red-600 text-red-600 font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 transition-colors ml-auto"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
}
