'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { useRouter } from 'next/navigation';

export default function CreateSurveyPage() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    eventId: '',
    title: '',
    description: '',
    isAnonymous: false,
    closesAt: '',
  });
  const [questions, setQuestions] = useState<any[]>([
    { questionText: '', questionType: 'text', options: [], isRequired: false }
  ]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/v1/events?status=PUBLISHED');
      const data = await res.json();
      setEvents(data.events || []);
    } catch (err) {
      console.error(err);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, { questionText: '', questionType: 'text', options: [], isRequired: false }]);
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/v1/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          questions: questions.map((q, idx) => ({ ...q, order: idx })),
        }),
      });

      if (res.ok) {
        router.push('/admin/surveys');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to create survey');
      }
    } catch (err) {
      alert('Failed to create survey');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Create Survey">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">Create Survey</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Build a custom survey for your event</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <GlassCard className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">Survey Details</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event</label>
                <select
                  required
                  value={formData.eventId}
                  onChange={e => setFormData({ ...formData, eventId: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                >
                  <option value="">Select an event</option>
                  {events.map(event => (
                    <option key={event.id} value={event.id}>{event.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Survey Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                  placeholder="Post-Event Feedback"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                  rows={3}
                  placeholder="Help us improve by sharing your feedback"
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isAnonymous}
                    onChange={e => setFormData({ ...formData, isAnonymous: e.target.checked })}
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Anonymous responses</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Closes At (optional)</label>
                <input
                  type="datetime-local"
                  value={formData.closesAt}
                  onChange={e => setFormData({ ...formData, closesAt: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                />
              </div>
            </GlassCard>

            <GlassCard className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white">Questions</h2>
                <button type="button" onClick={addQuestion} className="px-3 py-1 bg-theme-primary text-white rounded hover:bg-theme-primary-hover flex items-center gap-1 text-sm">
                  <span className="material-symbols-outlined text-sm">add</span>
                  Add Question
                </button>
              </div>

              {questions.map((q, idx) => (
                <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">Question {idx + 1}</span>
                    {questions.length > 1 && (
                      <button type="button" onClick={() => removeQuestion(idx)} className="text-red-500 hover:text-red-700">
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    required
                    value={q.questionText}
                    onChange={e => updateQuestion(idx, 'questionText', e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    placeholder="Enter your question"
                  />

                  <div className="flex gap-4">
                    <select
                      value={q.questionType}
                      onChange={e => updateQuestion(idx, 'questionType', e.target.value)}
                      className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                    >
                      <option value="text">Short Text</option>
                      <option value="textarea">Long Text</option>
                      <option value="radio">Single Choice</option>
                      <option value="checkbox">Multiple Choice</option>
                      <option value="rating">Rating (1-5)</option>
                      <option value="scale">Scale (1-10)</option>
                    </select>

                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={q.isRequired}
                        onChange={e => updateQuestion(idx, 'isRequired', e.target.checked)}
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Required</span>
                    </label>
                  </div>

                  {['radio', 'checkbox'].includes(q.questionType) && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Options (comma-separated)</label>
                      <input
                        type="text"
                        value={q.options.join(', ')}
                        onChange={e => updateQuestion(idx, 'options', e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))}
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                        placeholder="Option 1, Option 2, Option 3"
                      />
                    </div>
                  )}
                </div>
              ))}
            </GlassCard>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Survey'}
              </button>
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
