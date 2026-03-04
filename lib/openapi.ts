import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

// Import validation schemas
import {
  registerStartSchema,
  registerVerifySchema,
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from './validations/auth';
import { createRegistrationSchema, checkInSchema } from './validations/registration';
import { submitFeedbackSchema } from './validations/feedback';
import { updateSiteSettingsSchema } from './validations/settings';

// Create OpenAPI Registry
export const registry = new OpenAPIRegistry();

// Register security schemes
registry.registerComponent('securitySchemes', 'BearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
  description: 'JWT access token for mobile API authentication',
});

registry.registerComponent('securitySchemes', 'SessionAuth', {
  type: 'apiKey',
  in: 'cookie',
  name: 'next-auth.session-token',
  description: 'Session cookie for web authentication (NextAuth)',
});

// Common response schemas
const ErrorResponseSchema = z.object({
  error: z.string(),
  details: z.any().optional(),
});

const MessageResponseSchema = z.object({
  message: z.string(),
});

// User Schema
const UserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  username: z.string(),
  role: z.enum(['USER', 'ADMIN']),
  emailVerifiedAt: z.string().nullable(),
  createdAt: z.string(),
});

const TokenResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.number(),
  user: UserSchema,
});

// Venue Schema
const VenueSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  country: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  capacity: z.number().nullable(),
  description: z.string().nullable(),
  amenities: z.any().nullable(),
  parking: z.string().nullable(),
  publicTransport: z.string().nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
  images: z.any().nullable(),
});

// Track Schema
const TrackSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  color: z.string().nullable(),
  icon: z.string().nullable(),
  order: z.number(),
});

// Speaker Schema (embedded in schedule item)
const SpeakerSchema = z.object({
  name: z.string(),
  title: z.string().optional(),
  bio: z.string().optional(),
  photo: z.string().optional(),
  company: z.string().optional(),
  social: z.object({
    linkedin: z.string().optional(),
    twitter: z.string().optional(),
    website: z.string().optional(),
  }).optional(),
});

// Material Schema (embedded in schedule item)
const MaterialSchema = z.object({
  title: z.string(),
  url: z.string(),
  type: z.string(), // slides, recording, document, link
});

// Schedule Item Schema (Enhanced)
const ScheduleItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),

  // Session details
  speaker: z.string().nullable(), // Legacy field
  speakers: z.array(SpeakerSchema).nullable(), // Multiple speakers support
  startTime: z.string(),
  endTime: z.string(),
  location: z.string().nullable(),
  type: z.string().nullable(), // keynote, workshop, panel, talk, break, networking

  // Categorization
  trackId: z.string().nullable(), // DEPRECATED - for backward compat
  track: TrackSchema.nullable().optional(), // DEPRECATED - for backward compat
  tracks: z.array(TrackSchema).optional(), // NEW: Multiple tracks per session
  tags: z.array(z.string()).nullable(), // Array of tag strings

  // Metadata
  difficultyLevel: z.enum(['beginner', 'intermediate', 'advanced']).nullable(),
  targetAudience: z.string().nullable(), // developers, managers, students, general
  capacity: z.number().nullable(), // Max attendees for workshops
  prerequisites: z.string().nullable(),
  materials: z.array(MaterialSchema).nullable(), // Slides, recordings, etc.
  recordingUrl: z.string().nullable(),
  slidesUrl: z.string().nullable(),

  // Display
  order: z.number(),
  isHighlight: z.boolean(),
});

// Event Schema (Basic)
const EventSchemaBasic = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  timezone: z.string(),
  venue: z.string(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  capacity: z.number(),
  bannerPath: z.string().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  visibility: z.enum(['PUBLIC', 'PRIVATE']),
  enableFeed: z.boolean(),
  enableFeedback: z.boolean(),
  requireApproval: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

// Event Schema (with relationships)
const EventSchema = EventSchemaBasic.extend({
  venueModel: VenueSchema.nullable().optional(),
  scheduleItems: z.array(ScheduleItemSchema).optional(),
  tags: z.array(z.object({
    tag: z.object({
      id: z.string(),
      name: z.string(),
      slug: z.string(),
    }),
  })).optional(),
});

const RegistrationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  eventId: z.string(),
  status: z.enum(['PENDING', 'CONFIRMED', 'WAITLISTED', 'CANCELLED', 'CHECKED_IN']),
  qrToken: z.string(),
  checkedInAt: z.string().nullable(),
  createdAt: z.string(),
});

const FeedbackSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  userId: z.string(),
  overallRating: z.number(),
  contentRating: z.number().nullable(),
  venueRating: z.number().nullable(),
  networkingRating: z.number().nullable(),
  comments: z.string().nullable(),
  suggestions: z.string().nullable(),
  wouldRecommend: z.boolean().nullable(),
  createdAt: z.string(),
});

const PostSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  userId: z.string(),
  content: z.string(),
  imageUrl: z.string().nullable(),
  status: z.enum(['PENDING', 'APPROVED', 'DECLINED']),
  createdAt: z.string(),
});

const TagSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
});

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

registry.registerPath({
  method: 'post',
  path: '/api/v1/auth/register/start',
  tags: ['Authentication'],
  summary: 'Start registration process',
  description: 'Send OTP to email for account verification',
  request: {
    body: {
      content: {
        'application/json': {
          schema: registerStartSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'OTP sent successfully',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
            expiresIn: z.number(),
          }),
        },
      },
    },
    400: { description: 'Validation error', content: { 'application/json': { schema: ErrorResponseSchema } } },
    409: { description: 'Email or username already registered', content: { 'application/json': { schema: ErrorResponseSchema } } },
    429: { description: 'Too many OTP requests', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/auth/register/verify',
  tags: ['Authentication'],
  summary: 'Verify OTP and create account',
  description: 'Complete registration by verifying OTP',
  request: {
    body: {
      content: {
        'application/json': {
          schema: registerVerifySchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Account created successfully',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
            user: UserSchema,
          }),
        },
      },
    },
    400: { description: 'Invalid or expired OTP', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/auth/login',
  tags: ['Authentication'],
  summary: 'Login with credentials',
  description: 'Authenticate user and return JWT tokens',
  request: {
    body: {
      content: {
        'application/json': {
          schema: loginSchema,
        },
      },
    },
  },
  responses: {
    200: { description: 'Login successful', content: { 'application/json': { schema: TokenResponseSchema } } },
    401: { description: 'Invalid credentials', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/auth/refresh',
  tags: ['Authentication'],
  summary: 'Refresh access token',
  description: 'Get new access token using refresh token',
  request: {
    body: {
      content: {
        'application/json': {
          schema: refreshTokenSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Token refreshed successfully',
      content: {
        'application/json': {
          schema: z.object({
            accessToken: z.string(),
            expiresIn: z.number(),
          }),
        },
      },
    },
    401: { description: 'Invalid or expired refresh token', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/auth/password/forgot',
  tags: ['Authentication'],
  summary: 'Request password reset',
  description: 'Send OTP to email for password reset',
  request: {
    body: {
      content: {
        'application/json': {
          schema: forgotPasswordSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Reset code sent if account exists',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
            expiresIn: z.number(),
          }),
        },
      },
    },
    429: { description: 'Too many password reset requests', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/auth/password/reset',
  tags: ['Authentication'],
  summary: 'Reset password with OTP',
  description: 'Change password using OTP verification',
  request: {
    body: {
      content: {
        'application/json': {
          schema: resetPasswordSchema,
        },
      },
    },
  },
  responses: {
    200: { description: 'Password reset successfully', content: { 'application/json': { schema: MessageResponseSchema } } },
    400: { description: 'Invalid or expired OTP', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// EVENTS ENDPOINTS
// ============================================

registry.registerPath({
  method: 'get',
  path: '/api/v1/events',
  tags: ['Events'],
  summary: 'List all events',
  description: 'Get paginated list of published events with venue details, schedule items, and tags',
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
      search: z.string().optional(),
      tags: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: 'Events retrieved successfully with venue, schedule, and tags',
      content: {
        'application/json': {
          schema: z.object({
            events: z.array(EventSchema),
            pagination: z.object({
              total: z.number(),
              page: z.number(),
              limit: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/events',
  tags: ['Events'],
  summary: 'Create new event (Admin only)',
  description: 'Create a new event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            title: z.string(),
            slug: z.string(),
            description: z.string(),
            startTime: z.string(),
            endTime: z.string(),
            timezone: z.string(),
            venue: z.string(),
            latitude: z.number().optional(),
            longitude: z.number().optional(),
            capacity: z.number(),
            bannerPath: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    201: { description: 'Event created successfully', content: { 'application/json': { schema: EventSchema } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/events/{slug}',
  tags: ['Events'],
  summary: 'Get event by slug',
  description: 'Retrieve single event details with full venue information, schedule items, and tags',
  request: {
    params: z.object({
      slug: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Event retrieved successfully with venue details, schedule items, and tags',
      content: {
        'application/json': {
          schema: z.object({
            event: EventSchema,
          }),
        }
      }
    },
    404: { description: 'Event not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/events/{slug}/calendar',
  tags: ['Events'],
  summary: 'Get event calendar link',
  description: 'Generate Google Calendar link for event',
  request: {
    params: z.object({
      slug: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Calendar link generated',
      content: {
        'application/json': {
          schema: z.object({
            googleCalendarLink: z.string(),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/events/{slug}/schedule',
  tags: ['Events'],
  summary: 'Get event schedule',
  description: 'Retrieve detailed schedule/agenda for an event with full metadata including tracks, multiple speakers, difficulty levels, capacity, prerequisites, materials, and post-event resources',
  request: {
    params: z.object({
      slug: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Schedule retrieved successfully with complete metadata',
      content: {
        'application/json': {
          schema: z.object({
            scheduleItems: z.array(ScheduleItemSchema),
          }),
        },
      },
    },
    404: { description: 'Event not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/events/{slug}/itinerary',
  tags: ['Events'],
  summary: 'Get event itinerary',
  description: 'Get event itinerary grouped by date with schedule items',
  request: {
    params: z.object({
      slug: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Itinerary retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            event: EventSchemaBasic,
            itinerary: z.array(z.object({
              date: z.string(),
              items: z.array(ScheduleItemSchema),
            })),
          }),
        },
      },
    },
    404: { description: 'Event not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// SCHEDULE MANAGEMENT ENDPOINTS
// ============================================

registry.registerPath({
  method: 'post',
  path: '/api/v1/events/{slug}/schedule',
  tags: ['Events'],
  summary: 'Create schedule item (Admin only)',
  description: 'Add a new schedule item to an event with full metadata including tracks, speakers, difficulty levels, and materials',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      slug: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: z.object({
            title: z.string().min(1),
            description: z.string().optional(),
            speaker: z.string().optional(), // Legacy single speaker
            speakers: z.array(SpeakerSchema).optional(), // Multiple speakers with details
            startTime: z.string(), // ISO 8601 datetime
            endTime: z.string(), // ISO 8601 datetime
            location: z.string().optional(),
            type: z.enum(['keynote', 'session', 'workshop', 'panel', 'talk', 'break', 'networking']).optional(),
            trackId: z.string().optional(), // DEPRECATED - use trackIds instead
            trackIds: z.array(z.string()).optional(), // NEW: Multiple track IDs
            tags: z.array(z.string()).optional(), // Array of tag strings
            difficultyLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
            targetAudience: z.enum(['developers', 'managers', 'students', 'general']).optional(),
            capacity: z.number().int().positive().optional(), // Max attendees
            prerequisites: z.string().optional(),
            materials: z.array(MaterialSchema).optional(), // Slides, documents, links
            recordingUrl: z.string().url().optional(),
            slidesUrl: z.string().url().optional(),
            isHighlight: z.boolean().optional(), // Featured session
          }),
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Schedule item created successfully',
      content: {
        'application/json': {
          schema: z.object({
            scheduleItem: ScheduleItemSchema,
          }),
        },
      },
    },
    400: { description: 'Invalid input', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Event not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'patch',
  path: '/api/v1/events/{slug}/schedule/{id}',
  tags: ['Events'],
  summary: 'Update schedule item (Admin only)',
  description: 'Update an existing schedule item with all enhanced metadata',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      slug: z.string(),
      id: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: z.object({
            title: z.string().min(1).optional(),
            description: z.string().optional(),
            speaker: z.string().optional(),
            speakers: z.array(SpeakerSchema).optional(),
            startTime: z.string().optional(),
            endTime: z.string().optional(),
            location: z.string().optional(),
            type: z.enum(['keynote', 'session', 'workshop', 'panel', 'talk', 'break', 'networking']).optional(),
            trackId: z.string().optional(), // DEPRECATED - use trackIds instead
            trackIds: z.array(z.string()).optional(), // NEW: Multiple track IDs
            tags: z.array(z.string()).optional(),
            difficultyLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
            targetAudience: z.enum(['developers', 'managers', 'students', 'general']).optional(),
            capacity: z.number().int().positive().optional(),
            prerequisites: z.string().optional(),
            materials: z.array(MaterialSchema).optional(),
            recordingUrl: z.string().url().optional(),
            slidesUrl: z.string().url().optional(),
            isHighlight: z.boolean().optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Schedule item updated successfully',
      content: {
        'application/json': {
          schema: z.object({
            scheduleItem: ScheduleItemSchema,
          }),
        },
      },
    },
    400: { description: 'Invalid input', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Schedule item not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/v1/events/{slug}/schedule/{id}',
  tags: ['Events'],
  summary: 'Delete schedule item (Admin only)',
  description: 'Remove a schedule item from an event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      slug: z.string(),
      id: z.string(),
    }),
  },
  responses: {
    200: { description: 'Schedule item deleted successfully', content: { 'application/json': { schema: MessageResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Schedule item not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// EVENT TRACKS ENDPOINTS
// ============================================

registry.registerPath({
  method: 'get',
  path: '/api/v1/events/{slug}/tracks',
  tags: ['Events'],
  summary: 'Get event tracks',
  description: 'List all tracks/topics for a specific event',
  request: {
    params: z.object({
      slug: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Tracks retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            tracks: z.array(TrackSchema.extend({
              _count: z.object({
                scheduleItems: z.number(),
              }).optional(),
            })),
          }),
        },
      },
    },
    404: { description: 'Event not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/events/{slug}/tracks',
  tags: ['Events'],
  summary: 'Create track for event (Admin only)',
  description: 'Create a new track/topic for organizing schedule items within an event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      slug: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: z.object({
            name: z.string().min(1),
            slug: z.string().min(1),
            description: z.string().optional(),
            color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
            icon: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    201: { description: 'Track created', content: { 'application/json': { schema: z.object({ track: TrackSchema }) } } },
    400: { description: 'Invalid input', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Event not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'patch',
  path: '/api/v1/events/{slug}/tracks/{trackId}',
  tags: ['Events'],
  summary: 'Update event track (Admin only)',
  description: 'Update a track for an event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      slug: z.string(),
      trackId: z.string(),
    }),
    body: {
      content: {
        'application/json': {
          schema: z.object({
            name: z.string().min(1).optional(),
            slug: z.string().min(1).optional(),
            description: z.string().optional(),
            color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
            icon: z.string().optional(),
            order: z.number().optional(),
          }),
        },
      },
    },
  },
  responses: {
    200: { description: 'Track updated', content: { 'application/json': { schema: z.object({ track: TrackSchema }) } } },
    400: { description: 'Invalid input', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Track not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'delete',
  path: '/api/v1/events/{slug}/tracks/{trackId}',
  tags: ['Events'],
  summary: 'Delete event track (Admin only)',
  description: 'Delete a track from an event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      slug: z.string(),
      trackId: z.string(),
    }),
  },
  responses: {
    200: { description: 'Track deleted', content: { 'application/json': { schema: MessageResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Track not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// VENUES ENDPOINTS
// ============================================

registry.registerPath({
  method: 'get',
  path: '/api/v1/venues',
  tags: ['Venues'],
  summary: 'List all venues',
  description: 'Get all event venues',
  responses: {
    200: {
      description: 'Venues retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            venues: z.array(VenueSchema),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/venues/{id}',
  tags: ['Venues'],
  summary: 'Get venue by ID',
  description: 'Retrieve single venue details',
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Venue retrieved successfully',
      content: {
        'application/json': {
          schema: z.object({
            venue: VenueSchema,
          }),
        },
      },
    },
    404: { description: 'Venue not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// REGISTRATIONS ENDPOINTS
// ============================================

registry.registerPath({
  method: 'post',
  path: '/api/v1/registrations',
  tags: ['Registrations'],
  summary: 'Register for an event (Public)',
  description: 'Create a new event registration without authentication. Automatically creates a guest user account.',
  request: {
    body: {
      content: {
        'application/json': {
          schema: createRegistrationSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Registration successful',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
            registration: RegistrationSchema.extend({
              qrCodeDataUrl: z.string(),
              googleCalendarLink: z.string(),
            }),
          }),
        },
      },
    },
    400: { description: 'Invalid request', content: { 'application/json': { schema: ErrorResponseSchema } } },
    409: { description: 'Already registered', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/registrations/checkin',
  tags: ['Registrations'],
  summary: 'Check-in attendee (Admin only)',
  description: 'Check in an attendee using QR token or email+eventId',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.union([
            z.object({
              qrToken: z.string().uuid(),
            }),
            z.object({
              email: z.string().email(),
              eventId: z.string(),
            }),
          ]),
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Check-in successful',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
            registration: RegistrationSchema.extend({
              user: z.object({
                username: z.string(),
                email: z.string(),
              }),
              event: z.object({
                title: z.string(),
                startTime: z.string(),
              }),
            }),
          }),
        },
      },
    },
    400: { description: 'Invalid request or already checked in', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Registration not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/registrations/{id}/cancel',
  tags: ['Registrations'],
  summary: 'Cancel registration',
  description: 'Cancel an event registration',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    params: z.object({
      id: z.string(),
    }),
  },
  responses: {
    200: { description: 'Registration cancelled', content: { 'application/json': { schema: z.object({ message: z.string(), registration: RegistrationSchema }) } } },
    400: { description: 'Cannot cancel', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Forbidden', content: { 'application/json': { schema: ErrorResponseSchema } } },
    404: { description: 'Registration not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/me/registrations',
  tags: ['Registrations'],
  summary: 'Get my registrations',
  description: 'Get all registrations for authenticated user',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  responses: {
    200: {
      description: 'Registrations retrieved',
      content: {
        'application/json': {
          schema: z.object({
            registrations: z.array(RegistrationSchema),
          }),
        },
      },
    },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// FEEDBACK ENDPOINTS
// ============================================

registry.registerPath({
  method: 'post',
  path: '/api/v1/feedback',
  tags: ['Feedback'],
  summary: 'Submit event feedback',
  description: 'Submit feedback for an event (must be checked in)',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: submitFeedbackSchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: 'Feedback submitted successfully',
      content: {
        'application/json': {
          schema: z.object({
            message: z.string(),
            feedback: FeedbackSchema,
          }),
        },
      },
    },
    400: { description: 'Validation error or feedback not enabled', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Must be checked in', content: { 'application/json': { schema: ErrorResponseSchema } } },
    409: { description: 'Already submitted feedback', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/feedback',
  tags: ['Feedback'],
  summary: 'Get my feedback',
  description: 'Get feedback for a specific event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    query: z.object({
      eventId: z.string(),
    }),
  },
  responses: {
    200: { description: 'Feedback retrieved', content: { 'application/json': { schema: z.object({ feedback: FeedbackSchema }) } } },
    404: { description: 'Feedback not found', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// POSTS/FEED ENDPOINTS
// ============================================

registry.registerPath({
  method: 'get',
  path: '/api/v1/posts',
  tags: ['Posts'],
  summary: 'Get posts feed',
  description: 'Get paginated posts for events',
  request: {
    query: z.object({
      eventId: z.string().optional(),
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: 'Posts retrieved',
      content: {
        'application/json': {
          schema: z.object({
            posts: z.array(PostSchema),
            pagination: z.object({
              total: z.number(),
              page: z.number(),
              limit: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/posts',
  tags: ['Posts'],
  summary: 'Create post',
  description: 'Create a new post for an event',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            eventId: z.string(),
            content: z.string(),
            imageUrl: z.string().optional(),
          }),
        },
      },
    },
  },
  responses: {
    201: { description: 'Post created', content: { 'application/json': { schema: z.object({ message: z.string(), post: PostSchema }) } } },
    401: { description: 'Unauthorized', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// TAGS ENDPOINTS
// ============================================

registry.registerPath({
  method: 'get',
  path: '/api/v1/tags',
  tags: ['Tags'],
  summary: 'List all tags',
  description: 'Get all event tags',
  responses: {
    200: {
      description: 'Tags retrieved',
      content: {
        'application/json': {
          schema: z.object({
            tags: z.array(TagSchema),
          }),
        },
      },
    },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/tags',
  tags: ['Tags'],
  summary: 'Create tag (Admin only)',
  description: 'Create a new tag',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({
            name: z.string(),
            slug: z.string(),
          }),
        },
      },
    },
  },
  responses: {
    201: { description: 'Tag created', content: { 'application/json': { schema: TagSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// ============================================
// ADMIN ENDPOINTS
// ============================================

registry.registerPath({
  method: 'get',
  path: '/api/v1/admin/settings',
  tags: ['Admin'],
  summary: 'Get site settings (Admin only)',
  description: 'Retrieve site configuration settings',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  responses: {
    200: {
      description: 'Settings retrieved',
      content: {
        'application/json': {
          schema: z.object({
            settings: z.object({
              id: z.string(),
              siteName: z.string(),
              logoUrl: z.string().nullable(),
              primaryColor: z.string(),
              accentColor: z.string(),
              fontFamily: z.string(),
              heroTitle: z.string(),
              heroSubtitle: z.string(),
              showStats: z.boolean(),
              showHighlights: z.boolean(),
              smtpHost: z.string().nullable(),
              smtpPort: z.number().nullable(),
              smtpUser: z.string().nullable(),
              fromEmail: z.string().nullable(),
              fromName: z.string().nullable(),
              updatedAt: z.string(),
            }),
          }),
        },
      },
    },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/admin/settings',
  tags: ['Admin'],
  summary: 'Update site settings (Admin only)',
  description: 'Update site configuration',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: updateSiteSettingsSchema,
        },
      },
    },
  },
  responses: {
    200: { description: 'Settings updated', content: { 'application/json': { schema: z.object({ message: z.string() }) } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/admin/users',
  tags: ['Admin'],
  summary: 'List all users (Admin only)',
  description: 'Get paginated list of users',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    query: z.object({
      page: z.string().optional(),
      limit: z.string().optional(),
      search: z.string().optional(),
      role: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: 'Users retrieved',
      content: {
        'application/json': {
          schema: z.object({
            users: z.array(UserSchema),
            pagination: z.object({
              total: z.number(),
              page: z.number(),
              limit: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/admin/registrations',
  tags: ['Admin'],
  summary: 'List all registrations (Admin only)',
  description: 'Get paginated list of registrations',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    query: z.object({
      eventId: z.string().optional(),
      status: z.string().optional(),
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: 'Registrations retrieved',
      content: {
        'application/json': {
          schema: z.object({
            registrations: z.array(RegistrationSchema),
            pagination: z.object({
              total: z.number(),
              page: z.number(),
              limit: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'get',
  path: '/api/v1/admin/feedback',
  tags: ['Admin'],
  summary: 'List all feedback (Admin only)',
  description: 'Get all feedback submissions',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    query: z.object({
      eventId: z.string().optional(),
      page: z.string().optional(),
      limit: z.string().optional(),
    }),
  },
  responses: {
    200: {
      description: 'Feedback retrieved',
      content: {
        'application/json': {
          schema: z.object({
            feedback: z.array(FeedbackSchema),
            pagination: z.object({
              total: z.number(),
              page: z.number(),
              limit: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

registry.registerPath({
  method: 'post',
  path: '/api/v1/media/upload',
  tags: ['Media'],
  summary: 'Upload media file (Admin only)',
  description: 'Upload image file (max 5MB, JPG/PNG/WEBP)',
  security: [{ BearerAuth: [] }, { SessionAuth: [] }],
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: z.object({
            file: z.any(),
          }),
        },
      },
    },
  },
  responses: {
    200: {
      description: 'File uploaded',
      content: {
        'application/json': {
          schema: z.object({
            url: z.string(),
            filename: z.string(),
          }),
        },
      },
    },
    400: { description: 'Invalid file', content: { 'application/json': { schema: ErrorResponseSchema } } },
    403: { description: 'Admin access required', content: { 'application/json': { schema: ErrorResponseSchema } } },
    429: { description: 'Too many uploads', content: { 'application/json': { schema: ErrorResponseSchema } } },
  },
});

// Generate OpenAPI document
export function generateOpenAPIDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      title: 'Event Management System API',
      version: '1.0.0',
      description: `
# Event Management System API

A comprehensive REST API for managing events, registrations, user authentication, and event feedback.

## Features

- **Authentication**: OTP-based registration, JWT tokens, OAuth support
- **Events**: Create, manage, and publish events
- **Registrations**: Public registration (no auth required), QR check-ins, waitlist management
- **Feedback**: Event feedback system with ratings and comments
- **Feed**: Social posts and community engagement
- **Admin**: Complete administrative control over all features

## Authentication

### Mobile Apps
Use Bearer token authentication:
\`\`\`
Authorization: Bearer <access_token>
\`\`\`

### Web Apps
Session-based authentication using NextAuth cookies.

### Public Endpoints
Some endpoints like \`POST /api/v1/registrations\` do not require authentication.

## Rate Limiting

- OTP requests: 3 per 15 minutes
- Login attempts: 5 per 15 minutes
- Password reset: 3 per 15 minutes
- File uploads: 10 per hour (admin only)

## Pagination

List endpoints support pagination:
- \`page\`: Page number (default: 1)
- \`limit\`: Items per page (default: 10, max: 100)

## New Features

- **Public Registration**: Users can register for events without creating an account first
- **Check-in by Email**: Admins can check in users using email address + event ID
- **Event Feedback**: Users who attended events can submit detailed feedback
- **Site Settings**: Configurable site-wide settings for branding and email
      `,
      contact: {
        name: 'API Support',
        email: 'support@eventmanagement.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
      {
        url: 'https://api.eventmanagement.com',
        description: 'Production server',
      },
    ],
    tags: [
      { name: 'Authentication', description: 'User authentication and account management' },
      { name: 'Events', description: 'Event management, browsing, schedule, and tracks' },
      { name: 'Venues', description: 'Venue information and details' },
      { name: 'Registrations', description: 'Event registrations and check-ins' },
      { name: 'Feedback', description: 'Event feedback and ratings' },
      { name: 'Posts', description: 'Social feed and community posts' },
      { name: 'Tags', description: 'Event tags management' },
      { name: 'Media', description: 'File upload and management' },
      { name: 'Admin', description: 'Administrative operations (admin only)' },
    ],
  });
}
