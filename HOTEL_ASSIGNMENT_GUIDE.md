# Hotel Assignment Guide - Complete Workflow

**Last Updated**: 2026-02-24

---

## Complete Hotel Assignment Process

### Overview

Hotels are assigned to registered users **manually by admins** through a visual interface. Here's the complete step-by-step process:

---

## Step 1: Create Hotels (One-Time Setup)

### Admin Task: Add Hotels to System

1. **Navigate to Admin Panel**
   ```
   http://localhost:3000/admin
   ```

2. **Click "Hotels" in Sidebar**
   - Located between "Feedback" and "Venues"
   - Icon: 🏨 (hotel icon)

3. **Click "Add Hotel" Button**
   - Top right of the page

4. **Fill Out Hotel Form**:
   - **Basic Information**:
     - Hotel name (required) - e.g., "Grand Hotel"
     - Number of rooms (optional) - e.g., 100

   - **Address** (required):
     - Street address - e.g., "123 Main Street"
     - City - e.g., "New York"
     - State/Province - e.g., "NY"
     - Zip/Postal code - e.g., "10001"
     - Country - e.g., "USA"

   - **Coordinates** (optional):
     - Latitude - e.g., 40.7128
     - Longitude - e.g., -74.0060

   - **Contact Information**:
     - Email - e.g., "info@grandhotel.com"
     - Phone - e.g., "+1-555-1234"

   - **Description** (optional):
     - Hotel amenities, nearby attractions, etc.

   - **Hotel Image** (optional):
     - Drag & drop or click to upload
     - JPG, PNG, WEBP (max 5MB)

5. **Click "Create Hotel"**
   - Hotel is saved to database
   - Redirected to hotels list
   - Hotel appears in grid

6. **Repeat for all hotels**
   - Add all hotels you'll use for events

---

## Step 2: Users Register for Event

### User Action (Automatic)

1. **User browses events**
   ```
   http://localhost:3000/events
   ```

2. **User clicks on an event**
   ```
   http://localhost:3000/events/tech-summit-2024
   ```

3. **User clicks "Register Now"**

4. **User fills registration form**:
   - Full name
   - Email
   - Company
   - Department
   - Designation
   - Specialization
   - Years of experience

5. **User submits registration**
   - System creates Registration record
   - Status: `CONFIRMED` or `WAITLISTED`
   - User receives confirmation email with QR code

6. **Registration is complete**
   - User is now in the system
   - Ready for hotel assignment

---

## Step 3: Admin Assigns Hotels to Users

### Admin Task: Assign Hotels

#### Method 1: Via Events List (Recommended)

1. **Navigate to Admin Events**
   ```
   http://localhost:3000/admin/events
   ```

2. **Find the event**
   - Use search if needed
   - Or scroll through list

3. **Click the ⋮ (three dots) menu**
   - In the "Actions" column for the event

4. **Select "Hotel Assignments"** ✨ NEW!
   - This opens the hotel assignments page

#### Method 2: Direct URL

Navigate directly to:
```
http://localhost:3000/admin/events/[event-slug]/hotel-assignments
```
Replace `[event-slug]` with your actual event slug (e.g., `tech-summit-2024`)

---

### On the Hotel Assignments Page

#### What You'll See:

**Statistics Cards** (top):
- **Total Registrations**: 50
- **Hotels Assigned**: 10
- **Remaining**: 40

**Search Bar**:
- Search by name, username, or email

**Attendees List**:
- All confirmed registrations for the event
- Each attendee shows:
  - Full name
  - Email address
  - Current assignment status (if any)
  - "Assign Hotel" or "Edit" button

---

#### Assigning a Hotel:

1. **Find the user** (scroll or search)
   - Example: Search for "john@example.com"

2. **Click "Assign Hotel"** button
   - Form expands inline below the user

3. **Fill Assignment Form**:

   **Hotel Selection** (required):
   - Dropdown shows all hotels
   - Format: "Hotel Name - City"
   - Example: "Grand Hotel - New York"

   **Room Number** (optional):
   - Enter room number
   - Example: "501"

   **Check-in Date** (required):
   - Date picker
   - **Auto-filled**: Event start date - 1 day
   - Example: If event starts June 2, defaults to June 1
   - Can be changed

   **Check-out Date** (required):
   - Date picker
   - **Auto-filled**: Event end date + 1 day
   - Example: If event ends June 4, defaults to June 5
   - Can be changed

   **Special Requests** (optional):
   - Textarea for notes
   - Example: "Late check-in after 10 PM"
   - "Vegetarian meals"
   - "Wheelchair accessible room"

4. **Click "Save Assignment"**
   - Loading spinner appears
   - Assignment saved to database
   - Success message shows
   - Form closes
   - Green box appears showing assignment

5. **Repeat for all attendees**
   - Each user can have one hotel assignment per event

---

#### Editing an Assignment:

1. **Find user with assignment** (green box)

2. **Click "Edit" button**
   - Form expands with current data

3. **Modify any fields**:
   - Change hotel
   - Update room number
   - Adjust dates
   - Update special requests

4. **Click "Save Assignment"**
   - Updates in database
   - Green box updates

---

### Assignment Display (Admin View):

When a hotel is assigned, you'll see a **green box** with:
- ✅ Hotel name and city
- ✅ Room number (if provided)
- ✅ Check-in date
- ✅ Check-out date
- ✅ Special requests (if provided)
- ✅ "Edit" button

---

## Step 4: User Views Hotel Assignment

### User Action (Automatic)

Once admin assigns a hotel, user can view it:

#### Method 1: Via Profile

1. **User logs in**
   ```
   http://localhost:3000/auth/signin
   ```

2. **Navigate to Profile**
   ```
   http://localhost:3000/profile
   ```

3. **Click "My Registrations"**
   ```
   http://localhost:3000/profile/registrations
   ```

4. **Find the registered event**
   - Shows in "Upcoming Events" section

5. **Click "View Logistics" button** (or similar link)
   - Opens logistics page for that event

#### Method 2: Direct URL

Navigate directly to:
```
http://localhost:3000/profile/logistics?eventId=[event-id]
```

---

### On the Logistics Page (User View):

#### Hotel Information Card:

User sees:
- 🏨 **Hotel Image** (if available)
- 🏢 **Hotel Name**: "Grand Hotel"
- 📍 **Address**: "123 Main St, New York, NY, USA"
- 🚪 **Room Number**: "501"
- 📅 **Check-in**: June 1, 2024
- 📅 **Check-out**: June 5, 2024
- 📧 **Contact Email**: "info@grandhotel.com"
- 📞 **Contact Phone**: "+1-555-1234"
- 📝 **Special Requests**: "Late check-in after 10 PM"

#### If No Hotel Assigned:

User sees:
- "No hotel accommodation assigned yet"
- "The event organizer will provide details soon"

#### Travel Information Card:

User can **add/edit their own travel info**:
- Arrival date/time and flight/train
- Departure date/time and flight/train
- Transport mode (flight, train, car, bus, other)
- Additional notes

**This is self-service** - users manage their own travel info.

---

## Complete Flow Diagram

```
ADMIN CREATES HOTELS
        ↓
[Hotels stored in database]
        ↓
USER REGISTERS FOR EVENT
        ↓
[Registration created: CONFIRMED/WAITLISTED]
        ↓
ADMIN ASSIGNS HOTEL TO USER
        ↓
Admin → Events → ⋮ Menu → "Hotel Assignments"
        ↓
Select User → Click "Assign Hotel"
        ↓
Choose Hotel + Room + Dates + Requests
        ↓
Click "Save Assignment"
        ↓
[Assignment saved to database]
        ↓
USER VIEWS ASSIGNMENT
        ↓
User → Profile → My Registrations → View Logistics
        ↓
[User sees hotel details, room, dates]
```

---

## Technical Details

### Database Tables Involved:

1. **Hotel** table:
   - Stores hotel information
   - Created by admin via `/admin/hotels/new`

2. **Registration** table:
   - Created when user registers for event
   - Links user to event

3. **HotelAssignment** table:
   - Links user + event + hotel
   - Stores room number, dates, requests
   - Created by admin via hotel assignments page

### API Calls:

**Admin assigns hotel**:
```
POST /api/v1/admin/hotel-assignments
Body: {
  userId: "user_id",
  eventId: "event_id",
  hotelId: "hotel_id",
  roomNumber: "501",
  checkInDate: "2024-06-01T00:00:00Z",
  checkOutDate: "2024-06-05T00:00:00Z",
  specialRequests: "Late check-in"
}
```

**User views assignment**:
```
GET /api/v1/me/hotel?eventId=event_id
Response: {
  assignment: {
    id: "assignment_id",
    hotel: { name, address, city, ... },
    roomNumber: "501",
    checkInDate: "2024-06-01",
    checkOutDate: "2024-06-05",
    specialRequests: "..."
  }
}
```

---

## Bulk Assignment (Future Enhancement)

Currently, hotels are assigned **one by one** for each user.

**Future feature ideas**:
- Bulk assign same hotel to multiple users
- Auto-assign based on rules (VIP users → Premium hotel)
- Import assignments from CSV
- Room allocation optimizer

---

## Common Scenarios

### Scenario 1: VIP Guest

1. Admin assigns premium hotel
2. Sets early check-in
3. Adds special requests: "Executive suite, VIP welcome package"
4. Guest sees premium assignment

### Scenario 2: Late Registration

1. User registers 1 day before event
2. Admin assigns available hotel
3. Sets same-day check-in
4. User receives assignment notification

### Scenario 3: Group Assignment

1. Multiple users from same company register
2. Admin assigns all to same hotel
3. Assigns adjacent room numbers (501, 502, 503)
4. All users see their assignments

### Scenario 4: Changing Hotels

1. User assigned to Hotel A
2. Hotel A becomes full
3. Admin clicks "Edit" on assignment
4. Changes to Hotel B
5. Updates room number
6. User sees updated assignment

---

## Important Notes

### ✅ What Works:

- Manual assignment by admin
- One hotel per user per event
- Edit assignments anytime
- Users see assignments immediately
- Room numbers are optional
- Special requests supported
- Check-in/out dates customizable

### ❌ What Doesn't Happen Automatically:

- Hotels are NOT auto-assigned
- No email notification when hotel assigned (would need to add)
- No room availability tracking (honor system)
- No hotel confirmations sent to hotel

### 🔮 Future Enhancements:

- Email notification when hotel assigned
- Bulk assignment tools
- Room availability tracking
- Hotel booking confirmation
- Check-in/out time (currently only date)
- Multiple rooms per user (for families)

---

## Troubleshooting

### "No hotels showing in dropdown"

**Solution**: Admin needs to create hotels first
- Go to `/admin/hotels`
- Click "Add Hotel"
- Create at least one hotel

### "Can't find Hotel Assignments page"

**Solution**: Access via:
- Admin → Events → ⋮ Menu → "Hotel Assignments"
- Or direct URL: `/admin/events/[slug]/hotel-assignments`

### "User can't see hotel assignment"

**Checklist**:
1. Is hotel actually assigned? (Check admin panel)
2. Is user using correct event ID?
3. Is user logged in?
4. Try direct URL: `/profile/logistics?eventId=X`

### "Want to change assignment"

**Solution**:
- Admin → Hotel Assignments page
- Find user
- Click "Edit"
- Modify and save

### "User registered but not showing"

**Possible reasons**:
- Registration status is CANCELLED
- User is WAITLISTED (page shows CONFIRMED only)
- Different event selected

---

## Quick Reference

### Admin URLs:

- Hotels List: `/admin/hotels`
- Create Hotel: `/admin/hotels/new`
- Hotel Assignments: `/admin/events/[slug]/hotel-assignments`

### User URLs:

- View Assignment: `/profile/logistics?eventId=[id]`
- My Registrations: `/profile/registrations`

### Key Features:

- ✅ Visual interface (no API tools needed)
- ✅ Search attendees
- ✅ Inline editing
- ✅ Smart date defaults
- ✅ Optional fields
- ✅ Real-time updates

---

**That's the complete hotel assignment workflow!** 🎉

Hotels are manually assigned by admins through a user-friendly interface, and users can view their assignments in their profile.

