Understood, Aravind.  
Here is your **FINAL & UPDATED REQUIREMENT DOCUMENT**, fully refined **after adding your new rule:**

> **During registration itself → user must verify email using OTP before the account is created.**

This is now incorporated and the entire requirement is rewritten cleanly.

***

# ✅ **FINAL REQUIREMENT DOCUMENT — Event Management System (Updated)**

## 1. **Project Overview**

A full-stack **Event Management System** with:

### **User Features**

*   Browse upcoming public events
*   Register for **free tickets**
*   Mandatory **email OTP verification during registration**
*   Login using:
    *   Google OAuth
    *   Username + password
*   Manage profile & registrations
*   Add events to calendar (Google + ICS)

### **Admin Features**

*   Create, publish, and manage events
*   Upload banner images
*   Manage registrations
*   Check-in attendees via QR codes
*   Export registrations CSV
*   Admin dashboard (optional)

### **Mobile App Support**

All features available via a **versioned REST API (`/api/v1`)**, documented using Swagger.

***

# 2. **Tech Stack**

### **Frontend**

*   Next.js (App Router)
*   React + TypeScript
*   Tailwind CSS
*   shadcn/ui
*   Images stored in `/public/uploads`

### **Backend**

*   Next.js route handlers
*   Prisma ORM
*   Postgres
*   JWT auth for mobile
*   NextAuth for web (Google + Credentials)
*   Email OTP verification (required)

### **Documentation**

*   OpenAPI (auto-generated)
*   Swagger UI at `/docs`
*   JSON spec at `/api/openapi.json`

***

# 3. **Authentication Requirements**

## 🔐 **Updated Registration Flow (Email OTP Required Before Account Creation)**

### **1. START REGISTRATION**

User enters:

*   Email
*   Username
*   Password

### **2. SEND OTP**

*   Backend generates a **6-digit OTP**
*   Store OTP + expiry (15 minutes) in a temporary table or cache
*   Email the OTP to the user

### **3. VERIFY OTP**

User submits:

*   Email
*   OTP

### **4. CREATE ACCOUNT ONLY AFTER SUCCESSFUL OTP MATCH**

*   Create user record in DB
*   Hash password (bcrypt)
*   Mark `emailVerifiedAt = now()`
*   Remove OTP entry

### **5. LOGIN FLOW**

*   Username/email + password
*   Or Google OAuth
*   On mobile, backend issues access+refresh tokens
*   On web, NextAuth handles the session

### **Tokens**

*   **Access Token:** 15 minutes
*   **Refresh Token:** 30 days

### **Roles**

*   USER
*   ADMIN

***

# 4. **Event Requirements**

### Event Fields

*   Title
*   Slug
*   Description
*   Start time, end time
*   Timezone
*   Venue name, address, city
*   Latitude, longitude
*   Capacity (optional)
*   Tags
*   Banner path ( `/public/uploads/...` )
*   Status → Draft / Published / Archived
*   Visibility → Public / Private

### Event Actions (Admin)

*   Create
*   Edit
*   Publish / Unpublish
*   Upload banner image
*   Archive/Delete
*   Add/remove tags

***

# 5. **Registration Requirements**

### **Free Tickets**

No payment integration required.

### **Capacity Logic**

*   If event has seats → `CONFIRMED`
*   If seats full → `WAITLISTED`

### **User Registration Flow**

1.  User clicks register
2.  Server assigns CONFIRMED or WAITLISTED
3.  Email registration confirmation
    *   QR code
    *   ICS attachment
4.  User can cancel anytime

### **Admin Controls**

*   View event registrations
*   Export CSV
*   Cancel/confirm manually

***

# 6. **QR Code / Check-In**

### Each registration contains:

*   `qrToken` (UUID)

### Check-In Flow

*   Admin scans QR (web or mobile)
*   API validates token
*   Mark user as `CHECKED_IN`
*   Store timestamp + adminId

***

# 7. **Calendar Requirements**

### For each event:

*   Google Calendar link
*   Downloadable ICS file
*   ICS attachment in emails
*   Calendar view in UI (month grid)

***

# 8. **Media Requirements**

### Storage

All admin-uploaded images stored at:

    /public/uploads

### Requirements

*   Max size: 5 MB
*   Allowed formats: JPG/PNG/WEBP
*   File name: UUID+extension
*   Only ADMIN can upload media
*   Server must support persistent storage (Docker/VM)

***

# 9. **REST API Requirements (Versioned)**

Base path:

    /api/v1

### Auth APIs

*   `POST /auth/register/start` → sends OTP
*   `POST /auth/register/verify` → creates account
*   `POST /auth/login`
*   `POST /auth/refresh`
*   `POST /auth/logout`
*   `POST /auth/oauth/google`

### User APIs

*   `GET /me`
*   `PATCH /me`
*   `GET /me/registrations`

### Event APIs

*   `GET /events`
*   `GET /events/:slug`
*   `POST /events` (admin)
*   `PATCH /events/:id` (admin)
*   `POST /events/:id/publish` (admin)
*   `POST /events/:id/unpublish` (admin)

### Registration APIs

*   `POST /registrations`
*   `POST /registrations/:id/cancel`
*   `POST /registrations/:id/checkin` (admin)

### Tag APIs

*   `GET /tags`
*   `POST /tags` (admin)

### Media API

*   `POST /media/upload` (admin)

***

# 10. **Swagger Documentation Requirements**

### Must Provide:

*   Full OpenAPI 3.0 JSON spec
*   Auto-generated using `zod-to-openapi`
*   Served at `/api/openapi.json`
*   Swagger UI served at `/docs`

### Must Include:

*   All request/response schemas
*   Security (JWT + OAuth + Cookie session)
*   Tags grouping
*   Examples
*   Error format

***

# 11. **Admin Panel Requirements**

### Admin Can:

*   Login
*   Create/edit/publish events
*   Upload images
*   Manage tags
*   View registrations
*   Export CSV
*   Check-in via QR code

***

# 12. **Non-Functional Requirements**

### Security

*   OTP expiry = 15 minutes
*   Rate limit:
    *   OTP requests
    *   Login
    *   Upload
*   Sanitized rich text
*   Strong password hashing
*   Input validation everywhere

### Performance

*   Pagination for all list APIs
*   DB indexes
*   Optimized images

### Deployment

*   Must run in serverful environment
*   Docker recommended
*   Persistent volume for `/public/uploads`

***


above is my requirement. if you have better way to implement api or ui please go ahead. 



