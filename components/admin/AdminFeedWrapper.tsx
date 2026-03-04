'use client';

import { useRouter } from 'next/navigation';
import UnifiedFeedList from '@/components/feed/UnifiedFeedList';

interface AdminFeedWrapperProps {
  initialPosts: any[];
  currentUserId: string;
}

export default function AdminFeedWrapper({ initialPosts, currentUserId }: AdminFeedWrapperProps) {
  const router = useRouter();

  const handleModerate = async (postId: string, action: 'approve' | 'decline', reason?: string) => {
    const response = await fetch(`/api/v1/posts/${postId}/moderate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: action === 'approve' ? 'APPROVED' : 'DECLINED',
        moderatorNote: reason,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to moderate post');
    }

    router.refresh();
  };

  return (
    <UnifiedFeedList
      initialPosts={initialPosts}
      eventSlug=""
      currentUserId={currentUserId}
      isAdmin={true}
      onModerate={handleModerate}
    />
  );
}
