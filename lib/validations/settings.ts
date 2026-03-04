import { z } from 'zod';

export const updateSiteSettingsSchema = z.object({
  siteName: z.string().min(1).max(100).optional(),
  logoUrl: z.string().url().optional().nullable(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color').optional(),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid hex color').optional(),
  fontFamily: z.string().min(1).max(50).optional(),

  // Homepage settings
  heroTitle: z.string().min(1).max(200).optional(),
  heroSubtitle: z.string().min(1).max(500).optional(),
  showStats: z.boolean().optional(),
  showHighlights: z.boolean().optional(),

  // Email settings
  smtpHost: z.string().optional().nullable(),
  smtpPort: z.number().int().min(1).max(65535).optional().nullable(),
  smtpUser: z.string().optional().nullable(),
  smtpPassword: z.string().optional().nullable(),
  fromEmail: z.string().email().optional().nullable(),
  fromName: z.string().min(1).max(100).optional().nullable(),
});

export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;
