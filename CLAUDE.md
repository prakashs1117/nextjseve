# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Event Management System built with Next.js 16 (App Router), TypeScript, Tailwind CSS, and Prisma ORM. The system provides both web and mobile API interfaces for managing events, user registration, QR code check-ins, and admin functionality.

## Key Features

- **User Features**: Browse events, register for free tickets, email OTP verification during registration, Google OAuth + credentials login, profile management, calendar integration (Google + ICS)
- **Admin Features**: Create/manage events, upload banner images, manage registrations, QR code check-ins, export CSV
- **Mobile API**: Versioned REST API (`/api/v1`) with JWT authentication, documented via Swagger at `/docs`

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Prisma commands (when schema is set up)
npx prisma generate        # Generate Prisma client
npx prisma migrate dev     # Create and apply migration
npx prisma studio          # Open Prisma Studio GUI
npx prisma db push         # Push schema changes without migration
```

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- **Backend**: Next.js route handlers, Prisma ORM, PostgreSQL (Neon)
- **Authentication**: NextAuth (web with Google + Credentials), JWT (mobile API)
- **Documentation**: OpenAPI/Swagger (using `zod-to-openapi`)
- **Email**: Nodemailer with SMTP for OTP verification and notifications

## Architecture

### Directory Structure

```
app/
├── api/v1/              # Versioned REST API routes for mobile
│   ├── auth/            # Auth endpoints (login, register, refresh, oauth)
│   ├── events/          # Event CRUD endpoints
│   ├── registrations/   # Registration and check-in endpoints
│   ├── tags/            # Tag management
│   ├── media/           # Image upload endpoint (admin only)
│   └── me/              # User profile endpoints
├── api/openapi/         # OpenAPI JSON spec and Swagger UI
├── components/          # React components
│   ├── auth/            # Authentication components
│   ├── events/          # Event-related components
│   └── ui/              # shadcn/ui components
├── types/               # TypeScript type definitions
│   ├── events/          # Event-related types
│   └── registrations/   # Registration-related types
├── profile/             # User profile pages
│   └── registrations/   # User's event registrations
├── layout.tsx           # Root layout with Geist font
├── page.tsx             # Homepage
└── globals.css          # Global styles with Tailwind

prisma/
└── schema.prisma        # Prisma schema (to be created)

public/
└── uploads/             # Event banner images (admin-uploaded)
```

### API Architecture

- **Base Path**: `/api/v1` for all mobile API endpoints
- **Authentication**:
  - Web: NextAuth with session cookies
  - Mobile: JWT access (15min) + refresh tokens (30 days)
- **Security**: Rate limiting on OTP, login, and upload endpoints
- **Documentation**: Auto-generated OpenAPI spec at `/api/openapi.json`, Swagger UI at `/docs`

### Database Schema (Prisma)

Key models to implement:
- **User**: id, email, username, password (hashed), emailVerifiedAt, role (USER/ADMIN), OAuth fields
- **OTPVerification**: email, otp, expiresAt (temporary table for registration OTP)
- **Event**: id, title, slug, description, startTime, endTime, timezone, venue, location (lat/lng), capacity, bannerPath, status (DRAFT/PUBLISHED/ARCHIVED), visibility (PUBLIC/PRIVATE)
- **Registration**: id, userId, eventId, status (CONFIRMED/WAITLISTED/CANCELLED/CHECKED_IN), qrToken (UUID), checkedInAt, checkedInBy
- **Tag**: id, name, slug
- **RefreshToken**: token, userId, expiresAt

### Authentication Flow

**Registration (Email OTP Required)**:
1. User submits email/username/password → `POST /api/v1/auth/register/start`
2. System generates 6-digit OTP, stores in temporary table (15min expiry), emails to user
3. User submits email + OTP → `POST /api/v1/auth/register/verify`
4. System validates OTP, creates user account, marks `emailVerifiedAt`, removes OTP entry
5. User can then login

**Login**:
- Web: NextAuth handles Google OAuth + Credentials provider
- Mobile: JWT access + refresh tokens via `/api/v1/auth/login`

### File Storage

- Banner images uploaded to `/public/uploads/` (persistent storage required)
- File naming: `{UUID}.{extension}`
- Allowed formats: JPG, PNG, WEBP (max 5MB)
- Only ADMIN role can upload media

### Event Registration Logic

- If event has available seats: status = `CONFIRMED`
- If event is full: status = `WAITLISTED`
- Each registration gets unique `qrToken` (UUID) for check-in
- QR code included in confirmation email with ICS attachment

### QR Code Check-in

- Admin scans QR code containing `qrToken`
- API validates token via `POST /api/v1/registrations/:id/checkin`
- Updates status to `CHECKED_IN`, stores timestamp and adminId

## Important Implementation Notes

1. **Path Alias**: Use `@/*` for imports (maps to root directory in tsconfig.json)

2. **API Versioning**: All mobile APIs must be under `/api/v1` for future-proofing

3. **Security Requirements**:
   - OTP expiry: 15 minutes
   - Rate limit all auth endpoints and file uploads
   - Sanitize all user inputs (especially rich text in event descriptions)
   - Use bcrypt for password hashing

4. **Serverful Deployment**: This app requires persistent file storage (`/public/uploads`), best deployed on Docker or VM (not serverless)

5. **Database Indexing**: Add indexes on frequently queried fields (event slug, user email, registration qrToken)

6. **Pagination**: Implement pagination on all list endpoints (events, registrations, tags)

7. **Calendar Integration**:
   - Generate Google Calendar links with event details
   - Create ICS files for downloads and email attachments
   - Consider using a library like `ics` for ICS generation

8. **OpenAPI Documentation**: Use `zod-to-openapi` to auto-generate OpenAPI spec from Zod schemas for request/response validation

## Environment Variables

Required environment variables (see `.env.example`):
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Secret for NextAuth session encryption
- `NEXTAUTH_URL`: Application URL (http://localhost:3000 in dev)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: Google OAuth credentials
- `JWT_SECRET`: Secret for mobile API JWT tokens
- `SMTP_HOST`: SMTP server host (e.g., smtp.gmail.com)
- `SMTP_PORT`: SMTP server port (587 for TLS, 465 for SSL)
- `SMTP_USER`: SMTP authentication username/email
- `SMTP_PASSWORD`: SMTP authentication password
- `SMTP_FROM`: Email sender address (optional, defaults to 'Event Management <noreply@yourdomain.com>')

## Code Style Preferences

- Use TypeScript with strict mode enabled
- Follow Next.js App Router conventions (use Server Components by default, mark Client Components explicitly)
- Use Tailwind CSS for styling (prefer utility classes over custom CSS)
- Implement proper error handling with appropriate HTTP status codes
- Use Zod for runtime validation on all API routes
- Keep API routes thin - extract business logic into separate service functions

## Additional Context

This is a greenfield project currently in setup phase. The requirement document (`requirement.md`) contains comprehensive specifications including all API endpoints, authentication flows, and feature requirements. Refer to it for detailed implementation specifications.
