'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';

interface PrivacySettings {
  id: string;
  profileVisibility: 'PUBLIC' | 'REGISTERED_ONLY' | 'PRIVATE';
  showEmailToAttendees: boolean;
  showCompanyToAttendees: boolean;
  allowMessaging: boolean;
  analyticsOptOut: boolean;
  marketingEmailsOptOut: boolean;
}

export default function PrivacyPage() {
  const [settings, setSettings] = useState<PrivacySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/me/privacy');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      } else {
        setError('Failed to load privacy settings');
      }
    } catch (err) {
      setError('Failed to load privacy settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    if (!settings) return;

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const response = await fetch('/api/v1/me/privacy', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setSuccess('Privacy settings saved successfully');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError('Failed to save settings');
      }
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <K extends keyof PrivacySettings>(
    key: K,
    value: PrivacySettings[K]
  ) => {
    if (settings) {
      setSettings({ ...settings, [key]: value });
    }
  };

  if (loading) {
    return (
      <AppLayout title="Privacy Settings">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">
            progress_activity
          </span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Privacy Settings">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <Link href="/profile" className="text-theme-primary hover:text-theme-primary-hover font-semibold mb-4 inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">arrow_back</span>
              Back to Profile
            </Link>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white mt-4">
              Privacy Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Control your privacy and data sharing preferences
            </p>
          </div>

          {/* Status Messages */}
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg">
              {success}
            </div>
          )}

          {settings && (
            <>
              {/* Profile Visibility */}
              <GlassCard className="p-6">
                <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-theme-primary">
                    visibility
                  </span>
                  Profile Visibility
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Control who can see your profile information
                </p>

                <div className="space-y-3">
                  <label className="flex items-center gap-3 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
                    <input
                      type="radio"
                      name="profileVisibility"
                      checked={settings.profileVisibility === 'PUBLIC'}
                      onChange={() => updateSetting('profileVisibility', 'PUBLIC')}
                      className="w-4 h-4 text-theme-primary"
                    />
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Public</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Anyone can see your profile
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
                    <input
                      type="radio"
                      name="profileVisibility"
                      checked={settings.profileVisibility === 'REGISTERED_ONLY'}
                      onChange={() => updateSetting('profileVisibility', 'REGISTERED_ONLY')}
                      className="w-4 h-4 text-theme-primary"
                    />
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Registered Users Only</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Only logged-in users can see your profile
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 cursor-pointer hover:border-theme-primary transition-colors">
                    <input
                      type="radio"
                      name="profileVisibility"
                      checked={settings.profileVisibility === 'PRIVATE'}
                      onChange={() => updateSetting('profileVisibility', 'PRIVATE')}
                      className="w-4 h-4 text-theme-primary"
                    />
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Private</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Your profile is hidden from other users
                      </p>
                    </div>
                  </label>
                </div>
              </GlassCard>

              {/* Data Sharing */}
              <GlassCard className="p-6">
                <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-theme-primary">
                    share
                  </span>
                  Data Sharing
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Choose what information to share with other attendees
                </p>

                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Show Email</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Let other attendees see your email address
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showEmailToAttendees}
                      onChange={(e) => updateSetting('showEmailToAttendees', e.target.checked)}
                      className="w-5 h-5 text-theme-primary rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Show Company</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Display your company/organization to other attendees
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.showCompanyToAttendees}
                      onChange={(e) => updateSetting('showCompanyToAttendees', e.target.checked)}
                      className="w-5 h-5 text-theme-primary rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Allow Messaging</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Let other users send you messages
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.allowMessaging}
                      onChange={(e) => updateSetting('allowMessaging', e.target.checked)}
                      className="w-5 h-5 text-theme-primary rounded"
                    />
                  </label>
                </div>
              </GlassCard>

              {/* Data Collection & Marketing */}
              <GlassCard className="p-6">
                <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-theme-primary">
                    policy
                  </span>
                  Data Collection & Marketing
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Control how your data is used
                </p>

                <div className="space-y-4">
                  <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Opt Out of Analytics</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Don't track my usage data for analytics purposes
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.analyticsOptOut}
                      onChange={(e) => updateSetting('analyticsOptOut', e.target.checked)}
                      className="w-5 h-5 text-theme-primary rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                    <div>
                      <p className="font-semibold text-[#0d0d1b] dark:text-white">Opt Out of Marketing Emails</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Don't send me promotional emails (event notifications still sent)
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.marketingEmailsOptOut}
                      onChange={(e) => updateSetting('marketingEmailsOptOut', e.target.checked)}
                      className="w-5 h-5 text-theme-primary rounded"
                    />
                  </label>
                </div>
              </GlassCard>

              {/* Save Button */}
              <div className="flex gap-4">
                <button
                  onClick={saveSettings}
                  disabled={saving}
                  className="flex-1 px-6 py-3 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover disabled:opacity-50 transition-colors font-semibold flex items-center justify-center gap-2"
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
                      <span className="material-symbols-outlined text-xl">
                        save
                      </span>
                      Save Privacy Settings
                    </>
                  )}
                </button>
              </div>

              {/* Info Box */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-300 rounded-lg">
                <div className="flex gap-3">
                  <span className="material-symbols-outlined text-2xl">
                    info
                  </span>
                  <div>
                    <p className="font-semibold mb-1">Your Privacy Matters</p>
                    <p className="text-sm">
                      We respect your privacy and give you control over your data. These settings can be changed at any time.
                      For more information, please read our Privacy Policy.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
