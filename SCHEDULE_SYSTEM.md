# Enhanced Event Schedule System

## Overview

The schedule system has been enhanced with **tracks/topics**, multiple speakers support, difficulty levels, and rich metadata to create professional conference-style agendas.

## Key Features

### 1. **Multiple Tracks Per Session** (Many-to-Many Relationship)
Sessions can belong to multiple tracks simultaneously (e.g., "Python for AI Workshop" can be in both "Python" and "AI & Machine Learning" tracks)
- Each track has: name, slug, description, color (for UI), icon, and display order
- **Many-to-many relationship**: Each session can have multiple tracks, each track can have multiple sessions
- Sessions can be filtered by multiple tracks using OR logic (show sessions with ANY selected track)
- Perfect for cross-cutting sessions and multi-track conferences with overlapping topics

### 2. **Multiple Speakers**
- Legacy `speaker` field (string) for backward compatibility
- New `speakers` JSON array for multiple co-presenters
- Each speaker can have: name, title, bio, photo, company, social links

### 3. **Session Metadata**
- **Difficulty Level**: beginner, intermediate, advanced
- **Target Audience**: developers, managers, students, general
- **Capacity**: Max attendees (for workshops)
- **Prerequisites**: What attendees should know
- **Tags**: Array of strings for filtering
- **Highlight**: Featured/highlighted sessions

### 4. **Resources**
- **Materials**: Array of resources (slides, documents, links)
- **Recording URL**: Post-event recording
- **Slides URL**: Presentation slides

## Database Schema

### Track Model
```prisma
model Track {
  id          String   @id @default(cuid())
  name        String   // e.g., "AI & Machine Learning"
  slug        String   @unique
  description String?
  color       String?  // Hex color (e.g., "#FF5733")
  icon        String?  // Icon identifier
  order       Int      @default(0)

  scheduleItems ScheduleItemTrack[]  // Many-to-many via junction table
}
```

### ScheduleItemTrack Junction Table (Many-to-Many)
```prisma
model ScheduleItemTrack {
  scheduleItemId String
  trackId        String

  scheduleItem   ScheduleItem @relation(fields: [scheduleItemId], references: [id], onDelete: Cascade)
  track          Track        @relation(fields: [trackId], references: [id], onDelete: Cascade)

  @@id([scheduleItemId, trackId])
  @@index([scheduleItemId])
  @@index([trackId])
}
```

### Enhanced ScheduleItem Model
```prisma
model ScheduleItem {
  id          String   @id @default(cuid())
  eventId     String
  title       String
  description String?

  // Session details
  speaker     String?  // Legacy single speaker
  speakers    Json?    // [{ name, title, bio, photo, company, social }]
  startTime   DateTime
  endTime     DateTime
  location    String?  // Room/hall name
  type        String?  // keynote, workshop, panel, talk, break, networking

  // Categorization
  tracks      ScheduleItemTrack[]  // Many-to-many: Multiple tracks per session
  tags        Json?    // ["tag1", "tag2"]

  // Metadata
  difficultyLevel String? // beginner, intermediate, advanced
  targetAudience  String? // developers, managers, students, general
  capacity        Int?    // Max attendees
  prerequisites   String? // Requirements
  materials       Json?   // [{ title, url, type }]
  recordingUrl    String? // Post-event recording
  slidesUrl       String? // Presentation slides

  // Display
  order       Int      @default(0)
  isHighlight Boolean  @default(false)
}
```

## API Endpoints

### Tracks Management

#### GET `/api/v1/tracks`
List all tracks/topics
```json
{
  "tracks": [
    {
      "id": "track1",
      "name": "AI & Machine Learning",
      "slug": "ai-ml",
      "description": "Sessions about artificial intelligence and ML",
      "color": "#FF5733",
      "icon": "psychology",
      "order": 1
    }
  ]
}
```

#### POST `/api/v1/tracks` (Admin only)
Create new track
```json
{
  "name": "Web Development",
  "slug": "web-dev",
  "description": "Frontend and backend web technologies",
  "color": "#3498db",
  "icon": "code",
  "order": 2
}
```

### Schedule Management

#### GET `/api/v1/events/{slug}/schedule`
Get event schedule with track information
```json
{
  "scheduleItems": [
    {
      "id": "item1",
      "title": "Introduction to Machine Learning",
      "description": "Learn ML fundamentals",
      "speakers": [
        {
          "name": "Dr. Jane Smith",
          "title": "ML Engineer",
          "bio": "10 years experience...",
          "photo": "https://example.com/jane.jpg",
          "company": "TechCorp",
          "social": {
            "linkedin": "https://linkedin.com/in/janesmith",
            "twitter": "@janesmith"
          }
        }
      ],
      "startTime": "2024-03-20T09:00:00Z",
      "endTime": "2024-03-20T10:30:00Z",
      "location": "Room A",
      "type": "workshop",
      "tracks": [
        {
          "id": "track1",
          "name": "AI & Machine Learning",
          "slug": "ai-ml",
          "color": "#FF5733"
        },
        {
          "id": "track2",
          "name": "Python",
          "slug": "python",
          "color": "#3498db"
        }
      ],
      "tags": ["machine-learning", "python", "beginner-friendly"],
      "difficultyLevel": "beginner",
      "targetAudience": "developers",
      "capacity": 50,
      "prerequisites": "Basic Python knowledge recommended",
      "materials": [
        {
          "title": "Workshop Slides",
          "url": "https://example.com/slides.pdf",
          "type": "slides"
        },
        {
          "title": "Code Examples",
          "url": "https://github.com/example/ml-workshop",
          "type": "link"
        }
      ],
      "slidesUrl": "https://example.com/slides.pdf",
      "isHighlight": true,
      "order": 1
    }
  ]
}
```

#### POST `/api/v1/events/{slug}/schedule` (Admin only)
Create schedule item with full metadata
```json
{
  "title": "Building Scalable APIs",
  "description": "Learn to build production-ready APIs",
  "speakers": [
    {
      "name": "John Doe",
      "title": "Senior Backend Engineer",
      "company": "StartupXYZ"
    }
  ],
  "startTime": "2024-03-20T11:00:00Z",
  "endTime": "2024-03-20T12:30:00Z",
  "location": "Room B",
  "type": "talk",
  "trackIds": ["track2", "track3"],
  "tags": ["api", "backend", "nodejs"],
  "difficultyLevel": "intermediate",
  "targetAudience": "developers",
  "capacity": 100,
  "prerequisites": "Experience with Node.js and Express",
  "isHighlight": false
}
```

## UI Integration

### Display Schedule by Track
```typescript
// Group sessions by track (sessions can appear in multiple groups)
const sessionsByTrack = scheduleItems.reduce((acc, item) => {
  if (item.tracks && item.tracks.length > 0) {
    item.tracks.forEach(track => {
      const trackName = track.name;
      if (!acc[trackName]) acc[trackName] = [];
      acc[trackName].push(item);
    });
  } else {
    if (!acc['General']) acc['General'] = [];
    acc['General'].push(item);
  }
  return acc;
}, {});
```

### Filter by Multiple Tracks (OR Logic)
```typescript
// Filter sessions with ANY selected track
const filteredSessions = scheduleItems.filter(item => {
  if (selectedTrackIds.length === 0) return true;
  const itemTrackIds = item.tracks?.map(t => t.id) || [];
  return selectedTrackIds.some(id => itemTrackIds.includes(id));
});
```

### Filter by Difficulty
```typescript
// Filter beginner sessions
const beginnerSessions = scheduleItems.filter(
  item => item.difficultyLevel === 'beginner'
);
```

### Display Multiple Track Badges
```typescript
{item.tracks?.map(track => (
  <div
    key={track.id}
    className="track-badge"
    style={{ backgroundColor: `${track.color}20`, color: track.color }}
  >
    {track.name}
  </div>
))}
```

## Use Cases

### Conference with Multiple Tracks
- Technology Track (blue)
- Business Track (green)
- Design Track (purple)
- Networking Events (orange)

### Workshop Management
- Set `capacity` for limited seats
- Mark `difficultyLevel` for skill matching
- List `prerequisites` for preparation
- Provide `materials` for resources

### Featured Sessions
- Set `isHighlight: true` for keynotes
- Display prominently on homepage
- Send notifications for highlighted sessions

### Post-Event Resources
- Add `recordingUrl` after event
- Link `slidesUrl` for presentations
- Update `materials` with additional resources

## Benefits

1. **Better Organization**: Multiple tracks per session help attendees discover cross-cutting content
2. **Flexible Categorization**: Sessions can belong to multiple categories simultaneously
3. **Smart Filtering**: OR logic filtering shows sessions relevant to any selected track
4. **Skill Matching**: Difficulty levels help attendees choose appropriate sessions
5. **Capacity Management**: Workshop limits prevent overcrowding
6. **Rich Speaker Profiles**: Multiple speakers with full bio and social links
7. **Resource Hub**: Central location for all session materials
8. **Powerful Search**: Tags, tracks, and metadata enable comprehensive filtering
9. **Professional Look**: Multiple track color badges create polished UI

## Migration Notes

- **Many-to-Many Migration**: Single track relationships automatically migrated to junction table
- Existing schedules work unchanged (backward compatible)
- `speaker` field still supported for simple cases
- New features are optional - use as needed
- Track relationship is optional - sessions without tracks still work
- API returns `tracks` array instead of single `track` object
- Frontend filters updated to support multi-select with OR logic
