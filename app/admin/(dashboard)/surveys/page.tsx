'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';

export default function AdminSurveysPage() {
  const [surveys, setSurveys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSurveys();
  }, []);

  const fetchSurveys = async () => {
    try {
      const res = await fetch('/api/v1/surveys');
      const data = await res.json();
      setSurveys(data.surveys);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    try {
      await fetch(`/api/v1/surveys/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });
      fetchSurveys();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteSurvey = async (id: string) => {
    if (!confirm('Are you sure you want to delete this survey?')) return;

    try {
      await fetch(`/api/v1/surveys/${id}`, { method: 'DELETE' });
      fetchSurveys();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Surveys">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Survey Management">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">Surveys</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">Manage event surveys and view responses</p>
            </div>
            <Link href="/admin/surveys/create">
              <button className="px-4 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover flex items-center gap-2">
                <span className="material-symbols-outlined">add</span>
                Create Survey
              </button>
            </Link>
          </div>

          {surveys.length === 0 ? (
            <GlassCard className="p-12 text-center">
              <span className="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4 block">quiz</span>
              <p className="text-gray-600 dark:text-gray-400">No surveys created yet</p>
            </GlassCard>
          ) : (
            <div className="space-y-4">
              {surveys.map(survey => (
                <GlassCard key={survey.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-[#0d0d1b] dark:text-white">{survey.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${survey.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}>
                          {survey.isActive ? 'Active' : 'Closed'}
                        </span>
                        {survey.isAnonymous && (
                          <span className="px-2 py-1 rounded text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                            Anonymous
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">{survey.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span>{survey.event?.title}</span>
                        <span>•</span>
                        <span>{survey._count?.responses || 0} responses</span>
                        <span>•</span>
                        <span>{survey._count?.questions || 0} questions</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/admin/surveys/${survey.id}/results`}>
                        <button className="px-3 py-2 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">analytics</span>
                          Results
                        </button>
                      </Link>
                      <button
                        onClick={() => toggleActive(survey.id, survey.isActive)}
                        className="px-3 py-2 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
                      >
                        {survey.isActive ? 'Close' : 'Activate'}
                      </button>
                      <button
                        onClick={() => deleteSurvey(survey.id)}
                        className="px-3 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
