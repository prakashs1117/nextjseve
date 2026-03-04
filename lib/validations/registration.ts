import { z } from 'zod';

export const createRegistrationSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  email: z.string().email('Valid email is required'),
  username: z.string().min(2, 'Username must be at least 2 characters').max(50, 'Username must be less than 50 characters'),
});

export type CreateRegistrationInput = z.infer<typeof createRegistrationSchema>;

export const checkInSchema = z.union([
  z.object({
    qrToken: z.string().uuid('Invalid QR token format'),
  }),
  z.object({
    email: z.string().email('Valid email is required'),
    eventId: z.string().min(1, 'Event ID is required'),
  }),
]);

export type CheckInInput = z.infer<typeof checkInSchema>;

export const cancelRegistrationSchema = z.object({
  registrationId: z.string().min(1, 'Registration ID is required'),
});

export type CancelRegistrationInput = z.infer<typeof cancelRegistrationSchema>;
