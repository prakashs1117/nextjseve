'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { GlassCard } from '@/components/ui/glass-card';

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
  description: string | null;
  speaker: string | null;
  speakers?: Speaker[];
  startTime: string;
  endTime: string;
  location: string | null;
  type: string | null;
  trackId?: string | null;  // DEPRECATED - for backward compat
  track?: Track | null;  // DEPRECATED - for backward compat
  tracks?: Track[];  // NEW: Multiple tracks
  tags?: string[];
  difficultyLevel?: string | null;
  targetAudience?: string | null;
  capacity?: number | null;
  prerequisites?: string | null;
  materials?: Material[];
  recordingUrl?: string | null;
  slidesUrl?: string | null;
  isHighlight?: boolean;
  order: number;
}

interface ScheduleManagerProps {
  eventId: string;
  eventSlug: string;
  eventStartTime: Date;
  eventEndTime: Date;
  initialScheduleItems: ScheduleItem[];
}

export default function ScheduleManager({
  eventId,
  eventSlug,
  eventStartTime,
  eventEndTime,
  initialScheduleItems,
}: ScheduleManagerProps) {
  const router = useRouter();
  const [scheduleItems, setScheduleItems] = useState(initialScheduleItems);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [loading, setLoading] = useState(false);

  // Sync local state when initial data changes
  useEffect(() => {
    setScheduleItems(initialScheduleItems);
  }, [initialScheduleItems]);

  // Fetch tracks for this event
  useEffect(() => {
    fetch(`/api/v1/events/${eventSlug}/tracks`)
      .then((res) => res.json())
      .then((data) => setTracks(data.tracks || []))
      .catch((err) => console.error('Failed to fetch tracks:', err));
  }, [eventSlug]);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    speaker: '',
    speakers: [] as Speaker[],
    startTime: '',
    endTime: '',
    location: '',
    type: 'session',
    trackIds: [] as string[],  // NEW: Multiple track IDs
    tags: '' as string,
    difficultyLevel: '',
    targetAudience: '',
    capacity: '',
    prerequisites: '',
    materials: [] as Material[],
    recordingUrl: '',
    slidesUrl: '',
    isHighlight: false,
  });

  // Speaker form state
  const [newSpeaker, setNewSpeaker] = useState<Speaker>({
    name: '',
    title: '',
    bio: '',
    photo: '',
    company: '',
    social: { linkedin: '', twitter: '', website: '' },
  });

  // Material form state
  const [newMaterial, setNewMaterial] = useState<Material>({
    title: '',
    url: '',
    type: 'slides',
  });

  const resetForm = () => {
    const defaultStartTime = new Date(eventStartTime).toISOString().slice(0, 16);
    const defaultEndTime = new Date(eventEndTime).toISOString().slice(0, 16);

    setFormData({
      title: '',
      description: '',
      speaker: '',
      speakers: [],
      startTime: defaultStartTime,
      endTime: defaultEndTime,
      location: '',
      type: 'session',
      trackIds: [],  // NEW: Empty array for multiple tracks
      tags: '',
      difficultyLevel: '',
      targetAudience: '',
      capacity: '',
      prerequisites: '',
      materials: [],
      recordingUrl: '',
      slidesUrl: '',
      isHighlight: false,
    });
    setNewSpeaker({
      name: '',
      title: '',
      bio: '',
      photo: '',
      company: '',
      social: { linkedin: '', twitter: '', website: '' },
    });
    setNewMaterial({ title: '', url: '', type: 'slides' });
    setEditingItem(null);
    setShowForm(false);
  };

  const handleEdit = (item: ScheduleItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description || '',
      speaker: item.speaker || '',
      speakers: item.speakers || [],
      startTime: new Date(item.startTime).toISOString().slice(0, 16),
      endTime: new Date(item.endTime).toISOString().slice(0, 16),
      location: item.location || '',
      type: item.type || 'session',
      trackIds: item.tracks?.map(t => t.id) || [],  // NEW: Extract track IDs from tracks array
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      difficultyLevel: item.difficultyLevel || '',
      targetAudience: item.targetAudience || '',
      capacity: item.capacity ? String(item.capacity) : '',
      prerequisites: item.prerequisites || '',
      materials: item.materials || [],
      recordingUrl: item.recordingUrl || '',
      slidesUrl: item.slidesUrl || '',
      isHighlight: item.isHighlight || false,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = editingItem
        ? `/api/v1/events/${eventSlug}/schedule/${editingItem.id}`
        : `/api/v1/events/${eventSlug}/schedule`;

      const method = editingItem ? 'PATCH' : 'POST';

      // Parse tags from comma-separated string
      const tagsArray = formData.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      const payload = {
        ...formData,
        eventId,
        speakers: formData.speakers.length > 0 ? formData.speakers : null,
        trackIds: formData.trackIds,  // NEW: Send array of track IDs
        tags: tagsArray.length > 0 ? tagsArray : null,
        difficultyLevel: formData.difficultyLevel || null,
        targetAudience: formData.targetAudience || null,
        capacity: formData.capacity ? parseInt(formData.capacity) : null,
        prerequisites: formData.prerequisites || null,
        materials: formData.materials.length > 0 ? formData.materials : null,
        recordingUrl: formData.recordingUrl || null,
        slidesUrl: formData.slidesUrl || null,
        isHighlight: formData.isHighlight,
      };

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();

        if (editingItem) {
          setScheduleItems((prev) =>
            prev.map((item) =>
              item.id === editingItem.id ? data.scheduleItem : item
            )
          );
        } else {
          setScheduleItems((prev) => [...prev, data.scheduleItem]);
        }

        resetForm();
        router.refresh();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to save schedule item');
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this schedule item?')) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `/api/v1/events/${eventSlug}/schedule/${itemId}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        setScheduleItems((prev) => prev.filter((item) => item.id !== itemId));
        router.refresh();
      } else {
        alert('Failed to delete schedule item');
      }
    } catch (error) {
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const addSpeaker = () => {
    if (!newSpeaker.name.trim()) {
      alert('Speaker name is required');
      return;
    }

    const speaker: Speaker = {
      name: newSpeaker.name,
      title: newSpeaker.title || undefined,
      bio: newSpeaker.bio || undefined,
      photo: newSpeaker.photo || undefined,
      company: newSpeaker.company || undefined,
      social:
        newSpeaker.social?.linkedin ||
        newSpeaker.social?.twitter ||
        newSpeaker.social?.website
          ? newSpeaker.social
          : undefined,
    };

    setFormData({ ...formData, speakers: [...formData.speakers, speaker] });
    setNewSpeaker({
      name: '',
      title: '',
      bio: '',
      photo: '',
      company: '',
      social: { linkedin: '', twitter: '', website: '' },
    });
  };

  const removeSpeaker = (index: number) => {
    setFormData({
      ...formData,
      speakers: formData.speakers.filter((_, i) => i !== index),
    });
  };

  const addMaterial = () => {
    if (!newMaterial.title.trim() || !newMaterial.url.trim()) {
      alert('Material title and URL are required');
      return;
    }

    setFormData({
      ...formData,
      materials: [...formData.materials, { ...newMaterial }],
    });
    setNewMaterial({ title: '', url: '', type: 'slides' });
  };

  const removeMaterial = (index: number) => {
    setFormData({
      ...formData,
      materials: formData.materials.filter((_, i) => i !== index),
    });
  };

  const sessionTypes = [
    { value: 'keynote', label: 'Keynote', icon: 'mic', color: 'purple' },
    { value: 'session', label: 'Session', icon: 'groups', color: 'blue' },
    { value: 'workshop', label: 'Workshop', icon: 'school', color: 'green' },
    { value: 'break', label: 'Break', icon: 'coffee', color: 'orange' },
    { value: 'networking', label: 'Networking', icon: 'diversity_3', color: 'pink' },
    { value: 'panel', label: 'Panel', icon: 'forum', color: 'indigo' },
  ];

  const difficultyLevels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
  ];

  const targetAudiences = [
    { value: 'developers', label: 'Developers' },
    { value: 'managers', label: 'Managers' },
    { value: 'students', label: 'Students' },
    { value: 'general', label: 'General' },
  ];

  const materialTypes = [
    { value: 'slides', label: 'Slides' },
    { value: 'document', label: 'Document' },
    { value: 'link', label: 'Link' },
    { value: 'video', label: 'Video' },
  ];

  const getTypeConfig = (type: string | null) => {
    return sessionTypes.find((t) => t.value === type) || sessionTypes[1];
  };

  return (
    <div className="space-y-6">
      {/* Add New Button */}
      <div className="flex justify-end">
        <button
          onClick={() => {
            if (!showForm) {
              const defaultStartTime = new Date(eventStartTime)
                .toISOString()
                .slice(0, 16);
              const defaultEndTime = new Date(eventEndTime)
                .toISOString()
                .slice(0, 16);
              setFormData({
                title: '',
                description: '',
                speaker: '',
                speakers: [],
                startTime: defaultStartTime,
                endTime: defaultEndTime,
                location: '',
                type: 'session',
                trackIds: [],  // NEW: Empty array for multiple tracks
                tags: '',
                difficultyLevel: '',
                targetAudience: '',
                capacity: '',
                prerequisites: '',
                materials: [],
                recordingUrl: '',
                slidesUrl: '',
                isHighlight: false,
              });
            }
            setShowForm(!showForm);
          }}
          className="flex items-center gap-2 h-12 px-6 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <span className="material-symbols-outlined text-xl">
            {showForm ? 'close' : 'add'}
          </span>
          {showForm ? 'Cancel' : 'Add Schedule Item'}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <GlassCard className="p-6">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            {editingItem ? 'Edit Schedule Item' : 'Add Schedule Item'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Basic Information
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Start Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) =>
                      setFormData({ ...formData, startTime: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    End Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={formData.endTime}
                    onChange={(e) =>
                      setFormData({ ...formData, endTime: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Type
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({ ...formData, type: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                  >
                    {sessionTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Location/Room
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    placeholder="e.g., Main Hall, Room A"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full p-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none resize-none"
                    rows={3}
                    placeholder="Brief description of the session..."
                  />
                </div>
              </div>
            </div>

            {/* Track & Categorization */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Categorization
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Track Selection - Multi-select */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Tracks/Topics (Select Multiple)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900">
                    {tracks.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400 col-span-full">
                        No tracks available. Create tracks first.
                      </p>
                    ) : (
                      tracks.map((track) => (
                        <label key={track.id} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.trackIds.includes(track.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  trackIds: [...formData.trackIds, track.id],
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  trackIds: formData.trackIds.filter(id => id !== track.id),
                                });
                              }
                            }}
                            className="w-4 h-4 rounded border-2 border-gray-300 dark:border-gray-600 text-theme-primary focus:ring-theme-primary"
                          />
                          <span
                            className="px-2 py-1 text-xs font-semibold rounded-full"
                            style={{
                              backgroundColor: track.color ? `${track.color}20` : '#e5e7eb',
                              color: track.color || '#4b5563',
                            }}
                          >
                            {track.name}
                          </span>
                        </label>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Difficulty Level
                  </label>
                  <select
                    value={formData.difficultyLevel}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        difficultyLevel: e.target.value,
                      })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                  >
                    <option value="">Not Specified</option>
                    {difficultyLevels.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Target Audience
                  </label>
                  <select
                    value={formData.targetAudience}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        targetAudience: e.target.value,
                      })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                  >
                    <option value="">Not Specified</option>
                    {targetAudiences.map((audience) => (
                      <option key={audience.value} value={audience.value}>
                        {audience.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Capacity (Max Attendees)
                  </label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) =>
                      setFormData({ ...formData, capacity: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    placeholder="e.g., 50"
                    min="1"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.tags}
                    onChange={(e) =>
                      setFormData({ ...formData, tags: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    placeholder="e.g., machine-learning, python, beginner-friendly"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Prerequisites
                  </label>
                  <textarea
                    value={formData.prerequisites}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        prerequisites: e.target.value,
                      })
                    }
                    className="w-full p-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none resize-none"
                    rows={2}
                    placeholder="What attendees should know beforehand..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={formData.isHighlight}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isHighlight: e.target.checked,
                        })
                      }
                      className="w-5 h-5 rounded border-2 border-gray-300 dark:border-gray-600 text-theme-primary focus:ring-theme-primary"
                    />
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Highlight as Featured Session
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Speakers */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Speakers
              </h4>

              {/* Legacy single speaker field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Speaker (Legacy - Single Name)
                </label>
                <input
                  type="text"
                  value={formData.speaker}
                  onChange={(e) =>
                    setFormData({ ...formData, speaker: e.target.value })
                  }
                  className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                  placeholder="e.g., John Doe"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  For multiple speakers with details, use the speakers section
                  below
                </p>
              </div>

              {/* Speaker List */}
              {formData.speakers.length > 0 && (
                <div className="space-y-2">
                  {formData.speakers.map((speaker, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-100 dark:bg-gray-800"
                    >
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {speaker.name}
                        </p>
                        {speaker.title && (
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {speaker.title}
                            {speaker.company && ` at ${speaker.company}`}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSpeaker(index)}
                        className="text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        <span className="material-symbols-outlined">
                          delete
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Speaker Form */}
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 space-y-3">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Add Speaker
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={newSpeaker.name}
                    onChange={(e) =>
                      setNewSpeaker({ ...newSpeaker, name: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="Name *"
                  />
                  <input
                    type="text"
                    value={newSpeaker.title}
                    onChange={(e) =>
                      setNewSpeaker({ ...newSpeaker, title: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="Title (e.g., Senior Engineer)"
                  />
                  <input
                    type="text"
                    value={newSpeaker.company}
                    onChange={(e) =>
                      setNewSpeaker({ ...newSpeaker, company: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="Company"
                  />
                  <input
                    type="url"
                    value={newSpeaker.photo}
                    onChange={(e) =>
                      setNewSpeaker({ ...newSpeaker, photo: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="Photo URL"
                  />
                  <textarea
                    value={newSpeaker.bio}
                    onChange={(e) =>
                      setNewSpeaker({ ...newSpeaker, bio: e.target.value })
                    }
                    className="md:col-span-2 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none resize-none"
                    rows={2}
                    placeholder="Bio"
                  />
                  <input
                    type="url"
                    value={newSpeaker.social?.linkedin}
                    onChange={(e) =>
                      setNewSpeaker({
                        ...newSpeaker,
                        social: {
                          ...newSpeaker.social,
                          linkedin: e.target.value,
                        },
                      })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="LinkedIn URL"
                  />
                  <input
                    type="url"
                    value={newSpeaker.social?.twitter}
                    onChange={(e) =>
                      setNewSpeaker({
                        ...newSpeaker,
                        social: {
                          ...newSpeaker.social,
                          twitter: e.target.value,
                        },
                      })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="Twitter URL"
                  />
                </div>
                <button
                  type="button"
                  onClick={addSpeaker}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg bg-theme-primary text-white text-sm font-semibold hover:bg-theme-primary-hover transition-colors"
                >
                  <span className="material-symbols-outlined text-base">
                    add
                  </span>
                  Add Speaker
                </button>
              </div>
            </div>

            {/* Materials */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">
                Resources & Materials
              </h4>

              {/* Material List */}
              {formData.materials.length > 0 && (
                <div className="space-y-2">
                  {formData.materials.map((material, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 rounded-lg bg-gray-100 dark:bg-gray-800"
                    >
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {material.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {material.type} - {material.url}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMaterial(index)}
                        className="text-red-600 hover:text-red-700 dark:text-red-400"
                      >
                        <span className="material-symbols-outlined">
                          delete
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Material Form */}
              <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 space-y-3">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Add Material
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={newMaterial.title}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, title: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="Title *"
                  />
                  <input
                    type="url"
                    value={newMaterial.url}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, url: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                    placeholder="URL *"
                  />
                  <select
                    value={newMaterial.type}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, type: e.target.value })
                    }
                    className="h-10 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-theme-primary focus:outline-none"
                  >
                    {materialTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={addMaterial}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg bg-theme-primary text-white text-sm font-semibold hover:bg-theme-primary-hover transition-colors"
                >
                  <span className="material-symbols-outlined text-base">
                    add
                  </span>
                  Add Material
                </button>
              </div>

              {/* Post-Event URLs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Recording URL
                  </label>
                  <input
                    type="url"
                    value={formData.recordingUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, recordingUrl: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Slides URL
                  </label>
                  <input
                    type="url"
                    value={formData.slidesUrl}
                    onChange={(e) =>
                      setFormData({ ...formData, slidesUrl: e.target.value })
                    }
                    className="w-full h-12 px-4 rounded-xl border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-theme-primary focus:outline-none"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 h-12 rounded-xl bg-theme-primary text-white font-bold hover:bg-theme-primary-hover disabled:opacity-50 transition-colors"
              >
                {loading ? 'Saving...' : editingItem ? 'Update' : 'Add'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="h-12 px-6 rounded-xl border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      {/* Schedule List */}
      <div className="space-y-4">
        {scheduleItems.length === 0 ? (
          <GlassCard className="p-12">
            <div className="text-center">
              <span className="material-symbols-outlined text-gray-400 dark:text-gray-600 text-6xl mb-4">
                event_note
              </span>
              <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-2">
                No schedule items yet
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Add sessions, breaks, and activities to create the event
                schedule
              </p>
            </div>
          </GlassCard>
        ) : (
          scheduleItems.map((item) => {
            const typeConfig = getTypeConfig(item.type);
            return (
              <GlassCard key={item.id} className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <div
                      className={`w-12 h-12 rounded-full bg-${typeConfig.color}-100 dark:bg-${typeConfig.color}-900/30 flex items-center justify-center`}
                    >
                      <span
                        className={`material-symbols-outlined text-${typeConfig.color}-600 dark:text-${typeConfig.color}-400 text-xl`}
                      >
                        {typeConfig.icon}
                      </span>
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                            {item.title}
                          </h4>
                          {item.isHighlight && (
                            <span className="px-2 py-0.5 text-xs font-bold rounded bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                              FEATURED
                            </span>
                          )}
                        </div>
                        {/* Display multiple track badges */}
                        {item.tracks && item.tracks.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-1">
                            {item.tracks.map((track) => (
                              <span
                                key={track.id}
                                className="inline-block px-2 py-1 text-xs font-semibold rounded-full"
                                style={{
                                  backgroundColor: track.color
                                    ? `${track.color}20`
                                    : '#e5e7eb',
                                  color: track.color || '#4b5563',
                                }}
                              >
                                {track.name}
                              </span>
                            ))}
                          </div>
                        )}
                        {item.speakers && item.speakers.length > 0 ? (
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {item.speakers.map((speaker, idx) => (
                              <p key={idx}>
                                by {speaker.name}
                                {speaker.title && ` - ${speaker.title}`}
                              </p>
                            ))}
                          </div>
                        ) : (
                          item.speaker && (
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              by {item.speaker}
                            </p>
                          )
                        )}
                      </div>
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full bg-${typeConfig.color}-100 text-${typeConfig.color}-700 dark:bg-${typeConfig.color}-900/30 dark:text-${typeConfig.color}-400`}
                      >
                        {typeConfig.label}
                      </span>
                    </div>

                    {item.description && (
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                        {item.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-base">
                          schedule
                        </span>
                        <span>
                          {new Date(item.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          -{' '}
                          {new Date(item.endTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {item.location && (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-base">
                            location_on
                          </span>
                          <span>{item.location}</span>
                        </div>
                      )}
                      {item.difficultyLevel && (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-base">
                            signal_cellular_alt
                          </span>
                          <span className="capitalize">
                            {item.difficultyLevel}
                          </span>
                        </div>
                      )}
                      {item.capacity && (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-base">
                            group
                          </span>
                          <span>Max {item.capacity}</span>
                        </div>
                      )}
                    </div>

                    {item.tags && Array.isArray(item.tags) && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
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

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleEdit(item)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      >
                        <span className="material-symbols-outlined text-base">
                          edit
                        </span>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={loading}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm font-semibold hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors disabled:opacity-50"
                      >
                        <span className="material-symbols-outlined text-base">
                          delete
                        </span>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })
        )}
      </div>
    </div>
  );
}
