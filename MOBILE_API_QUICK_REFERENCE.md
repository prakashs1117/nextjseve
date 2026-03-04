# Mobile App API Quick Reference

Quick reference guide for the most commonly used APIs in the mobile app.

**Base URL:** `http://localhost:3000/api/v1` (Development)

---

## Authentication Header
```
Authorization: Bearer <access_token>
```

---

## Essential APIs for Mobile App

### 1. 🔐 Authentication

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "refresh_token",
  "expiresIn": 900,
  "user": {
    "id": "...",
    "email": "user@example.com",
    "username": "johndoe",
    "role": "USER"
  }
}
```

#### Refresh Token
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token_here"
}
```

---

### 2. 📅 Events (Public - No Auth Required)

#### Get All Events
```http
GET /api/v1/events?page=1&limit=20&search=conference
```

**Response includes:**
- Event details (title, description, dates, venue, location)
- Banner image path
- Available seats
- Tags
- **NEW:** Venue details (venueModel)
- **NEW:** Schedule items with tracks

#### Get Event Details
```http
GET /api/v1/events/tech-conference-2026
```

**Response includes all event fields plus:**
- Full venue information
- Complete schedule with tracks/topics
- Multiple speakers per session
- Difficulty levels and prerequisites
- Session materials and resources

---

### 3. ✅ Registration (Requires Auth)

#### Register for Event
```http
POST /api/v1/registrations
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id_here"
}
```

**Response includes:**
- Registration status (CONFIRMED / WAITLISTED)
- QR token (for check-in)
- QR code image (base64)
- Google Calendar link

#### Cancel Registration
```http
POST /api/v1/registrations/{id}/cancel
Authorization: Bearer <token>
```

---

### 4. 📋 User Schedule (Requires Auth)

#### Get My Registrations
```http
GET /api/v1/me/registrations
Authorization: Bearer <token>
```

**Returns:**
- All user's event registrations
- Event details for each registration
- Check-in status
- QR tokens

**Sort on client side:**
- **Upcoming events:** `startTime >= now()`
- **Past events:** `startTime < now()`

---

### 5. 🏨 Hotels

#### Get All Hotels (Public)
```http
GET /api/v1/hotels?city=New%20York
```

#### Get My Hotel Assignment (Requires Auth)
```http
GET /api/v1/me/hotel?eventId=event_id
Authorization: Bearer <token>
```

**Returns:**
- Hotel details
- Room number
- Check-in/Check-out dates
- Special requests

---

### 6. 📍 Venues (Public)

#### Get All Venues
```http
GET /api/v1/venues
```

**Returns:**
- Venue name, address, city
- Capacity
- Lat/Long coordinates (for maps)
- Parking and transport info
- Contact details

---

### 7. 🏷️ Tags (Public)

#### Get All Tags
```http
GET /api/v1/tags
```

Use for:
- Event filtering
- Tag display in event cards
- Tag-based search

---

### 7.5 🎯 Tracks/Topics (Public)

#### Get All Tracks
```http
GET /api/v1/tracks
```

**Response:**
```json
{
  "tracks": [
    {
      "id": "track_id",
      "name": "AI & Machine Learning",
      "slug": "ai-ml",
      "description": "Sessions about AI and ML",
      "color": "#FF5733",
      "icon": "psychology",
      "order": 1
    }
  ]
}
```

**Use for:**
- Categorizing schedule sessions
- Filtering sessions by track/topic
- Multi-track conference schedules
- Color-coded track badges in UI

---

### 7.6 📋 Schedule/Itinerary (Public)

#### Get Event Schedule
```http
GET /api/v1/events/{slug}/schedule
```

**Response includes enhanced schedule items:**
- Basic info: title, description, times, location
- **Multiple speakers** with photos, titles, bios, social links
- **Multiple tracks/topics** categorization with colors (supports cross-cutting sessions)
- **Difficulty level** (beginner/intermediate/advanced)
- **Target audience** (developers/managers/students/general)
- **Capacity** for workshops
- **Prerequisites** for preparation
- **Tags** for filtering
- **Materials** (slides, documents, links)
- **Recording URL** (post-event)
- **Slides URL** (post-event)
- **Highlight flag** for featured sessions

#### Get Event Itinerary (Grouped by Date)
```http
GET /api/v1/events/{slug}/itinerary
```

Returns schedule items grouped by date for easy day-by-day display.

**Mobile App Display Tips:**
- Filter by multiple tracks/topics using multi-select (OR logic - show sessions with ANY selected track)
- Filter by difficulty level
- Show multiple track color badges per session
- Display speaker photos if available
- Show "FEATURED" badge for highlighted sessions
- Display capacity and prerequisites for workshops
- Link to materials/recordings when available

---

### 8. 📱 Profile (Requires Auth)

#### Get My Profile
```http
GET /api/v1/me
Authorization: Bearer <token>
```

#### Update My Profile
```http
PUT /api/v1/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "company": "Tech Corp",
  "designation": "Software Engineer",
  "phoneNumber": "+1-555-123-4567"
}
```

---

### 9. 💬 Event Feed (Requires Auth)

#### Get Posts for Event
```http
GET /api/v1/posts?eventId=event_id
Authorization: Bearer <token>
```

#### Create Post
```http
POST /api/v1/posts
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id",
  "content": "Great session on AI!"
}
```

---

## Mobile App Implementation Guide

### 1. **Home Screen - Events List**

**API:** `GET /api/v1/events?page=1&limit=20`

**Display:**
- Event banner image
- Title, date, venue
- Available seats indicator
- Tags
- "Register Now" button

**Filters:**
- Search: `?search=keyword`
- By tags: `?tagIds=tag1&tagIds=tag2`

---

### 2. **Event Detail Screen**

**API:** `GET /api/v1/events/:slug`

**Display:**
- Full event info
- Map with venue location (using lat/long)
- Register button
- "Add to Calendar" button (use googleCalendarLink from response)
- **NEW:** View Schedule/Agenda button

---

### 2.5 **Event Schedule/Agenda Screen**

**API:** `GET /api/v1/events/{slug}/itinerary`

**Display:**
- Date tabs for multi-day events
- Filter by multiple tracks/topics using multi-select chips (OR logic)
- Filter by difficulty level dropdown
- Timeline view with session cards showing:
  - Session time and duration
  - Multiple track badges with colors
  - Session title and type icon
  - Speaker info with photos
  - Difficulty level indicator
  - Capacity (for workshops)
  - Tags
  - Prerequisites callout
  - Links to materials/slides/recordings

**Implementation Tips:**
```javascript
// Filter sessions by multiple tracks (OR logic)
const filteredSessions = sessions.filter(
  session => {
    if (selectedTracks.length === 0) return true;
    const sessionTrackIds = session.tracks?.map(t => t.id) || [];
    return selectedTracks.some(id => sessionTrackIds.includes(id));
  }
);

// Show multiple track color badges
{session.tracks?.map(track => (
  <View key={track.id} style={{ backgroundColor: track.color + '20' }}>
    <Text style={{ color: track.color }}>
      {track.name}
    </Text>
  </View>
))}

// Display multiple speakers
{session.speakers?.map(speaker => (
  <View key={speaker.name}>
    <Image source={{ uri: speaker.photo }} />
    <Text>{speaker.name} - {speaker.title}</Text>
  </View>
))}
```

---

### 3. **My Schedule Screen**

**API:** `GET /api/v1/me/registrations`

**Display:**
- Section 1: Upcoming Events
  - Filter: `event.startTime >= now()`
  - Show QR code button
  - Show hotel info if available
- Section 2: Past Events
  - Filter: `event.startTime < now()`
  - Show check-in status

**Additional API for hotel info:**
- `GET /api/v1/me/hotel?eventId=...`

---

### 4. **QR Code Screen**

**Data Source:** Registration QR token

**Display:**
- Large QR code (generated from `qrToken`)
- Event name and date
- User name
- Status indicator
- Works offline (cached token)

**QR Code Generation:**
```javascript
// Generate QR code from qrToken
import QRCode from 'react-native-qrcode-svg';

<QRCode
  value={registration.qrToken}
  size={250}
/>
```

---

### 5. **Hotel Info Screen**

**API:** `GET /api/v1/me/hotel?eventId=...`

**Display:**
- Hotel name, address
- Room number
- Check-in / Check-out dates
- Map with hotel location
- Contact phone (tap to call)
- Special requests

---

### 6. **Event Feed Screen**

**API:**
- Get posts: `GET /api/v1/posts?eventId=...`
- Create post: `POST /api/v1/posts`
- React to post: `POST /api/v1/posts/react`

**Display:**
- Feed of posts from event attendees
- Like/Comment functionality
- Post creation form

---

## Error Handling

### Common Errors

| Status | Meaning | Action |
|--------|---------|--------|
| 401 | Unauthorized | Refresh token or re-login |
| 403 | Forbidden | Show permission error |
| 404 | Not Found | Show not found message |
| 409 | Conflict | User already registered |
| 429 | Rate Limited | Show "try again later" |
| 500 | Server Error | Show generic error |

### Error Response Format
```json
{
  "error": "Error message here",
  "details": []  // Optional validation errors
}
```

---

## Offline Support

### Cache These Locally:

1. **Events List**
   - Refresh when online
   - Show cached when offline

2. **User Registrations**
   - Sync when online
   - Essential for QR codes offline

3. **QR Tokens**
   - MUST work offline
   - Cache with registration data

4. **Hotel Assignments**
   - Cache after fetching
   - Important for travel info

---

## Push Notifications

### Event Reminders
- 1 day before event
- 1 hour before event

### Registration Status Changes
- Confirmed → Checked In
- Waitlisted → Confirmed

### Hotel Assignment
- When hotel is assigned
- When assignment is updated

---

## Image Handling

### Event Banners
- **Path:** Response includes `bannerPath`
- **Full URL:** `http://localhost:3000{bannerPath}`
- **Cache:** Yes, save locally
- **Placeholder:** Show placeholder if no banner

### Example:
```javascript
const bannerUrl = event.bannerPath
  ? `${BASE_URL}${event.bannerPath}`
  : null;
```

---

## Date & Time Formatting

### Event Timezone
All events include `timezone` field. Use it for proper display:

```javascript
// Example with date-fns-tz
import { formatInTimeZone } from 'date-fns-tz';

const displayTime = formatInTimeZone(
  event.startTime,
  event.timezone,
  'PPpp'
);
```

---

## Testing Endpoints

### Test User Accounts
```
Email: test@example.com
Password: password123
```

### Test Events
Available at: `GET /api/v1/events`

---

## Performance Tips

1. **Pagination**
   - Use `limit=20` for lists
   - Implement infinite scroll

2. **Image Optimization**
   - Cache banner images
   - Use thumbnail quality

3. **API Caching**
   - Cache events list (5 min)
   - Cache user registrations (1 min)
   - Don't cache auth tokens

4. **Background Sync**
   - Sync registrations on app open
   - Sync in background every 30 min

---

## Security Checklist

- [ ] Use HTTPS in production
- [ ] Store tokens in secure storage (Keychain/Keystore)
- [ ] Never log tokens or passwords
- [ ] Implement certificate pinning
- [ ] Clear sensitive data on logout
- [ ] Validate all user inputs
- [ ] Handle rate limiting gracefully

---

## Common Flows

### First Time User
1. Open app → Event list (public)
2. Tap event → Event details
3. Tap "Register" → Prompted to login/signup
4. Complete auth → Auto-register for event
5. View schedule → See QR code

### Returning User
1. Open app → Auto-refresh token
2. Navigate to "My Schedule"
3. View upcoming events
4. Tap event → Show QR code
5. View hotel info

### Day of Event
1. Open app (offline OK)
2. Go to "My Schedule"
3. Tap event
4. Show QR code to admin
5. Get checked in
6. Join event feed

---

## Need Help?

- **Full API Docs:** See `API_DOCUMENTATION.md`
- **Backend Issues:** Check server logs
- **Testing:** Use Postman collection (if available)

---

**Last Updated:** 2026-02-26

---

## What's New in Latest Update

### Enhanced Schedule System (2026-02-26)

**Multiple Tracks Per Session:**
- Sessions can belong to multiple tracks/topics simultaneously (many-to-many relationship)
- Example: "Python for AI Workshop" can be in both "Python" and "AI & Machine Learning" tracks
- Each track has customizable color for UI display
- Filter sessions by multiple tracks using OR logic (show sessions with ANY selected track)
- Perfect for cross-cutting sessions and multi-track conferences

**Multiple Speakers Support:**
- Sessions can have multiple co-presenters
- Detailed speaker info: name, title, bio, photo, company, social links
- Display speaker profiles in session cards

**Session Metadata:**
- **Difficulty Level:** beginner, intermediate, advanced
- **Target Audience:** developers, managers, students, general
- **Capacity:** Max attendees for workshops
- **Prerequisites:** What attendees should know
- **Tags:** Array of strings for flexible filtering

**Resources & Materials:**
- **Materials Array:** Slides, documents, links, videos
- **Recording URL:** Post-event session recording
- **Slides URL:** Presentation slides
- **Highlight Flag:** Mark featured/keynote sessions

**Mobile App Benefits:**
- Filter schedule by multiple tracks (multi-select with OR logic) and difficulty
- Show multiple colored track badges per session
- Display speaker photos and bios
- Show capacity limits for workshops
- Link to session materials and recordings
- Highlight featured sessions with badges
