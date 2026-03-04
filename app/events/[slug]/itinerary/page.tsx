'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { GlassCard } from '@/components/ui/glass-card';
import Link from 'next/link';

interface Speaker {
  name: string;
  title?: string;
  bio?: string;
  photo?: string;
  company?: string;
  social?: {
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
}

interface Material {
  title: string;
  url: string;
  type: string;
}

interface Track {
  id: string;
  name: string;
  slug: string;
  color?: string;
  icon?: string;
}

interface ScheduleItem {
  id: string;
  title: string;
  description?: string;
  speaker?: string;
  speakers?: Speaker[];
  startTime: string;
  endTime: string;
  location?: string;
  type?: string;
  track?: Track;  // DEPRECATED - for backward compat
  tracks?: Track[];  // NEW: Multiple tracks
  tags?: string[];
  difficultyLevel?: string;
  targetAudience?: string;
  capacity?: number;
  prerequisites?: string;
  materials?: Material[];
  recordingUrl?: string;
  slidesUrl?: string;
  isHighlight?: boolean;
}

export default function ItineraryPage() {
  const params = useParams();
  const [event, setEvent] = useState<any>(null);
  const [itemsByDate, setItemsByDate] = useState<any>({});
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);  // NEW: Multiple tracks
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  useEffect(() => {
    fetchItinerary();
  }, [params.slug, selectedDate]);

  const fetchItinerary = async () => {
    try {
      const url = `/api/v1/events/${params.slug}/itinerary${selectedDate ? `?date=${selectedDate}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      setEvent(data.event);
      setItemsByDate(data.itemsByDate);
      if (!selectedDate && Object.keys(data.itemsByDate).length > 0) {
        setSelectedDate(Object.keys(data.itemsByDate)[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout title="Itinerary">
        <div className="min-h-screen bg-hero-gradient flex items-center justify-center">
          <span className="material-symbols-outlined animate-spin text-4xl text-theme-primary">progress_activity</span>
        </div>
      </AppLayout>
    );
  }

  const dates = Object.keys(itemsByDate).sort();

  // Get unique tracks and difficulties for filtering
  const allItems = itemsByDate[selectedDate] || [];

  // Extract all unique tracks from all items (flatten from tracks arrays)
  const allTracks: Track[] = Array.from(
    new Map(
      allItems
        .flatMap((item: ScheduleItem) => item.tracks || (item.track ? [item.track] : []))
        .map((track: Track) => [track.id, track] as [string, Track])
    ).values()
  ) as Track[];

  const difficulties = Array.from(new Set(allItems.map((item: ScheduleItem) => item.difficultyLevel).filter(Boolean)));

  // Filter items (OR logic for tracks)
  const filteredItems = allItems.filter((item: ScheduleItem) => {
    // Track filter - OR logic (show if has ANY selected track)
    if (selectedTracks.length > 0) {
      const itemTracks = item.tracks || (item.track ? [item.track] : []);
      const itemTrackIds = itemTracks.map((t: Track) => t.id);
      const hasAnySelectedTrack = selectedTracks.some(selectedId => itemTrackIds.includes(selectedId));
      if (!hasAnySelectedTrack) return false;
    }

    // Difficulty filter
    if (selectedDifficulty !== 'all' && item.difficultyLevel !== selectedDifficulty) return false;

    return true;
  });

  const getSessionTypeIcon = (type?: string) => {
    switch (type) {
      case 'keynote': return { icon: 'mic', color: 'purple' };
      case 'workshop': return { icon: 'school', color: 'blue' };
      case 'panel': return { icon: 'forum', color: 'indigo' };
      case 'break': return { icon: 'coffee', color: 'orange' };
      case 'networking': return { icon: 'diversity_3', color: 'pink' };
      default: return { icon: 'groups', color: 'blue' };
    }
  };

  return (
    <AppLayout title={`${event?.title} - Itinerary`}>
      <div className="min-h-screen bg-hero-gradient p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          <div>
            <Link href={`/events/${params.slug}`} className="text-theme-primary hover:text-theme-primary-hover inline-flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined">arrow_back</span>
              Back to Event
            </Link>
            <h1 className="text-3xl font-bold text-[#0d0d1b] dark:text-white">{event?.title}</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Event Schedule & Itinerary</p>
          </div>

          {/* Date Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map(date => (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${
                  selectedDate === date
                    ? 'bg-theme-primary text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {new Date(date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </button>
            ))}
          </div>

          {/* Filters */}
          {(allTracks.length > 0 || difficulties.length > 0) && (
            <GlassCard className="p-4">
              <div className="flex flex-col gap-4">
                {/* Track Filter - Multi-select */}
                {allTracks.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Tracks (select multiple):
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {allTracks.map((track: Track) => (
                        <button
                          key={track.id}
                          onClick={() => {
                            setSelectedTracks(prev =>
                              prev.includes(track.id)
                                ? prev.filter(id => id !== track.id)
                                : [...prev, track.id]
                            );
                          }}
                          className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-all ${
                            selectedTracks.includes(track.id)
                              ? 'ring-2 ring-offset-2 ring-theme-primary shadow-md'
                              : 'hover:shadow-md'
                          }`}
                          style={{
                            backgroundColor: track.color ? `${track.color}${selectedTracks.includes(track.id) ? '40' : '20'}` : '#e5e7eb',
                            color: track.color || '#4b5563',
                          }}
                        >
                          {track.name}
                        </button>
                      ))}
                      {selectedTracks.length > 0 && (
                        <button
                          onClick={() => setSelectedTracks([])}
                          className="px-3 py-1.5 rounded-full text-sm font-semibold bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                          Clear Tracks
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Difficulty Filter */}
                {difficulties.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Level:</span>
                    <select
                      value={selectedDifficulty}
                      onChange={(e) => setSelectedDifficulty(e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    >
                      <option value="all">All Levels</option>
                      {difficulties.map((level: any) => (
                        <option key={level} value={level} className="capitalize">{level}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </GlassCard>
          )}

          {/* Schedule Items */}
          <div className="space-y-4">
            {filteredItems.length === 0 ? (
              <GlassCard className="p-12">
                <div className="text-center">
                  <span className="material-symbols-outlined text-gray-400 dark:text-gray-600 text-6xl mb-4">event_note</span>
                  <p className="text-gray-600 dark:text-gray-400">No schedule items match your filters</p>
                </div>
              </GlassCard>
            ) : (
              filteredItems.map((item: ScheduleItem) => {
                const typeConfig = getSessionTypeIcon(item.type);
                return (
                  <GlassCard key={item.id} className="p-6">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-24">
                        <p className="text-sm font-semibold text-theme-primary">
                          {new Date(item.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {Math.round((new Date(item.endTime).getTime() - new Date(item.startTime).getTime()) / 60000)} min
                        </p>
                      </div>

                      <div className="flex-shrink-0">
                        <div className={`w-12 h-12 rounded-full bg-${typeConfig.color}-100 dark:bg-${typeConfig.color}-900/30 flex items-center justify-center`}>
                          <span className={`material-symbols-outlined text-${typeConfig.color}-600 dark:text-${typeConfig.color}-400`}>
                            {typeConfig.icon}
                          </span>
                        </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-bold text-[#0d0d1b] dark:text-white">{item.title}</h3>
                              {item.isHighlight && (
                                <span className="px-2 py-0.5 text-xs font-bold rounded bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                                  FEATURED
                                </span>
                              )}
                            </div>
                            {/* Display multiple track badges */}
                            {item.tracks && item.tracks.length > 0 ? (
                              <div className="flex flex-wrap gap-2 mb-1">
                                {item.tracks.map((track) => (
                                  <span
                                    key={track.id}
                                    className="inline-block px-2 py-1 text-xs font-semibold rounded-full"
                                    style={{
                                      backgroundColor: track.color ? `${track.color}20` : '#e5e7eb',
                                      color: track.color || '#4b5563',
                                    }}
                                  >
                                    {track.name}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              item.track && (
                                <span
                                  className="inline-block px-2 py-1 text-xs font-semibold rounded-full mb-1"
                                  style={{
                                    backgroundColor: item.track.color ? `${item.track.color}20` : '#e5e7eb',
                                    color: item.track.color || '#4b5563',
                                  }}
                                >
                                  {item.track.name}
                                </span>
                              )
                            )}
                          </div>
                        </div>

                        {item.description && (
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">{item.description}</p>
                        )}

                        {/* Speakers */}
                        {item.speakers && item.speakers.length > 0 ? (
                          <div className="mb-3 space-y-2">
                            {item.speakers.map((speaker, idx) => (
                              <div key={idx} className="flex items-start gap-3">
                                {speaker.photo && (
                                  <img src={speaker.photo} alt={speaker.name} className="w-10 h-10 rounded-full object-cover" />
                                )}
                                <div className="flex-1">
                                  <p className="text-sm font-semibold text-gray-900 dark:text-white">{speaker.name}</p>
                                  {speaker.title && (
                                    <p className="text-xs text-gray-600 dark:text-gray-400">
                                      {speaker.title}{speaker.company && ` at ${speaker.company}`}
                                    </p>
                                  )}
                                  {speaker.social && (
                                    <div className="flex gap-2 mt-1">
                                      {speaker.social.linkedin && (
                                        <a href={speaker.social.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 text-xs">
                                          LinkedIn
                                        </a>
                                      )}
                                      {speaker.social.twitter && (
                                        <a href={speaker.social.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 text-xs">
                                          Twitter
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          item.speaker && (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                              <span className="material-symbols-outlined text-sm align-middle">person</span> {item.speaker}
                            </p>
                          )
                        )}

                        {/* Metadata */}
                        <div className="flex flex-wrap gap-3 text-sm text-gray-600 dark:text-gray-400 mb-2">
                          {item.location && (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">location_on</span>
                              {item.location}
                            </span>
                          )}
                          {item.difficultyLevel && (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">signal_cellular_alt</span>
                              <span className="capitalize">{item.difficultyLevel}</span>
                            </span>
                          )}
                          {item.capacity && (
                            <span className="flex items-center gap-1">
                              <span className="material-symbols-outlined text-sm">group</span>
                              Max {item.capacity} attendees
                            </span>
                          )}
                        </div>

                        {/* Tags */}
                        {item.tags && item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3">
                            {item.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 text-xs rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Prerequisites */}
                        {item.prerequisites && (
                          <div className="mb-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                            <p className="text-xs font-semibold text-blue-900 dark:text-blue-300 mb-1">Prerequisites:</p>
                            <p className="text-xs text-blue-800 dark:text-blue-400">{item.prerequisites}</p>
                          </div>
                        )}

                        {/* Materials & Resources */}
                        {(item.materials && item.materials.length > 0) || item.recordingUrl || item.slidesUrl ? (
                          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">Resources:</p>
                            <div className="flex flex-wrap gap-2">
                              {item.slidesUrl && (
                                <a
                                  href={item.slidesUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-semibold hover:bg-blue-200 dark:hover:bg-blue-900/50"
                                >
                                  <span className="material-symbols-outlined text-sm">slideshow</span>
                                  Slides
                                </a>
                              )}
                              {item.recordingUrl && (
                                <a
                                  href={item.recordingUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs font-semibold hover:bg-purple-200 dark:hover:bg-purple-900/50"
                                >
                                  <span className="material-symbols-outlined text-sm">play_circle</span>
                                  Recording
                                </a>
                              )}
                              {item.materials?.map((material, idx) => (
                                <a
                                  key={idx}
                                  href={material.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-semibold hover:bg-green-200 dark:hover:bg-green-900/50"
                                >
                                  <span className="material-symbols-outlined text-sm">
                                    {material.type === 'video' ? 'videocam' : material.type === 'link' ? 'link' : 'description'}
                                  </span>
                                  {material.title}
                                </a>
                              ))}
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
