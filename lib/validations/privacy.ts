import { z } from 'zod';

export const privacySettingsSchema = z.object({
  profileVisibility: z.enum(['PUBLIC', 'REGISTERED_ONLY', 'PRIVATE']).default('PUBLIC'),
  showEmailToAttendees: z.boolean().default(false),
  showCompanyToAttendees: z.boolean().default(true),
  allowMessaging: z.boolean().default(true),
  analyticsOptOut: z.boolean().default(false),
  marketingEmailsOptOut: z.boolean().default(false),
});

export type PrivacySettingsInput = z.infer<typeof privacySettingsSchema>;
