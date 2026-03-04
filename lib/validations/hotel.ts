import { z } from 'zod';

// Hotel creation/update schema
export const hotelSchema = z.object({
  name: z.string().min(1, 'Hotel name is required').max(200),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional(),
  country: z.string().default('USA'),
  roomCount: z.number().int().positive().optional(),
  checkInDate: z.string().datetime().optional(),
  checkOutDate: z.string().datetime().optional(),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().optional(),
  imageUrl: z.string().optional(), // Accept any string (relative or absolute URLs)
  description: z.string().optional(),
  amenities: z.array(z.string()).optional(),
});

export type HotelInput = z.infer<typeof hotelSchema>;

// Hotel assignment schema
export const hotelAssignmentSchema = z.object({
  userId: z.string(),
  eventId: z.string(),
  hotelId: z.string(),
  roomNumber: z.string().optional(),
  checkInDate: z.string().datetime(),
  checkOutDate: z.string().datetime(),
  specialRequests: z.string().optional(),
});

export type HotelAssignmentInput = z.infer<typeof hotelAssignmentSchema>;

// Travel info schema
export const travelInfoSchema = z.object({
  eventId: z.string(),
  arrivalDateTime: z.string().datetime().optional(),
  arrivalFlight: z.string().optional(),
  departureDateTime: z.string().datetime().optional(),
  departureFlight: z.string().optional(),
  transportMode: z.enum(['flight', 'train', 'car', 'bus', 'other']).optional(),
  notes: z.string().optional(),
});

export type TravelInfoInput = z.infer<typeof travelInfoSchema>;
