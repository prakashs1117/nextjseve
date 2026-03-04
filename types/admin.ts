import type { Prisma } from '@prisma/client';

/**
 * Common types used across admin components
 */

export interface User {
  id: string;
  username: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  company?: string | null;
  department?: string | null;
  designation?: string | null;
  specialization?: string | null;
  experienceYears?: number | null;
}

export interface Event {
  id: string;
  title: string;
  slug: string;
  startTime: Date;
  endTime: Date;
  capacity: number;
  bannerPath?: string | null;
  status: string;
  _count?: {
    registrations: number;
  };
}

export interface Registration {
  id: string;
  userId?: string;
  eventId?: string;
  status: string;
  createdAt: Date;
  checkedInAt: Date | null;
  user: User;
  event: Event;
}

export interface Hotel {
  id: string;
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

export interface HotelAssignment {
  id: string;
  hotelId: string;
  userId?: string;
  eventId?: string;
  roomNumber?: string | null;
  checkInDate: Date;
  checkOutDate: Date;
  specialRequests?: string | null;
  hotel: Hotel;
  user?: User;
  event?: Event;
}
