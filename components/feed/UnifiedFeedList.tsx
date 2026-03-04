'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';

interface User {
  id: string;
  username: string;
  email: string;
  company?: string | null;
  designation?: string | null;
}

interface Post {
  id: string;
  content: string;
  createdAt: string;
  user: User;
  status: string;
  _count?: {
    reactions: number;
    comments: number;
  };
  reactions?: Array<{
    id: string;
    userId: string;
  }>;
}

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: User;
}

interface UnifiedFeedListProps {
  initialPosts: Post[];
  eventSlug: string;
  currentUserId: string;
  isAdmin?: boolean;
  onModerate?: (postId: string, action: 'approve' | 'decline', reason?: string) => Promise<void>;
}

export default function UnifiedFeedList({
  initialPosts,
  eventSlug,
  currentUserId,
  isAdmin = false,
  onModerate,
}: UnifiedFeedListProps) {
  const router = useRouter();
  const [posts, setPosts] = useState(initialPosts);
  const [showComments, setShowComments] = useState<Record<string, boolean>>({});
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [newComment, setNewComment] = useState<Record<string, string>>({});
  const [loadingComment, setLoadingComment] = useState<Record<string, boolean>>({});
  const [moderationReason, setModerationReason] = useState<Record<string, string>>({});
  const [moderatingPost, setModeratingPost] = useState<string | null>(null);

  const getUserDisplayName = (user: User) => {
    return user.username;
  };

  const toggleComments = async (postId: string) => {
    setShowComments((prev) => ({ ...prev, [postId]: !prev[postId] }));

    if (!showComments[postId] && !comments[postId]) {
      try {
        const response = await fetch(`/api/v1/posts/${postId}/comments`);
        if (response.ok) {
          const data = await response.json();
          setComments((prev) => ({ ...prev, [postId]: data.comments }));
        }
      } catch (error) {
        console.error('Failed to load comments:', error);
      }
    }
  };

  const handleAddComment = async (postId: string, e?: React.KeyboardEvent) => {
    if (e && e.key !== 'Enter') return;
    if (!newComment[postId]?.trim()) return;

    setLoadingComment((prev) => ({ ...prev, [postId]: true }));

    try {
      const response = await fetch(`/api/v1/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment[postId].trim() }),
      });

      if (response.ok) {
        const data = await response.json();
        setComments((prev) => ({
          ...prev,
          [postId]: [data.comment, ...(prev[postId] || [])],
        }));
        setNewComment((prev) => ({ ...prev, [postId]: '' }));

        // Update comment count
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId && p._count
              ? { ...p, _count: { ...p._count, comments: p._count.comments + 1 } }
              : p
          )
        );
      }
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setLoadingComment((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const handleReaction = async (postId: string) => {
    const post = posts.find((p) => p.id === postId);
    if (!post) return;

    const userReacted = post.reactions?.some((r) => r.userId === currentUserId);

    try {
      const response = await fetch('/api/v1/posts/react', {
        method: userReacted ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });

      if (response.ok) {
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id === postId) {
              const newReactions = userReacted
                ? p.reactions?.filter((r) => r.userId !== currentUserId) || []
                : [...(p.reactions || []), { id: 'temp', userId: currentUserId }];

              return {
                ...p,
                reactions: newReactions,
                _count: p._count
                  ? { ...p._count, reactions: newReactions.length }
                  : { reactions: newReactions.length, comments: 0 },
              };
            }
            return p;
          })
        );
      }
    } catch (error) {
      console.error('Failed to toggle reaction:', error);
    }
  };

  const handleModeration = async (postId: string, action: 'approve' | 'decline') => {
    if (!onModerate) return;

    setModeratingPost(postId);
    try {
      await onModerate(postId, action, moderationReason[postId]);
      // Remove post from list after moderation
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (error) {
      console.error('Moderation failed:', error);
    } finally {
      setModeratingPost(null);
      setModerationReason((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  return (
    <div className="space-y-4">
      {posts.length === 0 ? (
        <GlassCard className="p-12">
          <div className="text-center">
            <span className="material-symbols-outlined text-gray-400 dark:text-gray-600 text-6xl mb-4">
              forum
            </span>
            <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
              No posts yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {isAdmin ? 'No posts to moderate at this time.' : 'Be the first to post!'}
            </p>
          </div>
        </GlassCard>
      ) : (
        posts.map((post) => {
          const userReacted = post.reactions?.some((r) => r.userId === currentUserId);

          return (
            <GlassCard key={post.id} className="p-6">
              {/* Post Header */}
              <div className="flex items-start gap-3 mb-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-theme-primary text-white font-bold">
                  {getUserDisplayName(post.user).charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white">
                        {getUserDisplayName(post.user)}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        @{post.user.username} • {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {post.status === 'PENDING' && (
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Post Content */}
              <p className="text-gray-800 dark:text-gray-200 mb-4 whitespace-pre-wrap leading-relaxed">
                {post.content}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                {!isAdmin && (
                  <>
                    <button
                      onClick={() => handleReaction(post.id)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                        userReacted
                          ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">
                        {userReacted ? 'favorite' : 'favorite_border'}
                      </span>
                      <span className="text-sm font-semibold">{post._count?.reactions || 0}</span>
                    </button>

                    <button
                      onClick={() => toggleComments(post.id)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
                    >
                      <span className="material-symbols-outlined text-lg">comment</span>
                      <span className="text-sm font-semibold">{post._count?.comments || 0}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Admin Moderation Actions */}
              {isAdmin && post.status === 'PENDING' && (
                <div className="mt-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg space-y-3">
                  <textarea
                    placeholder="Reason for action (optional)..."
                    value={moderationReason[post.id] || ''}
                    onChange={(e) =>
                      setModerationReason((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    className="w-full p-3 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none focus:border-theme-primary focus:outline-none"
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleModeration(post.id, 'approve')}
                      disabled={moderatingPost === post.id}
                      className="flex-1 h-10 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">check_circle</span>
                      Approve
                    </button>
                    <button
                      onClick={() => handleModeration(post.id, 'decline')}
                      disabled={moderatingPost === post.id}
                      className="flex-1 h-10 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                    >
                      <span className="material-symbols-outlined text-lg">cancel</span>
                      Decline
                    </button>
                  </div>
                </div>
              )}

              {/* Comments Section */}
              {!isAdmin && showComments[post.id] && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-4">
                  {/* Add Comment */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={newComment[post.id] || ''}
                      onChange={(e) =>
                        setNewComment((prev) => ({ ...prev, [post.id]: e.target.value }))
                      }
                      onKeyDown={(e) => handleAddComment(post.id, e)}
                      disabled={loadingComment[post.id]}
                      className="flex-1 h-10 px-4 rounded-lg border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    />
                    <button
                      onClick={() => handleAddComment(post.id)}
                      disabled={loadingComment[post.id] || !newComment[post.id]?.trim()}
                      className="px-4 h-10 rounded-lg bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover disabled:opacity-50 transition-colors"
                    >
                      Post
                    </button>
                  </div>

                  {/* Comments List */}
                  <div className="space-y-3">
                    {comments[post.id]?.map((comment) => (
                      <div key={comment.id} className="flex gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-theme-primary text-white text-xs font-bold flex-shrink-0">
                          {getUserDisplayName(comment.user).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm text-gray-900 dark:text-white">
                              {getUserDisplayName(comment.user)}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(comment.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-800 dark:text-gray-200">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>
          );
        })
      )}
    </div>
  );
}
