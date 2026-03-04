'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { useParams, useRouter } from 'next/navigation';

export default function SurveyPage() {
  const params = useParams();
  const router = useRouter();
  const [survey, setSurvey] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState<any>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetchSurvey();
  }, []);

  const fetchSurvey = async () => {
    try {
      const res = await fetch(`/api/v1/surveys/${params.id}`);
      const data = await res.json();
      setSurvey(data.survey);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId: string, value: any) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, value]) => {
        const question = survey.questions.find((q: any) => q.id === questionId);

        if (question.questionType === 'checkbox') {
          return { questionId, answerValue: value };
        } else if (['rating', 'scale'].includes(question.questionType)) {
          return { questionId, answerValue: Number(value) };
        } else {
          return { questionId, answerText: value };
        }
      });

      const res = await fetch(`/api/v1/surveys/${params.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: formattedAnswers }),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to submit survey');
      }
    } catch (err) {
      alert('Failed to submit survey');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Survey">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  if (!survey) {
    return (
      <AppLayout title="Survey Not Found">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <GlassCard className="p-8 text-center">
            <span className="material-symbols-outlined text-6xl text-gray-300 dark:text-gray-600 mb-4 block">quiz</span>
            <h2 className="text-xl font-bold text-[#0d0d1b] dark:text-white mb-2">Survey Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400">This survey does not exist or has been removed.</p>
          </GlassCard>
        </div>
      </AppLayout>
    );
  }

  if (submitted) {
    return (
      <AppLayout title="Survey Submitted">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <GlassCard className="p-8 text-center max-w-md">
            <span className="material-symbols-outlined text-6xl text-green-500 mb-4 block">check_circle</span>
            <h2 className="text-2xl font-bold text-[#0d0d1b] dark:text-white mb-2">Thank You!</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Your survey response has been submitted successfully.</p>
            <button
              onClick={() => router.push(`/events/${survey.event.slug}`)}
              className="px-6 py-2 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover"
            >
              Back to Event
            </button>
          </GlassCard>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title={survey.title}>
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <GlassCard className="p-6">
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white mb-2">{survey.title}</h1>
            {survey.description && (
              <p className="text-gray-600 dark:text-gray-400 mb-4">{survey.description}</p>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span className="material-symbols-outlined text-sm">event</span>
              <span>{survey.event.title}</span>
              {survey.isAnonymous && (
                <>
                  <span>•</span>
                  <span className="text-purple-600 dark:text-purple-400">Anonymous Survey</span>
                </>
              )}
            </div>
          </GlassCard>

          <form onSubmit={handleSubmit} className="space-y-4">
            {survey.questions.map((question: any, idx: number) => (
              <GlassCard key={question.id} className="p-6 space-y-3">
                <div className="flex items-start gap-2">
                  <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">{idx + 1}.</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-[#0d0d1b] dark:text-white">
                      {question.questionText}
                      {question.isRequired && <span className="text-red-500 ml-1">*</span>}
                    </h3>

                    <div className="mt-3">
                      {question.questionType === 'text' && (
                        <input
                          type="text"
                          required={question.isRequired}
                          value={answers[question.id] || ''}
                          onChange={e => handleAnswerChange(question.id, e.target.value)}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                          placeholder="Your answer"
                        />
                      )}

                      {question.questionType === 'textarea' && (
                        <textarea
                          required={question.isRequired}
                          value={answers[question.id] || ''}
                          onChange={e => handleAnswerChange(question.id, e.target.value)}
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
                          rows={4}
                          placeholder="Your answer"
                        />
                      )}

                      {question.questionType === 'radio' && (
                        <div className="space-y-2">
                          {(question.options as string[]).map(option => (
                            <label key={option} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                required={question.isRequired}
                                name={question.id}
                                value={option}
                                checked={answers[question.id] === option}
                                onChange={e => handleAnswerChange(question.id, e.target.value)}
                              />
                              <span className="text-gray-700 dark:text-gray-300">{option}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      {question.questionType === 'checkbox' && (
                        <div className="space-y-2">
                          {(question.options as string[]).map(option => (
                            <label key={option} className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                value={option}
                                checked={(answers[question.id] || []).includes(option)}
                                onChange={e => {
                                  const current = answers[question.id] || [];
                                  if (e.target.checked) {
                                    handleAnswerChange(question.id, [...current, option]);
                                  } else {
                                    handleAnswerChange(question.id, current.filter((v: string) => v !== option));
                                  }
                                }}
                              />
                              <span className="text-gray-700 dark:text-gray-300">{option}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      {question.questionType === 'rating' && (
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map(value => (
                            <label key={value} className="flex flex-col items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                required={question.isRequired}
                                name={question.id}
                                value={value}
                                checked={answers[question.id] == value}
                                onChange={e => handleAnswerChange(question.id, e.target.value)}
                              />
                              <span className="text-sm text-gray-600 dark:text-gray-400">{value}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      {question.questionType === 'scale' && (
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => (
                            <label key={value} className="flex flex-col items-center gap-1 cursor-pointer">
                              <input
                                type="radio"
                                required={question.isRequired}
                                name={question.id}
                                value={value}
                                checked={answers[question.id] == value}
                                onChange={e => handleAnswerChange(question.id, e.target.value)}
                              />
                              <span className="text-xs text-gray-600 dark:text-gray-400">{value}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-theme-primary text-white rounded-lg hover:bg-theme-primary-hover disabled:opacity-50 font-semibold"
              >
                {submitting ? 'Submitting...' : 'Submit Survey'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
