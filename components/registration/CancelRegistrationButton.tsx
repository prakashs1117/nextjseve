'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CancelRegistrationButtonProps {
  registrationId: string;
  eventTitle: string;
}

export default function CancelRegistrationButton({
  registrationId,
  eventTitle,
}: CancelRegistrationButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleCancel = async () => {
    setLoading(true);

    try {
      const response = await fetch(`/api/v1/registrations/${registrationId}/cancel`, {
        method: 'POST',
      });

      if (response.ok) {
        router.refresh();
        setShowConfirm(false);
      } else {
        alert('Failed to cancel registration');
      }
    } catch (error) {
      alert('Error cancelling registration');
    } finally {
      setLoading(false);
    }
  };

  if (!showConfirm) {
    return (
      <button
        onClick={() => setShowConfirm(true)}
        className="flex items-center justify-center gap-2 h-10 px-4 rounded-xl border-2 border-red-500 text-red-500 font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        <span className="material-symbols-outlined text-xl">cancel</span>
        Cancel Registration
      </button>
    );
  }

  return (
    <div className="space-y-3 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800">
      <p className="text-sm font-semibold text-red-800 dark:text-red-300">
        Cancel registration for "{eventTitle}"?
      </p>
      <p className="text-xs text-red-700 dark:text-red-400">
        This action cannot be undone. You'll need to register again if you change your mind.
      </p>
      <div className="flex gap-2">
        <button
          onClick={handleCancel}
          disabled={loading}
          className="flex-1 h-9 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Cancelling...' : 'Yes, Cancel'}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          disabled={loading}
          className="flex-1 h-9 rounded-lg border-2 border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          Keep It
        </button>
      </div>
    </div>
  );
}
