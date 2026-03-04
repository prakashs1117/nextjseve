'use client';

import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import { useParams } from 'next/navigation';

export default function SurveyResultsPage() {
  const params = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await fetch(`/api/v1/surveys/${params.id}/results`);
      const data = await res.json();
      setData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Survey Results">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  if (!data) {
    return (
      <AppLayout title="Survey Not Found">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <p className="text-gray-600 dark:text-gray-400">Survey not found</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Survey Results">
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">{data.survey.title}</h1>
                {data.survey.description && (
                  <p className="text-gray-600 dark:text-gray-400 mt-2">{data.survey.description}</p>
                )}
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-theme-primary">{data.survey.totalResponses}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Responses</div>
              </div>
            </div>
          </GlassCard>

          {data.statistics.map((stat: any, idx: number) => (
            <GlassCard key={stat.questionId} className="p-6 space-y-4">
              <div className="flex items-start gap-2">
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">{idx + 1}.</span>
                <div className="flex-1">
                  <h3 className="font-semibold text-[#0d0d1b] dark:text-white mb-1">{stat.questionText}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                    {stat.totalResponses} response{stat.totalResponses !== 1 ? 's' : ''}
                  </p>

                  {stat.distribution && (
                    <div className="space-y-2">
                      {stat.distribution.map((item: any) => {
                        const percentage = stat.totalResponses > 0 ? (item.count / stat.totalResponses) * 100 : 0;
                        return (
                          <div key={item.option} className="space-y-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-700 dark:text-gray-300">{item.option}</span>
                              <span className="font-semibold text-gray-600 dark:text-gray-400">
                                {item.count} ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-theme-primary rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {stat.average !== undefined && (
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                      <div className="flex items-center justify-around">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-theme-primary">{stat.average.toFixed(2)}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Average</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xl font-semibold text-gray-700 dark:text-gray-300">{stat.min}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Min</div>
                        </div>
                        <div className="text-center">
                          <div className="text-xl font-semibold text-gray-700 dark:text-gray-300">{stat.max}</div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">Max</div>
                        </div>
                      </div>
                    </div>
                  )}

                  {stat.responses && (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {stat.responses.map((response: string, i: number) => (
                        <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded p-3 text-sm text-gray-700 dark:text-gray-300">
                          {response || <span className="text-gray-400 italic">No answer</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
