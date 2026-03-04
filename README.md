# Event Management System

A full-stack event management system built with Next.js 16, featuring both web and mobile API interfaces.

## Features

### User Features
- Browse public events
- Email OTP verification during registration
- Google OAuth + credentials login
- Event registration with automatic capacity management
- QR code generation for check-ins
- Profile management
- View registration history
- Calendar integration (Google Calendar + ICS download)

### Admin Features
- Create and manage events
- Upload event banner images
- Manage event tags
- View all registrations
- QR code check-in system
- Export registrations to CSV
- Publish/unpublish events
- Dashboard with statistics

### Mobile API
- Versioned REST API (`/api/v1`)
- JWT authentication (access + refresh tokens)
- Full CRUD operations for events and registrations
- Swagger documentation at `/docs`

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- **Backend**: Next.js API routes, Prisma ORM, PostgreSQL
- **Authentication**:
  - Web: NextAuth with Google OAuth + Credentials
  - Mobile API: JWT (access + refresh tokens)
- **Email**: Nodemailer with SMTP
- **Documentation**: OpenAPI/Swagger

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (or Neon serverless Postgres)
- Google OAuth credentials (for social login)
- SMTP server credentials (for emails)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd event-management
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:

**For Development:**
```bash
cp .env.example .env
```

Then edit `.env` with your development credentials.

**For Production:**
```bash
cp .env.production.example .env.production
```

Then edit `.env.production` with your production credentials.

Next.js automatically loads the correct file based on the environment:
- `npm run dev` uses `.env.development` (or `.env` if not present)
- `npm run build && npm start` uses `.env.production` (or `.env` if not present)

4. Set up the database:
```bash
npm run prisma:push
```

5. Generate Prisma client:
```bash
npm run prisma:generate
```

6. Run the development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Database Schema

The system uses the following main models:

- **User**: User accounts with email, username, password, OAuth fields, and role (USER/ADMIN)
- **Event**: Events with title, description, venue, capacity, banner, status, and visibility
- **Registration**: User registrations for events with status tracking and QR tokens
- **Tag**: Event categorization tags
- **EmailVerification**: Temporary OTP storage for email verification
- **RefreshToken**: JWT refresh tokens for mobile API

## API Endpoints

### Authentication (Mobile API)
- `POST /api/v1/auth/register/start` - Send OTP email
- `POST /api/v1/auth/register/verify` - Verify OTP and create account
- `POST /api/v1/auth/login` - Login with JWT tokens
- `POST /api/v1/auth/refresh` - Refresh access token

### Events
- `GET /api/v1/events` - List events (public/admin)
- `POST /api/v1/events` - Create event (admin only)
- `GET /api/v1/events/:slug` - Get event details
- `PATCH /api/v1/events/:slug` - Update event (admin only)
- `DELETE /api/v1/events/:slug` - Delete event (admin only)
- `POST /api/v1/events/:slug/publish` - Publish event (admin only)
- `POST /api/v1/events/:slug/unpublish` - Unpublish event (admin only)
- `GET /api/v1/events/:slug/export` - Export registrations CSV (admin only)

### Registrations
- `POST /api/v1/registrations` - Create registration (authenticated)
- `POST /api/v1/registrations/:id/cancel` - Cancel registration
- `POST /api/v1/registrations/checkin` - Check-in via QR token (admin only)
- `GET /api/v1/me/registrations` - Get user's registrations

### Tags
- `GET /api/v1/tags` - List tags
- `POST /api/v1/tags` - Create tag (admin only)

### Media
- `POST /api/v1/media/upload` - Upload image (admin only)

## Project Structure

```
app/
├── admin/                 # Admin panel pages
├── api/
│   ├── v1/               # Versioned REST API
│   └── auth/             # NextAuth routes
├── auth/                 # Authentication pages
├── events/               # Public event pages
├── profile/              # User profile pages
└── page.tsx              # Homepage

components/
├── admin/                # Admin components
├── ui/                   # shadcn/ui components
└── ...

lib/
├── prisma.ts             # Prisma client
├── auth.ts               # Auth utilities
├── jwt.ts                # JWT utilities
├── email.ts              # Email service
├── calendar.ts           # Calendar generation
├── qr.ts                 # QR code generation
├── rate-limit.ts         # Rate limiting
├── validations/          # Zod schemas
└── middleware/           # Auth middleware

prisma/
└── schema.prisma         # Database schema
```

## Development Commands

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint

# Generate Prisma client
npm run prisma:generate

# Push schema changes to database
npm run prisma:push

# Create and apply migration
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio
```

## Security Features

- Email OTP verification (6-digit code, 15-minute expiry)
- Rate limiting on auth endpoints and uploads
- bcrypt password hashing
- JWT with short-lived access tokens (15 min)
- Refresh tokens (30 days)
- Role-based access control (USER/ADMIN)
- CSRF protection via NextAuth
- SQL injection protection via Prisma ORM
- File upload restrictions (type, size)

## Production Deployment

This app requires persistent file storage (`/public/uploads/`) and is best deployed on Docker, VMs, or platforms like Railway, Render, or Fly.io (not serverless platforms like Vercel).

### Environment Files Structure

Next.js automatically loads environment files based on `NODE_ENV`:

| File | Loaded When | Committed to Git |
|------|-------------|------------------|
| `.env` | All environments (base) | No |
| `.env.local` | All environments (local overrides) | No |
| `.env.development` | `npm run dev` | No |
| `.env.production` | `npm run build && npm start` | No |
| `.env.example` | Template (development) | Yes |
| `.env.production.example` | Template (production) | Yes |

**Load Priority**: `.env.production.local` > `.env.local` > `.env.production` > `.env`

### Configuring Production Environment Variables

**Option 1: Using .env.production File (Simple)**
Create a production-specific environment file:
```bash
# Copy template
cp .env.production.example .env.production

# Edit with production values
nano .env.production

# Restrict permissions
chmod 600 .env.production

# Build and run
NODE_ENV=production npm run build
NODE_ENV=production npm start
```

**Option 2: Platform Environment Variables (Cloud)**
Most hosting platforms provide a web UI or CLI to set environment variables:

- **Railway**: Dashboard → Project Settings → Variables
- **Render**: Dashboard → Environment → Environment Variables
- **Fly.io**: `fly secrets set SMTP_HOST=smtp.gmail.com`
- **Docker Compose**:
  ```yaml
  services:
    app:
      env_file: .env.production
      # or
      environment:
        - DATABASE_URL=${DATABASE_URL}
        - SMTP_HOST=${SMTP_HOST}
  ```
- **PM2** (ecosystem.config.js):
  ```js
  module.exports = {
    apps: [{
      name: 'event-app',
      script: 'npm',
      args: 'start',
      env_production: {
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://...',
        SMTP_HOST: 'smtp.gmail.com',
        // ... other vars
      }
    }]
  }
  ```

**Option 3: CI/CD Secrets**
For automated deployments (GitHub Actions, GitLab CI):
```yaml
# Example: .github/workflows/deploy.yml
- name: Create .env.production
  run: |
    echo "DATABASE_URL=${{ secrets.DATABASE_URL }}" >> .env.production
    echo "NEXTAUTH_SECRET=${{ secrets.NEXTAUTH_SECRET }}" >> .env.production
    echo "SMTP_HOST=${{ secrets.SMTP_HOST }}" >> .env.production
    echo "SMTP_PORT=${{ secrets.SMTP_PORT }}" >> .env.production
    echo "SMTP_USER=${{ secrets.SMTP_USER }}" >> .env.production
    echo "SMTP_PASSWORD=${{ secrets.SMTP_PASSWORD }}" >> .env.production
    # ... add all other variables

- name: Build
  run: npm run build
```

**For detailed environment configuration instructions, see [ENV_CONFIG.md](./ENV_CONFIG.md).**

### Production Checklist

1. **Database**: Use a production PostgreSQL database (recommended: Neon, Supabase, or Railway)

2. **Environment Variables**: Set all variables from `.env.production.example` using one of the methods above

3. **File Storage**: Ensure persistent storage for `/public/uploads/` directory

4. **Build**: The build script automatically runs `prisma generate`:
```bash
npm run build
```

5. **Email Service**: Configure SMTP credentials (Gmail App Password, SendGrid, Mailgun, etc.)

6. **OAuth**: Update Google OAuth redirect URIs for your production domain at https://console.cloud.google.com/apis/credentials

7. **Rate Limiting**: Consider upgrading from in-memory to Redis for rate limiting in multi-instance deployments

8. **Secrets**: Generate strong random values for `NEXTAUTH_SECRET` and `JWT_SECRET`:
```bash
openssl rand -base64 32
```

## API Documentation

Visit `/docs` (when implemented) to view the interactive Swagger API documentation.

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## Support

For issues and questions, please open an issue on GitHub.
