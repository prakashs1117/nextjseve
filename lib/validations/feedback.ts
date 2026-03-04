import { z } from 'zod';

export const submitFeedbackSchema = z.object({
  eventId: z.string().min(1, 'Event ID is required'),
  overallRating: z.number().int().min(1, 'Overall rating must be at least 1').max(5, 'Overall rating must be at most 5'),
  contentRating: z.number().int().min(1).max(5).optional(),
  venueRating: z.number().int().min(1).max(5).optional(),
  networkingRating: z.number().int().min(1).max(5).optional(),
  comments: z.string().max(2000, 'Comments must be less than 2000 characters').optional(),
  suggestions: z.string().max(2000, 'Suggestions must be less than 2000 characters').optional(),
  wouldRecommend: z.boolean().optional(),
});

export type SubmitFeedbackInput = z.infer<typeof submitFeedbackSchema>;
