'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface FeedbackFormProps {
  eventId: string;
  eventSlug: string;
}

export default function FeedbackForm({ eventId, eventSlug }: FeedbackFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    overallRating: 0,
    contentRating: 0,
    venueRating: 0,
    networkingRating: 0,
    comments: '',
    suggestions: '',
    wouldRecommend: true,
  });

  const handleStarClick = (field: string, rating: number) => {
    setFormData((prev) => ({ ...prev, [field]: rating }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.overallRating === 0) {
      setError('Please provide an overall rating');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/v1/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId,
          overallRating: formData.overallRating,
          contentRating: formData.contentRating || undefined,
          venueRating: formData.venueRating || undefined,
          networkingRating: formData.networkingRating || undefined,
          comments: formData.comments || undefined,
          suggestions: formData.suggestions || undefined,
          wouldRecommend: formData.wouldRecommend,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit feedback');
      }

      // Refresh the page to show the thank you message
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  const StarRating = ({ value, onChange, label }: { value: number; onChange: (rating: number) => void; label: string }) => (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <span
              className={`material-symbols-outlined text-3xl ${
                star <= value ? 'text-yellow-500' : 'text-gray-300 dark:text-gray-600'
              }`}
            >
              star
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Overall Rating (Required) */}
      <div>
        <StarRating
          label="Overall Rating *"
          value={formData.overallRating}
          onChange={(rating) => handleStarClick('overallRating', rating)}
        />
      </div>

      {/* Content Rating */}
      <StarRating
        label="Content Quality (Optional)"
        value={formData.contentRating}
        onChange={(rating) => handleStarClick('contentRating', rating)}
      />

      {/* Venue Rating */}
      <StarRating
        label="Venue (Optional)"
        value={formData.venueRating}
        onChange={(rating) => handleStarClick('venueRating', rating)}
      />

      {/* Networking Rating */}
      <StarRating
        label="Networking Opportunities (Optional)"
        value={formData.networkingRating}
        onChange={(rating) => handleStarClick('networkingRating', rating)}
      />

      {/* Comments */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Comments (Optional)
        </label>
        <textarea
          value={formData.comments}
          onChange={(e) => setFormData((prev) => ({ ...prev, comments: e.target.value }))}
          rows={4}
          maxLength={2000}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-[#0d0d1b] dark:text-white focus:outline-none focus:ring-2 focus:ring-theme-primary"
          placeholder="Share your experience..."
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {formData.comments.length}/2000 characters
        </p>
      </div>

      {/* Suggestions */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Suggestions for Improvement (Optional)
        </label>
        <textarea
          value={formData.suggestions}
          onChange={(e) => setFormData((prev) => ({ ...prev, suggestions: e.target.value }))}
          rows={4}
          maxLength={2000}
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-[#0d0d1b] dark:text-white focus:outline-none focus:ring-2 focus:ring-theme-primary"
          placeholder="How can we make future events better?"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          {formData.suggestions.length}/2000 characters
        </p>
      </div>

      {/* Would Recommend */}
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="wouldRecommend"
          checked={formData.wouldRecommend}
          onChange={(e) => setFormData((prev) => ({ ...prev, wouldRecommend: e.target.checked }))}
          className="size-5 rounded border-gray-300 text-theme-primary focus:ring-theme-primary"
        />
        <label htmlFor="wouldRecommend" className="text-sm font-medium text-gray-700 dark:text-gray-300">
          I would recommend this event to others
        </label>
      </div>

      {/* Submit Button */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-12 rounded-xl bg-theme-primary text-white font-bold text-base shadow-lg shadow-primary/20 hover:bg-theme-primary-hover transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <span className="material-symbols-outlined animate-spin text-xl">
                progress_activity
              </span>
              Submitting...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-xl">send</span>
              Submit Feedback
            </>
          )}
        </button>
      </div>
    </form>
  );
}
