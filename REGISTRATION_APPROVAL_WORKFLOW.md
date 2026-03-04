# Registration Approval & Hotel Assignment Workflow

**Last Updated**: 2026-02-24
**Status**: Newly Implemented

---

## Overview

This document describes the **complete workflow** for:
1. Users registering for events
2. Admins reviewing and approving registrations
3. Admins assigning hotels to approved users

---

## New Registration Workflow with Approval

### Registration Statuses

```
PENDING    → Waiting for admin approval (NEW!)
CONFIRMED  → Approved by admin, can attend event
WAITLISTED → Event full, on waiting list
CANCELLED  → Rejected by admin or cancelled by user
CHECKED_IN → User attended the event
```

---

## Complete Flow Diagram

```
USER REGISTERS FOR EVENT
        ↓
Status: PENDING (waiting for review)
        ↓
[Admin reviews in "Approve Registrations" page]
        ↓
    ┌───────────┐
    │   ADMIN   │
    │  DECIDES  │
    └─────┬─────┘
          │
    ┌─────┴─────┐
    │           │
APPROVE      REJECT
    │           │
    ↓           ↓
CONFIRMED   CANCELLED
    │
    ↓
[Admin assigns hotel]
    ↓
HOTEL ASSIGNED
    │
    ↓
[User views hotel in profile]
```

---

## Step 1: User Registers (Status: PENDING)

### User Action:

1. **Browse Events**
   ```
   http://localhost:3000/events
   ```

2. **Select Event & Register**
   - Click event
   - Click "Register Now"
   - Fill registration form
   - Submit

3. **Registration Created**
   - Status: `PENDING`
   - User receives: "Registration submitted, pending approval"
   - Email: "Your registration is being reviewed"

**Key Point**: User cannot get hotel assignment until approved by admin.

---

## Step 2: Admin Reviews & Approves

### Admin Navigation:

**Option 1: Via Sidebar (NEW!)**
```
Admin Panel → "Approve Registrations"
```

**Option 2: Direct URL**
```
http://localhost:3000/admin/registrations/approve
```

---

### What Admin Sees:

#### Statistics Dashboard:
- **Pending Approvals**: 25
- **Filtered Results**: 25
- **Action Required**: 25

#### Search Bar:
- Search by name, email, company, or event

#### Pending Registrations List:

For each registration, admin sees:

**User Information**:
- Username
- Email
- Company (badge)
- Designation (badge)
- Department (badge)

**Event Information**:
- Event name
- Event date
- Available seats: "15 / 50 seats available"
- **Warning if full**: "Will be Waitlisted" badge

**Registration Details**:
- Registered date/time

**Action Buttons**:
- ✅ **Approve** (green button)
- ❌ **Reject** (red button with confirmation)

---

### Admin Actions:

#### Approve Registration:

1. **Click "Approve" button**
   - If event has seats available:
     - Status changes to `CONFIRMED`
   - If event is full:
     - Status changes to `WAITLISTED`
     - Badge shows "Will be Waitlisted"

2. **Result**:
   - Registration disappears from pending list
   - User receives approval email
   - User can now be assigned a hotel

#### Reject Registration:

1. **Click "Reject" button**
2. **Confirmation dialog appears**:
   - "Are you sure you want to reject this registration for [username]?"
3. **Click "Reject" to confirm**
4. **Result**:
   - Status changes to `CANCELLED`
   - Registration disappears from pending list
   - User receives rejection email

---

## Step 3: Admin Assigns Hotel (Only to CONFIRMED users)

### After Approving:

1. **Navigate to Event**:
   ```
   Admin → Events → [Select Event] → ⋮ Menu → "Hotel Assignments"
   ```

2. **See Only Approved Users**:
   - Shows users with status: `CONFIRMED` or `CHECKED_IN`
   - Does NOT show: `PENDING`, `CANCELLED`, or `WAITLISTED`

3. **Assign Hotel**:
   - Find approved user
   - Click "Assign Hotel"
   - Select hotel from dropdown
   - Enter room number
   - Set check-in/out dates
   - Add special requests
   - Click "Save Assignment"

4. **Done!**
   - User can now view hotel in their profile

---

## Step 4: User Views Hotel Assignment

### After Admin Assigns Hotel:

1. **User logs in**
   ```
   http://localhost:3000/auth/signin
   ```

2. **Navigate to Logistics**:
   ```
   Profile → My Registrations → [Event] → View Logistics
   ```

3. **User sees**:
   - 🏨 Hotel name and image
   - 📍 Full address
   - 🚪 Room number
   - 📅 Check-in/out dates
   - 📧 Hotel contact

---

## Complete Admin Workflow Example

### Scenario: 50 People Register for Tech Summit

#### Day 1: Users Register
- 50 users register for "Tech Summit 2024"
- All 50 registrations have status: `PENDING`
- Users see: "Registration pending approval"

#### Day 2: Admin Reviews
1. Admin opens `Admin → Approve Registrations`
2. Sees 50 pending registrations
3. Reviews each one:
   - User A: Good profile → **Approve** → Status: `CONFIRMED`
   - User B: Incomplete info → **Reject** → Status: `CANCELLED`
   - User C: Good profile → **Approve** → Status: `CONFIRMED`
   - ... (repeat for all 50)

#### Result After Approval:
- 45 approved (status: `CONFIRMED`)
- 5 rejected (status: `CANCELLED`)

#### Day 3: Admin Assigns Hotels

1. Admin goes to: `Events → Tech Summit 2024 → Hotel Assignments`
2. Sees list of 45 CONFIRMED users (rejected ones don't show)
3. Assigns hotels:
   - User A → Grand Hotel, Room 501, June 1-5
   - User C → Grand Hotel, Room 502, June 1-5
   - User D → Plaza Hotel, Room 301, June 1-5
   - ... (assign all 45 users)

#### Day 4: Users View Assignments
- User A logs in → Profile → Logistics → Sees Grand Hotel assignment
- User C logs in → Profile → Logistics → Sees Grand Hotel assignment
- User B logs in → Profile → Sees "Registration cancelled"

---

## Database Schema Changes

### Before:
```prisma
enum RegistrationStatus {
  CONFIRMED
  WAITLISTED
  CANCELLED
  CHECKED_IN
}
```

### After:
```prisma
enum RegistrationStatus {
  PENDING      // NEW! Waiting for admin approval
  CONFIRMED    // Approved by admin
  WAITLISTED   // Event full, on waitlist
  CANCELLED    // Rejected or cancelled
  CHECKED_IN   // Attended event
}
```

---

## Migration Required

After updating the schema, you need to run:

```bash
# Push schema changes to database
npx prisma db push

# Or create a migration
npx prisma migrate dev --name add_pending_status

# Generate Prisma client
npx prisma generate
```

---

## API Endpoints

### New Endpoints Added:

#### Approve Registration
```
POST /api/v1/admin/registrations/:id/approve
Body: { "status": "CONFIRMED" } or { "status": "WAITLISTED" }

Response:
{
  "message": "Registration approved successfully",
  "registration": { ... }
}
```

#### Reject Registration
```
POST /api/v1/admin/registrations/:id/reject

Response:
{
  "message": "Registration rejected successfully",
  "registration": { ... }
}
```

---

## Updated Files

### New Files Created:
1. `app/admin/registrations/approve/page.tsx` - Approval page
2. `components/admin/RegistrationApprovalList.tsx` - Approval component
3. `app/api/v1/admin/registrations/[id]/approve/route.ts` - Approve API
4. `app/api/v1/admin/registrations/[id]/reject/route.ts` - Reject API

### Files Modified:
1. `prisma/schema.prisma` - Added PENDING status
2. `components/admin/AdminSidebar.tsx` - Added "Approve Registrations" menu item

---

## Registration Form Changes Needed

### Update Registration API

Currently, when users register, you need to change the default status from `CONFIRMED` to `PENDING`.

**Find the registration API** (likely in `app/api/v1/registrations/route.ts` or similar) and update:

**Before**:
```typescript
const registration = await prisma.registration.create({
  data: {
    userId: user.id,
    eventId: event.id,
    status: 'CONFIRMED', // ❌ Old: Auto-confirm
  },
});
```

**After**:
```typescript
const registration = await prisma.registration.create({
  data: {
    userId: user.id,
    eventId: event.id,
    status: 'PENDING', // ✅ New: Wait for approval
  },
});
```

---

## Email Notifications (Recommended)

### Email Types Needed:

1. **Registration Submitted** (to user)
   - Subject: "Registration Submitted - Pending Approval"
   - Body: "Your registration for [Event] is pending admin approval. We'll notify you soon."

2. **Registration Approved** (to user)
   - Subject: "Registration Approved - [Event Name]"
   - Body: "Great news! Your registration has been approved. Event details: ..."
   - Include: Event details, QR code (if confirmed)

3. **Registration Rejected** (to user)
   - Subject: "Registration Status - [Event Name]"
   - Body: "Unfortunately, we couldn't approve your registration at this time."

4. **New Registration** (to admin - optional)
   - Subject: "New Registration Pending Approval"
   - Body: "[User] has registered for [Event]. Please review."

---

## Benefits of This Workflow

### For Admins:
✅ **Full Control**: Review every registration before approval
✅ **Prevent No-Shows**: Only approve serious attendees
✅ **Manage Capacity**: Approve up to exact capacity
✅ **Quality Control**: Check registrations for completeness
✅ **Professional Info**: See company, designation before approving
✅ **Batch Process**: Approve multiple registrations at once
✅ **Clear Workflow**: Pending → Review → Approve → Assign Hotel

### For Users:
✅ **Clear Status**: Know registration is being reviewed
✅ **Email Updates**: Get notified when approved/rejected
✅ **No Confusion**: Can't see hotel until approved
✅ **Professional**: Formal approval process

---

## Alternative Approach: Auto-Approve with Capacity Check

If you want automatic approval for most cases:

### Hybrid Approach:

```typescript
// In registration API
const availableSeats = event.capacity - confirmedCount;

const status = event.requireApproval
  ? 'PENDING'                    // Manual approval required
  : availableSeats > 0
    ? 'CONFIRMED'                // Auto-approve if seats available
    : 'WAITLISTED';              // Auto-waitlist if full

const registration = await prisma.registration.create({
  data: {
    userId: user.id,
    eventId: event.id,
    status,
  },
});
```

Add `requireApproval` boolean field to Event model:
- **true**: All registrations go to PENDING (manual approval)
- **false**: Auto-approve if seats available

---

## Testing Checklist

### 1. Test Pending Registration
- [ ] User registers for event
- [ ] Registration status is PENDING
- [ ] User sees "Pending approval" message
- [ ] Registration appears in admin approval page

### 2. Test Approval
- [ ] Admin sees pending registration
- [ ] Admin clicks "Approve"
- [ ] Status changes to CONFIRMED
- [ ] Registration disappears from pending list
- [ ] User can now be assigned hotel

### 3. Test Rejection
- [ ] Admin clicks "Reject"
- [ ] Confirmation dialog appears
- [ ] Admin confirms rejection
- [ ] Status changes to CANCELLED
- [ ] Registration disappears from pending list

### 4. Test Hotel Assignment
- [ ] Admin goes to Hotel Assignments page
- [ ] Only CONFIRMED users appear
- [ ] PENDING users don't appear
- [ ] CANCELLED users don't appear
- [ ] Admin can assign hotels to CONFIRMED users

### 5. Test User View
- [ ] User with PENDING registration cannot see hotel
- [ ] User with CONFIRMED registration (after approval) can be assigned hotel
- [ ] User with hotel assignment sees it in profile

---

## Summary

### New Workflow:

1. ✅ User registers → Status: **PENDING**
2. ✅ Admin reviews in **"Approve Registrations"** page
3. ✅ Admin approves → Status: **CONFIRMED** or **WAITLISTED**
4. ✅ Admin rejects → Status: **CANCELLED**
5. ✅ Admin assigns hotels to **CONFIRMED** users only
6. ✅ User views hotel assignment in profile

### Admin Has Full Control:
- ✅ Review all registrations before confirming
- ✅ Check user details and professional info
- ✅ Approve or reject individually
- ✅ Only assign hotels to approved users
- ✅ Manage event capacity precisely

---

**This gives you complete control over who attends your events and who gets hotel accommodations!** 🎉

