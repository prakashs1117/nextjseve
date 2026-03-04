import FeedModerationList from '@/components/admin/FeedModerationList';

export default function FeedModerationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Feed Moderation
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Review and moderate posts from event attendees
        </p>
      </div>

      <FeedModerationList />
    </div>
  );
}
