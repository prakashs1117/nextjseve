'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { GlassCard } from '@/components/ui/glass-card';
import { Upload, X, Loader2 } from 'lucide-react';
import type { Prisma } from '@prisma/client';

interface Hotel {
  id?: string;
  name: string;
  address: string;
  city: string;
  state?: string | null;
  country: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
  imageUrl?: string | null;
  description?: string | null;
  amenities?: Prisma.JsonValue | null;
  roomCount?: number | null;
}

interface HotelFormProps {
  hotel?: Hotel;
  isEdit?: boolean;
}

export default function HotelForm({ hotel, isEdit = false }: HotelFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState(hotel?.imageUrl || '');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState<Hotel>({
    name: hotel?.name || '',
    address: hotel?.address || '',
    city: hotel?.city || '',
    state: hotel?.state || '',
    country: hotel?.country || 'USA',
    contactEmail: hotel?.contactEmail || '',
    contactPhone: hotel?.contactPhone || '',
    description: hotel?.description || '',
    amenities: hotel?.amenities,
    roomCount: hotel?.roomCount,
  });

  const handleChange = (field: keyof Hotel, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setError('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/v1/media/upload', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        setImageUrl(data.url);
      } else {
        setError('Failed to upload image');
      }
    } catch (err) {
      setError('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const url = isEdit ? `/api/v1/hotels/${hotel?.id}` : '/api/v1/hotels';
      const method = isEdit ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          imageUrl: imageUrl || undefined,
          roomCount: formData.roomCount ? Number(formData.roomCount) : undefined,
        }),
      });

      if (response.ok) {
        router.push('/admin/hotels');
        router.refresh();
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to save hotel');
      }
    } catch (err) {
      setError('Failed to save hotel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg">
          {error}
        </div>
      )}

      {/* Hotel Image */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Hotel Image</h3>
        <div className="space-y-4">
          {imageUrl ? (
            <div className="relative">
              <img
                src={imageUrl}
                alt="Hotel"
                className="w-full h-64 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => setImageUrl('')}
                className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="hotel-image"
                disabled={uploadingImage}
              />
              <label
                htmlFor="hotel-image"
                className="cursor-pointer flex flex-col items-center"
              >
                {uploadingImage ? (
                  <Loader2 className="w-12 h-12 text-gray-400 animate-spin mb-3" />
                ) : (
                  <Upload className="w-12 h-12 text-gray-400 mb-3" />
                )}
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {uploadingImage ? 'Uploading...' : 'Click to upload hotel image'}
                </span>
              </label>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Basic Information */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="name">Hotel Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Grand Hotel"
              required
            />
          </div>
          <div>
            <Label htmlFor="roomCount">Number of Rooms</Label>
            <Input
              id="roomCount"
              type="number"
              value={formData.roomCount || ''}
              onChange={(e) => handleChange('roomCount', e.target.value)}
              placeholder="100"
            />
          </div>
        </div>
      </GlassCard>

      {/* Address */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Address</h3>
        <div className="space-y-4">
          <div>
            <Label htmlFor="address">Street Address *</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="123 Main Street"
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="New York"
                required
              />
            </div>
            <div>
              <Label htmlFor="state">State/Province</Label>
              <Input
                id="state"
                value={formData.state || ''}
                onChange={(e) => handleChange('state', e.target.value)}
                placeholder="NY"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="country">Country *</Label>
            <Input
              id="country"
              value={formData.country}
              onChange={(e) => handleChange('country', e.target.value)}
              placeholder="USA"
              required
            />
          </div>
        </div>
      </GlassCard>

      {/* Location Coordinates */}
      {/* Contact Information */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label htmlFor="contactEmail">Contact Email</Label>
            <Input
              id="contactEmail"
              type="email"
              value={formData.contactEmail || ''}
              onChange={(e) => handleChange('contactEmail', e.target.value)}
              placeholder="info@hotel.com"
            />
          </div>
          <div>
            <Label htmlFor="contactPhone">Contact Phone</Label>
            <Input
              id="contactPhone"
              type="tel"
              value={formData.contactPhone || ''}
              onChange={(e) => handleChange('contactPhone', e.target.value)}
              placeholder="+1-555-1234"
            />
          </div>
        </div>
      </GlassCard>

      {/* Description */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Description</h3>
        <Textarea
          value={formData.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Describe the hotel, amenities, nearby attractions..."
          rows={4}
        />
      </GlassCard>

      {/* Form Actions */}
      <div className="flex gap-4 justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={loading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>{isEdit ? 'Update Hotel' : 'Create Hotel'}</>
          )}
        </Button>
      </div>
    </form>
  );
}
