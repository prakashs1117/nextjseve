'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  enableRegistrations: boolean;
  requireEmailVerification: boolean;
  enableFeedByDefault: boolean;
  enableFeedbackByDefault: boolean;
}

export default function SiteSettingsForm() {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: 'Event Platform',
    siteDescription: 'Professional event management system',
    contactEmail: 'contact@example.com',
    enableRegistrations: true,
    requireEmailVerification: true,
    enableFeedByDefault: false,
    enableFeedbackByDefault: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/v1/admin/settings');
      if (response.ok) {
        const data = await response.json();
        if (data.settings) {
          setSettings(data.settings);
        }
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/v1/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Settings saved successfully!' });
        router.refresh();
      } else {
        setMessage({ type: 'error', text: 'Failed to save settings' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <GlassCard className="p-12">
        <div className="text-center">
          <span className="material-symbols-outlined text-theme-primary text-5xl mb-3 animate-spin">
            progress_activity
          </span>
          <p className="text-gray-600 dark:text-gray-400">Loading settings...</p>
        </div>
      </GlassCard>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* General Settings */}
      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-6 flex items-center gap-2">
          <span className="material-symbols-outlined text-theme-primary">
            settings
          </span>
          General Settings
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Site Name
            </label>
            <Input
              type="text"
              value={settings.siteName}
              onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
              className="h-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Site Description
            </label>
            <textarea
              value={settings.siteDescription}
              onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
              className="w-full min-h-[100px] p-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-[#0d0d1b] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-theme-primary resize-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Contact Email
            </label>
            <Input
              type="email"
              value={settings.contactEmail}
              onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              className="h-10 bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700"
              required
            />
          </div>
        </div>
      </GlassCard>

      {/* Registration Settings */}
      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-6 flex items-center gap-2">
          <span className="material-symbols-outlined text-theme-primary">
            how_to_reg
          </span>
          Registration Settings
        </h2>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
            <input
              type="checkbox"
              checked={settings.enableRegistrations}
              onChange={(e) => setSettings({ ...settings, enableRegistrations: e.target.checked })}
              className="w-5 h-5 rounded border-gray-300 text-theme-primary focus:ring-theme-primary"
            />
            <div className="flex-1">
              <p className="font-semibold text-[#0d0d1b] dark:text-white">
                Enable Event Registrations
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Allow users to register for events
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
            <input
              type="checkbox"
              checked={settings.requireEmailVerification}
              onChange={(e) => setSettings({ ...settings, requireEmailVerification: e.target.checked })}
              className="w-5 h-5 rounded border-gray-300 text-theme-primary focus:ring-theme-primary"
            />
            <div className="flex-1">
              <p className="font-semibold text-[#0d0d1b] dark:text-white">
                Require Email Verification
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Users must verify their email before registering
              </p>
            </div>
          </label>
        </div>
      </GlassCard>

      {/* Event Features */}
      <GlassCard className="p-6">
        <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-6 flex items-center gap-2">
          <span className="material-symbols-outlined text-theme-primary">
            event_available
          </span>
          Default Event Features
        </h2>

        <div className="space-y-4">
          <label className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
            <input
              type="checkbox"
              checked={settings.enableFeedByDefault}
              onChange={(e) => setSettings({ ...settings, enableFeedByDefault: e.target.checked })}
              className="w-5 h-5 rounded border-gray-300 text-theme-primary focus:ring-theme-primary"
            />
            <div className="flex-1">
              <p className="font-semibold text-[#0d0d1b] dark:text-white">
                Enable Event Feed by Default
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                New events will have social feed enabled by default
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 p-4 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
            <input
              type="checkbox"
              checked={settings.enableFeedbackByDefault}
              onChange={(e) => setSettings({ ...settings, enableFeedbackByDefault: e.target.checked })}
              className="w-5 h-5 rounded border-gray-300 text-theme-primary focus:ring-theme-primary"
            />
            <div className="flex-1">
              <p className="font-semibold text-[#0d0d1b] dark:text-white">
                Enable Feedback by Default
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                New events will have feedback collection enabled by default
              </p>
            </div>
          </label>
        </div>
      </GlassCard>

      {/* Save Button */}
      <div className="flex items-center justify-between">
        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 h-12 px-8 rounded-xl bg-theme-primary text-white font-semibold hover:bg-theme-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? (
            <>
              <span className="material-symbols-outlined animate-spin text-xl">
                progress_activity
              </span>
              Saving...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-xl">save</span>
              Save Settings
            </>
          )}
        </button>
      </div>

      {/* Success/Error Message */}
      {message && (
        <GlassCard
          className={`p-4 border-2 ${
            message.type === 'success'
              ? 'border-green-500 bg-green-50/80 dark:bg-green-900/20'
              : 'border-red-500 bg-red-50/80 dark:bg-red-900/20'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`material-symbols-outlined text-2xl ${
                message.type === 'success' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {message.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <p
              className={`font-semibold ${
                message.type === 'success'
                  ? 'text-green-800 dark:text-green-300'
                  : 'text-red-800 dark:text-red-300'
              }`}
            >
              {message.text}
            </p>
          </div>
        </GlassCard>
      )}
    </form>
  );
}
