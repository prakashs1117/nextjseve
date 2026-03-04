'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Tag, Edit2, Trash2, Save, X } from 'lucide-react';

interface Track {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  color?: string | null;
  icon?: string | null;
  order: number;
  createdAt: string;
  _count?: {
    scheduleItems: number;
  };
}

interface TracksManagerProps {
  eventSlug: string;
}

const DEFAULT_COLORS = [
  '#FF5733', '#3498db', '#2ecc71', '#f39c12', '#9b59b6',
  '#e74c3c', '#1abc9c', '#34495e', '#e67e22', '#95a5a6',
];

export default function TracksManager({ eventSlug }: TracksManagerProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    color: DEFAULT_COLORS[0],
    icon: '',
  });

  useEffect(() => {
    fetchTracks();
  }, [eventSlug]);

  const fetchTracks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/v1/events/${eventSlug}/tracks`);
      if (response.ok) {
        const data = await response.json();
        setTracks(data.tracks || []);
      }
    } catch (error) {
      console.error('Failed to fetch tracks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const response = await fetch(`/api/v1/events/${eventSlug}/tracks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          description: formData.description || null,
          icon: formData.icon || null,
        }),
      });

      if (response.ok) {
        setFormData({
          name: '',
          slug: '',
          description: '',
          color: DEFAULT_COLORS[Math.floor(Math.random() * DEFAULT_COLORS.length)],
          icon: '',
        });
        fetchTracks();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to create track');
      }
    } catch (error) {
      alert('Error creating track');
    } finally {
      setCreating(false);
    }
  };

  const handleEdit = (track: Track) => {
    setEditingId(track.id);
    setFormData({
      name: track.name,
      slug: track.slug,
      description: track.description || '',
      color: track.color || DEFAULT_COLORS[0],
      icon: track.icon || '',
    });
  };

  const handleUpdate = async (trackId: string) => {
    try {
      const response = await fetch(`/api/v1/events/${eventSlug}/tracks/${trackId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          description: formData.description || null,
          icon: formData.icon || null,
        }),
      });

      if (response.ok) {
        setEditingId(null);
        setFormData({
          name: '',
          slug: '',
          description: '',
          color: DEFAULT_COLORS[0],
          icon: '',
        });
        fetchTracks();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to update track');
      }
    } catch (error) {
      alert('Error updating track');
    }
  };

  const handleDelete = async (trackId: string, sessionCount: number) => {
    if (sessionCount > 0) {
      if (!confirm(`This track is used in ${sessionCount} session(s). Are you sure you want to delete it?`)) {
        return;
      }
    } else {
      if (!confirm('Are you sure you want to delete this track?')) {
        return;
      }
    }

    try {
      const response = await fetch(`/api/v1/events/${eventSlug}/tracks/${trackId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchTracks();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to delete track');
      }
    } catch (error) {
      alert('Error deleting track');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
      color: DEFAULT_COLORS[0],
      icon: '',
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Create/Edit Track Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {editingId ? 'Edit Track' : 'Create New Track'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={editingId ? (e) => { e.preventDefault(); handleUpdate(editingId); } : handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Track Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="AI & Machine Learning"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder="ai-ml"
                required
              />
              <p className="text-xs text-gray-500">URL-friendly identifier (unique within this event)</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Sessions about artificial intelligence and machine learning"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Color *</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-20 h-10"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="#FF5733"
                  className="flex-1"
                />
              </div>
              <div className="flex gap-2 flex-wrap mt-2">
                {DEFAULT_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setFormData({ ...formData, color })}
                    className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-500 transition-colors"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="icon">Icon (Material Symbol)</Label>
              <Input
                id="icon"
                value={formData.icon}
                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                placeholder="psychology"
              />
              <p className="text-xs text-gray-500">
                Optional. Use Material Symbols name (e.g., psychology, code, science)
              </p>
            </div>

            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={creating}>
                {editingId ? (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Update Track
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    {creating ? 'Creating...' : 'Create Track'}
                  </>
                )}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={cancelEdit}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tracks List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="h-5 w-5" />
            Event Tracks ({tracks.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-gray-500 py-8">Loading tracks...</p>
          ) : tracks.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <Tag className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No tracks yet</p>
              <p className="text-sm mt-1">Create your first track to organize sessions</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {tracks.map((track) => (
                <div
                  key={track.id}
                  className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className="px-3 py-1 rounded-full text-sm font-semibold inline-flex items-center gap-1"
                          style={{
                            backgroundColor: `${track.color}20`,
                            color: track.color || '#000',
                          }}
                        >
                          {track.icon && (
                            <span className="material-symbols-outlined text-base">
                              {track.icon}
                            </span>
                          )}
                          {track.name}
                        </div>
                        <span className="text-xs text-gray-500">({track.slug})</span>
                      </div>
                      {track.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                          {track.description}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Used in {track._count?.scheduleItems || 0} session{track._count?.scheduleItems !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(track)}
                        title="Edit track"
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(track.id, track._count?.scheduleItems || 0)}
                        title="Delete track"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
