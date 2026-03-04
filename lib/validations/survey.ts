import { z } from 'zod';

export const createSurveySchema = z.object({
  eventId: z.string().cuid(),
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  isAnonymous: z.boolean().optional(),
  closesAt: z.string().datetime().optional(),
  questions: z.array(z.object({
    questionText: z.string().min(3),
    questionType: z.enum(['text', 'textarea', 'radio', 'checkbox', 'rating', 'scale']),
    options: z.array(z.string()).optional(),
    isRequired: z.boolean().optional(),
    order: z.number().optional(),
  })).min(1),
});

export const updateSurveySchema = z.object({
  title: z.string().min(3).max(200).optional(),
  description: z.string().optional(),
  isActive: z.boolean().optional(),
  closesAt: z.string().datetime().optional(),
});

export const submitSurveyResponseSchema = z.object({
  answers: z.array(z.object({
    questionId: z.string().cuid(),
    answerText: z.string().optional(),
    answerValue: z.any().optional(),
  })).min(1),
});

export const addSurveyQuestionSchema = z.object({
  questionText: z.string().min(3),
  questionType: z.enum(['text', 'textarea', 'radio', 'checkbox', 'rating', 'scale']),
  options: z.array(z.string()).optional(),
  isRequired: z.boolean().optional(),
  order: z.number().optional(),
});
