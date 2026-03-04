import SiteSettingsForm from '@/components/admin/SiteSettingsForm';

export default function SiteSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">
          Site Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Configure global settings for your event platform
        </p>
      </div>

      <SiteSettingsForm />
    </div>
  );
}
