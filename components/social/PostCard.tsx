'use client';

import { useState } from 'react';
import Link from 'next/link';

interface PostCardProps {
  post: any;
  onEdit?: () => void;
  onDelete?: () => void;
  currentUserId?: string;
}

export function PostCard({ post, onEdit, onDelete, currentUserId }: PostCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const canEdit = currentUserId === post.userId;

  const renderContent = (content: string) => {
    // Highlight mentions and hashtags
    return content.split(/(\s+)/).map((part, idx) => {
      if (part.startsWith('@')) {
        return (
          <Link key={idx} href={`/profile/${part.slice(1)}`} className="text-theme-primary hover:underline">
            {part}
          </Link>
        );
      } else if (part.startsWith('#')) {
        return (
          <Link key={idx} href={`/posts?hashtag=${part.slice(1)}`} className="text-theme-primary hover:underline">
            {part}
          </Link>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {post.user.image ? (
          <img src={post.user.image} alt={post.user.username} className="w-10 h-10 rounded-full" />
        ) : (
          <div className="w-10 h-10 rounded-full bg-theme-primary text-white flex items-center justify-center font-semibold">
            {post.user.username[0].toUpperCase()}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <Link href={`/profile/${post.user.username}`} className="font-semibold text-gray-900 dark:text-white hover:underline">
              {post.user.username}
            </Link>
            {canEdit && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <span className="material-symbols-outlined text-sm">more_horiz</span>
                </button>
                {showMenu && (
                  <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-10">
                    {onEdit && (
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onEdit();
                        }}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-600"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          onDelete();
                        }}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-600"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
            {new Date(post.createdAt).toLocaleString()}
          </p>

          <div className="text-gray-900 dark:text-white whitespace-pre-wrap break-words">
            {renderContent(post.content)}
          </div>

          {post.imageUrl && (
            <img src={post.imageUrl} alt="Post image" className="mt-3 rounded-lg max-w-full" />
          )}

          <div className="flex items-center gap-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">favorite</span>
              {post._count?.reactions || 0}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">comment</span>
              {post._count?.comments || 0}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
