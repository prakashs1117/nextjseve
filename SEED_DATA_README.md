# Database Seed Script

This document describes the database seed script and the dummy data it generates.

## Running the Seed Script

### Option 1: Using npm script
```bash
npm run prisma:seed
```

### Option 2: Using Prisma CLI
```bash
npx prisma db seed
```

### Option 3: Direct execution
```bash
npx tsx prisma/seed.ts
```

## What Gets Created

### 👥 Users (5 total)

#### Admin User
- **Email:** admin@example.com
- **Password:** password123
- **Role:** ADMIN
- **Name:** Admin User

#### Regular Users
1. **John Doe**
   - Email: john.doe@example.com
   - Company: Tech Corp
   - Role: Software Engineer

2. **Jane Smith**
   - Email: jane.smith@example.com
   - Company: Startup Inc
   - Role: Product Manager

3. **Mike Wilson**
   - Email: mike.wilson@example.com
   - Company: Design Studio
   - Role: UX Designer

4. **Sarah Johnson**
   - Email: sarah.johnson@example.com
   - Company: Data Analytics Co
   - Role: Data Scientist

**All passwords:** `password123`

---

### 📅 Events (3 total)

#### 1. Tech Summit 2026 (PUBLISHED)
- **Slug:** tech-summit-2026
- **Dates:** June 15-17, 2026
- **Location:** Tech Convention Center, San Francisco
- **Capacity:** 500
- **Status:** Published & Public
- **Features:** Feed enabled, Feedback enabled

**Tracks (4):**
- AI & Machine Learning (red #FF5733)
- Web Development (blue #3498db)
- Cloud & DevOps (green #2ecc71)
- Data Science (purple #9b59b6)

**Schedule Items (7):**
1. Opening Keynote: The Future of AI (Keynote)
2. Building Scalable React Applications (Workshop)
3. Machine Learning for Beginners (Talk)
4. Kubernetes in Production (Workshop)
5. Coffee Break & Networking (Break)
6. Data Visualization with D3.js (Workshop)
7. AI Ethics Panel Discussion (Panel)

#### 2. Startup Innovation Week 2026 (PUBLISHED)
- **Slug:** startup-innovation-week-2026
- **Dates:** July 10-14, 2026
- **Location:** Innovation Hub, Austin
- **Capacity:** 300
- **Status:** Published & Public
- **Features:** Feed enabled, Approval required

**Tracks (3):**
- Entrepreneurship (red #e74c3c)
- Funding & Investment (orange #f39c12)
- Product Development (teal #1abc9c)

**Schedule Items (3):**
1. Pitch Competition Finals
2. How to Raise Your Seed Round (Workshop)
3. Product-Market Fit Workshop

#### 3. Design Conference 2026 (DRAFT)
- **Slug:** design-conference-2026
- **Dates:** September 20-22, 2026
- **Location:** Startup Campus, Seattle
- **Capacity:** 200
- **Status:** Draft & Private

**Tracks (2):**
- UX Design (orange #e67e22)
- Design Systems (gray #95a5a6)

---

### 🏷️ Tags (6)
- Technology
- Business
- Design
- AI/ML
- Web Development
- Networking

---

### 🏢 Venues (3)

1. **Tech Convention Center**
   - Location: San Francisco, CA
   - Capacity: 5,000
   - Amenities: WiFi, Parking, Catering, AV Equipment, Breakout Rooms

2. **Innovation Hub**
   - Location: Austin, TX
   - Capacity: 2,000
   - Amenities: WiFi, Catering, Recording Studio, Lounge Area

3. **Startup Campus**
   - Location: Seattle, WA
   - Capacity: 1,500
   - Amenities: WiFi, Coffee Bar, Outdoor Space, Whiteboards

---

### 🏨 Hotels (3)

1. **Grand Tech Hotel**
   - Location: San Francisco, CA
   - Rooms: 250
   - Amenities: Pool, Gym, Restaurant, Bar, Spa, Business Center

2. **Innovation Suites**
   - Location: Austin, TX
   - Rooms: 150
   - Amenities: Breakfast, Gym, Meeting Rooms

3. **Waterfront Hotel**
   - Location: Seattle, WA
   - Rooms: 200
   - Amenities: Restaurant, Room Service, Concierge

---

### 🎟️ Registrations (5)

- John Doe → Tech Summit 2026 (CONFIRMED)
- Jane Smith → Tech Summit 2026 (CONFIRMED, Checked In)
- Mike Wilson → Tech Summit 2026 (CONFIRMED)
- Sarah Johnson → Startup Innovation Week 2026 (PENDING)
- John Doe → Startup Innovation Week 2026 (CONFIRMED)

---

### 🛏️ Hotel Assignments (2)

- John Doe → Grand Tech Hotel, Room 501
- Jane Smith → Grand Tech Hotel, Room 502

---

### ✈️ Travel Info (1)

- John Doe → Tech Summit 2026
  - Arrival: UA 1234 (June 14)
  - Departure: UA 5678 (June 18)

---

### 💬 Posts (3)

1. John Doe: "Really excited for Tech Summit 2026! The speaker lineup looks amazing! 🚀" (APPROVED)
2. Jane Smith: "Looking forward to the AI Ethics panel. This is such an important topic!" (APPROVED)
3. Mike Wilson: "Who else is attending the React workshop? Would love to connect!" (PENDING)

---

### ⭐ Feedback (1)

- Jane Smith → Tech Summit 2026
  - Overall: 5/5
  - Content: 5/5
  - Venue: 4/5
  - Networking: 5/5
  - Would Recommend: Yes

---

### ✨ Event Highlight (1)

- Tech Summit 2026 featured on homepage

---

## Data Relationships

### Multi-Track Schedule Items

Several schedule items belong to multiple tracks (many-to-many):

1. **"Machine Learning for Beginners"**
   - AI & Machine Learning
   - Data Science

2. **"Data Visualization with D3.js"**
   - Web Development
   - Data Science

3. **"Pitch Competition Finals"**
   - Entrepreneurship
   - Funding & Investment

This demonstrates the many-to-many track system in action.

---

## Use Cases for Testing

### Admin Testing
- Login as admin@example.com
- View all events (including drafts)
- Manage tracks for Tech Summit 2026
- Approve pending registrations
- Moderate posts
- Assign hotel rooms
- Check in attendees

### User Testing
- Login as any regular user
- Browse published events
- Register for events
- View personal registrations
- Submit feedback
- Create posts
- View schedule with track filters

### Schedule & Tracks Testing
- View Tech Summit 2026 schedule
- Filter by multiple tracks (e.g., AI + Data Science)
- See sessions belonging to multiple tracks
- Edit tracks in admin panel
- Create new schedule items with multiple tracks

### Registration Flow
- Register for published events
- View confirmation with QR code
- Check-in simulation (admin scans QR)
- View registration history

---

## Cleaning the Database

To start fresh, run the seed script again. It will:
1. Delete all existing data (in correct order)
2. Create fresh dummy data

⚠️ **Warning:** This will delete ALL data in your database!

---

## Customizing the Seed Data

Edit `prisma/seed.ts` to:
- Add more users, events, or schedule items
- Change dates, locations, or descriptions
- Add different tracks or tags
- Adjust capacity and settings
- Add more realistic data for your use case

---

## Testing Scenarios

### Scenario 1: Event Registration Flow
1. Login as john.doe@example.com
2. Browse events → See Tech Summit 2026
3. Already registered (check "My Registrations")
4. View QR code for check-in

### Scenario 2: Admin Event Management
1. Login as admin@example.com
2. Go to Admin Dashboard → Events
3. Select Tech Summit 2026
4. Manage Tracks (create/edit/delete)
5. Manage Schedule (add sessions with multiple tracks)
6. View Registrations (check-in users)

### Scenario 3: Multi-Track Schedule
1. View Tech Summit 2026 schedule
2. Filter by "AI & Machine Learning" + "Data Science"
3. See "Machine Learning for Beginners" (belongs to both)
4. Clear filters → See all sessions

### Scenario 4: Hotel & Travel Management
1. Login as admin@example.com
2. View Tech Summit 2026 → Hotel Assignments
3. See John and Jane assigned to rooms
4. View Travel Info for logistics

---

## Notes

- All passwords are `password123` for easy testing
- Dates are set in 2026 to avoid conflicts with past dates
- Sample data includes realistic names, companies, and descriptions
- Events have different statuses (Published, Draft) for testing visibility
- Some registrations are checked in, others pending
- Posts have different moderation states

---

## Troubleshooting

### Error: "Cannot delete rows from table X"
- Foreign key constraints prevent deletion
- Seed script deletes in correct order
- If error persists, manually truncate tables or reset database

### Error: "Unique constraint failed"
- Database may have existing data with same emails/slugs
- Run seed again (it cleans data first)
- Or manually delete conflicting records

### Error: "bcrypt not found"
- Run: `npm install bcrypt`
- Or use bcryptjs instead (already installed)

---

**Last Updated:** 2026-02-26
