import FeedbackManagementList from '@/components/admin/FeedbackManagementList';

export default function FeedbackManagementPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
            Feedback Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            View and analyze feedback from event attendees
          </p>
        </div>
        <button className="flex items-center gap-2 h-10 px-5 rounded-xl border border-theme-primary text-theme-primary font-semibold hover:bg-theme-primary/5 transition-colors">
          <span className="material-symbols-outlined text-xl">download</span>
          Export CSV
        </button>
      </div>

      <FeedbackManagementList />
    </div>
  );
}
