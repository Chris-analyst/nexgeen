# Course Creation & Enrollment Flow

## 📋 Overview
This document outlines the hybrid approach for course creation and individual course enrollment flow.

---

## 🎯 Part 1: Admin - Course Creation

### Option A: Quick Course (Standalone)
**Route:** `/admin/courses/new`

**Steps:**
1. **Basic Information**
   - Course Title
   - Description
   - Level (Beginner/Intermediate/Advanced)
   - Category (CAD/FEA/Design/Programming/Management)
   - Language
   - Individual Course Price
   - Has Certificate (yes/no)

2. **Program Assignment**
   - Option 1: Select existing program
   - Option 2: Create new "Standalone Program" (auto-generated)
   - Option 3: Create new custom program

3. **Content Structure** (Optional Modules)
   - Add Module (optional organization layer)
     - Module Title
     - Module Description
   - Add Lessons
     - Lesson can go in a module OR directly in course
     - Title, Content, Video URL, Duration

4. **Additional Settings**
   - Prerequisites (other courses or requirements)
   - Learning Outcomes
   - Published/Draft status

### Option B: Program Builder
**Route:** `/admin/programs/[id]/curriculum/builder`

**Existing flow** - Add courses within program context

---

## 🛒 Part 2: Course Enrollment Flow

### User Flow:
```
User clicks "Buy Course"
        ↓
Add to Cart (Session)
        ↓
Show Savings Notification
"💰 Save X% with full program!"
        ↓
User Choice:
├─ Continue with single course → Stripe → Course Enrollment
└─ Switch to program → Program enrollment flow
```

### API Endpoints:

**1. Prepare Course Enrollment**
```
POST /api/courses/[id]/enroll
```
- Returns:
  - Course details (title, price)
  - Program details (title, price, discount)
  - Savings calculation
  - Checkout URL

**2. Checkout (Stripe)**
```
POST /api/checkout/course/[id]
```
- Creates Stripe checkout session
- Returns Stripe checkout URL
- Metadata: courseId, userId, purchaseType: "course"

**3. Webhook Handler**
```
POST /api/webhooks/stripe
```
- Handles course_enrollment session type
- Creates courseEnrollment record
- Grants access to purchased course only

---

## 📊 Database Schema

### Courses Table:
```sql
courses (
  id UUID PRIMARY KEY,
  programId UUID REFERENCES programs(id),
  title VARCHAR(255),
  description TEXT,
  price DECIMAL(10,2), -- Individual course price
  level ENUM,
  category ENUM,
  ...
)
```

### Course Enrollments Table:
```sql
courseEnrollments (
  id UUID PRIMARY KEY,
  userId UUID REFERENCES users(id),
  courseId UUID REFERENCES courses(id),
  stripePaymentIntentId VARCHAR,
  enrolledAt TIMESTAMP,
  completedAt TIMESTAMP,
  progressPercentage INTEGER DEFAULT 0
)
```

---

## 🎨 UI Components

### 1. Course Card
- Shows: Course title, description, price, lessons, duration
- Buttons:
  - **"More Details"** → Opens modal
  - **❤️ Wishlist** → Save course

### 2. Course Modal
- Full course details
- Curriculum (modules + lessons)
- **3 Action Buttons:**
  1. **"Buy This Course"** (Green) - Individual purchase
  2. **"Get Full Program"** (Navy) - Program purchase
  3. **"Wishlist"** (Gray/Red) - Save

### 3. Savings Notification
```
┌─────────────────────────────────┐
│ 💰 Save X% with full program!   │
│ Get all X lessons for $XX       │
│ instead of $XX.                 │
│                                 │
│ [View Full Program →]           │
│                          [X]    │
└─────────────────────────────────┘
```
- Yellow background
- Auto-hides after 5 seconds
- Closable with X button
- Links to program page

---

## ✅ Implementation Checklist

### Backend:
- [x] `/api/courses/[id]/enroll` - Prepare enrollment
- [ ] `/api/checkout/course/[id]` - Stripe checkout
- [ ] Update webhook handler for course enrollments
- [ ] Course enrollment access control middleware

### Frontend:
- [x] Course modal "Buy Course" button
- [x] Savings notification component
- [ ] Cart page (show course vs program comparison)
- [ ] Course enrollment success page

### Admin:
- [ ] Course creation page (`/admin/courses/new`)
- [ ] Course editing page (`/admin/courses/[id]/edit`)
- [ ] Course management page (list all courses)
- [ ] Module/Lesson builder (easy drag-drop)

---

## 🚀 Next Steps

1. **Create Admin Course Pages**
   - List all courses with filters
   - Create new course form
   - Edit course form

2. **Implement Stripe Checkout**
   - Course checkout session
   - Webhook handling
   - Success/failure pages

3. **Access Control**
   - Course enrollment verification
   - Lesson access middleware
   - Progress tracking

4. **Admin Dashboard Enhancements**
   - Course analytics
   - Enrollment reports
   - Revenue tracking (course vs program)
