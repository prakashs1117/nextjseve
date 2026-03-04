'use client';

import { useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { useRouter } from 'next/navigation';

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
  _count: {
    reactions: number;
    comments: number;
  };
  reactions: { id: string }[];
}

interface FeedPostListProps {
  posts: Post[];
  currentUserId: string;
  eventSlug: string;
}

export default function FeedPostList({ posts, currentUserId, eventSlug }: FeedPostListProps) {
  const router = useRouter();
  const [loadingPostId, setLoadingPostId] = useState<string | null>(null);
  const [showComments, setShowComments] = useState<Record<string, boolean>>({});
  const [comments, setComments] = useState<Record<string, any[]>>({});
  const [newComment, setNewComment] = useState<Record<string, string>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});

  const handleReaction = async (postId: string, hasReacted: boolean) => {
    setLoadingPostId(postId);

    try {
      const response = await fetch('/api/v1/posts/react', {
        method: hasReacted ? 'DELETE' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId }),
      });

      if (response.ok) {
        router.refresh();
      }
    } catch (err) {
      console.error('Failed to react to post');
    } finally {
      setLoadingPostId(null);
    }
  };

  const toggleComments = async (postId: string) => {
    setShowComments(prev => ({ ...prev, [postId]: !prev[postId] }));

    // Fetch comments if opening and not already loaded
    if (!showComments[postId] && !comments[postId]) {
      try {
        const response = await fetch(`/api/v1/posts/${postId}/comments`);
        if (response.ok) {
          const data = await response.json();
          setComments(prev => ({ ...prev, [postId]: data.comments }));
        }
      } catch (err) {
        console.error('Failed to fetch comments');
      }
    }
  };

  const handleAddComment = async (postId: string) => {
    const content = newComment[postId]?.trim();
    if (!content) return;

    setLoadingComments(prev => ({ ...prev, [postId]: true }));

    try {
      const response = await fetch(`/api/v1/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments(prev => ({
          ...prev,
          [postId]: [...(prev[postId] || []), data.comment],
        }));
        setNewComment(prev => ({ ...prev, [postId]: '' }));
        router.refresh();
      }
    } catch (err) {
      console.error('Failed to add comment');
    } finally {
      setLoadingComments(prev => ({ ...prev, [postId]: false }));
    }
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);

    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="space-y-4">
      {posts.map((post) => {
        const hasReacted = post.reactions.length > 0;

        return (
          <GlassCard key={post.id} className="p-6">
            {/* Author Info */}
            <div className="flex items-start gap-4 mb-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-theme-primary to-theme-primary-hover text-white font-bold text-lg">
                {post.user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-[#0d0d1b] dark:text-white">
                    {post.user.username}
                  </h3>
                  {post.user.id === currentUserId && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                      You
                    </span>
                  )}
                </div>
                {post.user.designation && post.user.company && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {post.user.designation} at {post.user.company}
                  </p>
                )}
                <p className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-xs">schedule</span>
                  {formatTimeAgo(post.createdAt)}
                </p>
              </div>
            </div>

            {/* Post Content */}
            <div className="mb-4">
              <p className="text-[#0d0d1b] dark:text-white whitespace-pre-wrap break-words">
                {post.content}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => handleReaction(post.id, hasReacted)}
                disabled={loadingPostId === post.id}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  hasReacted
                    ? 'bg-purple-100 text-theme-primary dark:bg-purple-900/30 dark:text-purple-400'
                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                } disabled:opacity-50`}
              >
                <span className={`material-symbols-outlined text-xl ${hasReacted ? 'fill-1' : ''}`}>
                  favorite
                </span>
                <span className="text-sm">
                  {post._count.reactions > 0 && post._count.reactions}
                  {post._count.reactions === 0 && 'Like'}
                </span>
              </button>

              <button
                onClick={() => toggleComments(post.id)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <span className="material-symbols-outlined text-xl">
                  comment
                </span>
                <span className="text-sm">
                  {post._count.comments > 0 ? post._count.comments : 'Comment'}
                </span>
              </button>
            </div>

            {/* Comments Section */}
            {showComments[post.id] && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
                {/* Comment Input */}
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newComment[post.id] || ''}
                    onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                    placeholder="Write a comment..."
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-[#0d0d1b] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-theme-primary"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleAddComment(post.id);
                      }
                    }}
                  />
                  <button
                    onClick={() => handleAddComment(post.id)}
                    disabled={!newComment[post.id]?.trim() || loadingComments[post.id]}
                    className="px-4 py-2 rounded-lg bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loadingComments[post.id] ? 'Sending...' : 'Send'}
                  </button>
                </div>

                {/* Comments List */}
                <div className="space-y-3">
                  {comments[post.id]?.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-theme-primary to-theme-primary-hover text-white font-bold text-sm flex-shrink-0">
                        {comment.user.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm text-[#0d0d1b] dark:text-white">
                            {comment.user.username}
                          </span>
                          {comment.user.id === currentUserId && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                              You
                            </span>
                          )}
                          <span className="text-xs text-gray-500">
                            {formatTimeAgo(comment.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm text-[#0d0d1b] dark:text-white">
                          {comment.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>
        );
      })}
    </div>
  );
}
