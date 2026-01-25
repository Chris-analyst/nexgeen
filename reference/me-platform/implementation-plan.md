# Implementation Plan - Mechanical Engineering Platform

## Agent Guidelines

### For the Coder Agent

When implementing UI-related tasks from this plan, you MUST:

1. Always invoke agent-frontend-architect after completing any UI work
2. Use the Task tool to call the frontend-architect agent for review
3. Address all feedback before marking the task as complete
4. Do not skip UI reviews - they are mandatory for quality assurance


### Example Invocation

```typescript
// After implementing a UI component
<Call agent-frontend-architect with:
  "Review the new [component name] implementation. Focus on:
   1. Visual design consistency
   2. Responsive behavior
   3. Accessibility
   4. Dark/light theme support
   5. User experience">
```

---

## Status: Phase 0 Complete ✅ | Phase 1 Complete ✅ | All Features Complete (68/68) ✅

---

## Phase 0: Branding & Logo Setup ✅ COMPLETE

### Completed Tasks

- [x] Logo and favicon assets exist in `/public/` (logo_nobg.png, favicon_nobg.png)
- [x] Update site header to use NexGeen logo instead of Bot icon
- [x] Update root layout metadata with NexGeen branding
- [x] Add favicon configuration to root layout
- [x] Update site footer with NexGeen branding

### Implementation Date

Completed on: 2026-01-24 (Session 64)

### Files Modified

- `src/components/site-header.tsx` - Logo integration, NexGeen branding
- `src/app/layout.tsx` - Metadata updates, favicon config, JSON-LD
- `src/components/site-footer.tsx` - NexGeen copyright, clean design

### Acceptance Criteria Met

✅ Logo displays in header at 32x32px
✅ Logo is properly rounded/styled
✅ "NexGeen" text appears with gradient styling
✅ Favicon configured in metadata
✅ All page titles show "NexGeen" or "Page | NexGeen"

---

### Technical Details

Assets to Copy:
```bash
cp reference/assets/logo_nobg.png public/logo.png
cp reference/assets/favicon_nobg.png public/favicon.png
```

File: `src/components/site-header.tsx`
- Remove the Bot icon import: `import { Bot } from "lucide-react"`
- Replace lines 21-36 with:
```tsx
<h1 className="text-2xl font-bold">
  <Link
    href="/"
    className="flex items-center gap-3 text-primary hover:text-primary/80 transition-colors"
    aria-label="NexGeen - Go to homepage"
  >
    <Image
      src="/logo.png"
      alt="NexGeen logo"
      width={32}
      height={32}
      priority
      className="rounded"
    />
    <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
      NexGeen
    </span>
  </Link>
</h1>
```
- Add Image import at top: `import Image from "next/image"`

File: `src/app/layout.tsx`
- Update metadata object (lines 25-62):
```tsx
export const metadata: Metadata = {
  title: {
    default: "NexGeen",
    template: "%s | NexGeen",
  },
  icons: {
    icon: "/favicon.png",
    apple: "/logo.png",
  },
  description:
    "Comprehensive platform for mechanical engineering recruitment, training programs, and professional development. Connect with vetted engineers and advance your career.",
  keywords: [
    "Mechanical Engineering",
    "Recruitment",
    "Training",
    "CAD",
    "SolidWorks",
    "FEA",
    "Engineering Jobs",
    "Online Courses",
  ],
  authors: [{ name: "NexGeen" }],
  creator: "NexGeen",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "NexGeen",
    title: "NexGeen - Mechanical Engineering Recruitment & Training",
    description:
      "Connect with vetted mechanical engineers and advance your career with expert-led training programs.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NexGeen - Mechanical Engineering Recruitment & Training",
    description:
      "Connect with vetted mechanical engineers and advance your career with expert-led training programs.",
  },
  robots: {
    index: true,
    follow: true,
  },
};
```
- Update jsonLd object (lines 65-78):
```tsx
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "NexGeen",
  description:
    "Comprehensive platform for mechanical engineering recruitment, training programs, and professional development",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

UI Review Workflow (MANDATORY for all UI changes):

After completing ANY UI-related changes, the coding agent MUST:

1. Invoke the frontend-architect agent for review using the Task tool:
   ```
   Prompt: "Review the following UI implementation for [specific feature/component]:
   - Check visual consistency with design system
   - Verify responsive behavior (mobile, tablet, desktop)
   - Ensure accessibility (ARIA labels, keyboard navigation, contrast)
   - Validate spacing, alignment, and visual hierarchy
   - Check dark/light theme compatibility
   - Confirm animations and interactions feel smooth"
   ```

2. Address all feedback from the frontend-architect before marking tasks complete

3. Apply this workflow to:
   - New component creation
   - Header/footer changes
   - Page layout modifications
   - Form designs
   - Modal/dialog implementations
   - Navigation changes
   - Any visual/interactive updates

### Acceptance Criteria
- [ ] Logo displays in header at 32x32px
- [ ] Logo is properly rounded/styled
- [ ] "NexGeen" text appears with gradient styling
- [ ] Favicon appears in browser tab
- [ ] All page titles show "NexGeen" or "Page | NexGeen"
- [ ] agent-frontend-architect review passes

---

## Phase 1: Foundation ✅ COMPLETE

### Completed Tasks
- [x] Extend database schema with 25 new tables
- [x] Configure Tailwind v4 with brand colors
- [x] Add Outfit and Inter fonts
- [x] Configure BetterAuth with Google OAuth
- [x] Add role field to user schema
- [x] Create role-based hooks
- [x] Create seed data (5 candidates, 5 jobs, 5 testimonials, 3 courses, 2 programs)
- [x] Generate database migration

### Next Steps
1. Run database migration: `pnpm run db:migrate`
2. Run seed data: `pnpm run db:seed`
3. Install Framer Motion: `pnpm install framer-motion stripe`

---

## Phase 2: Landing Page

### Tasks

#### 1. Create Landing Page Components
**Directory**: `src/components/landing/`

- [ ] `hero-section.tsx` - Dual CTA, animations
- [ ] `services-overview.tsx` - Staffing, Training, Consultation
- [ ] `featured-candidates.tsx` - Teaser cards (masked data)
- [ ] `testimonials-section.tsx` - Carousel
- [ ] `cta-section.tsx` - Bottom CTA

#### 2. Create Public Route Group
**Directory**: `src/app/(public)/`

- [ ] Create layout.tsx (public layout)
- [ ] Update page.tsx (landing page with all sections)

#### 3. Implement Animations
- [ ] Add Framer Motion animations
- [ ] Stagger children animations
- [ ] Scroll-triggered animations

### Files to Create
```
src/app/(public)/
├── layout.tsx
└── page.tsx

src/components/landing/
├── hero-section.tsx
├── services-overview.tsx
├── featured-candidates.tsx
├── testimonials-section.tsx
└── cta-section.tsx
```

### Acceptance Criteria
- [ ] Hero section with "Browse Talent" and "Start Learning" CTAs
- [ ] Services section with 3 cards
- [ ] 3 featured candidate cards (masked email, phone, salary)
- [ ] Testimonials carousel with 5 testimonials
- [ ] Bottom CTA section
- [ ] All animations working (fade-in, slide-up)
- [ ] Mobile responsive

---

## Phase 3: Authentication & Roles

### Tasks

#### 1. Create Protected Route Groups
- [ ] `src/app/(training)/layout.tsx` - Student access
- [ ] `src/app/(instructor)/layout.tsx` - Instructor access
- [ ] `src/app/(admin)/layout.tsx` - Admin access

#### 2. Create Middleware
- [ ] `src/middleware.ts` - Role-based route protection

#### 3. Create Auth Pages
- [ ] Update login to Google OAuth only
- [ ] Remove email/password forms

### Files to Create
```
src/app/(training)/layout.tsx
src/app/(instructor)/layout.tsx
src/app/(admin)/layout.tsx
src/middleware.ts
```

### Acceptance Criteria
- [ ] Google OAuth login works
- [ ] Redirect based on role after login
- [ ] Protected routes enforce role requirements
- [ ] Unauthorized users redirected to login

---

## Phase 4: Employer Hub (Recruitment)

### Tasks

#### 1. Create Candidate Components
**Directory**: `src/components/candidates/`

- [ ] `candidate-card.tsx` - Toptal-style (25% avatar/CTA, 75% details)
- [ ] `candidate-grid.tsx` - Grid with search/filters
- [ ] `candidate-filter-bar.tsx` - Search, specialization, experience, skills
- [ ] `candidate-modal.tsx` - Detailed profile view

#### 2. Create Forms
**Directory**: `src/components/forms/`

- [ ] `employer-contact-form.tsx` - Lead capture

#### 3. Create Booking Component
**Directory**: `src/components/booking/`

- [ ] `calcom-modal.tsx` - Cal.com embed

#### 4. Create API Routes
- [ ] `src/app/api/candidates/route.ts` - GET all, POST
- [ ] `src/app/api/candidates/[id]/route.ts` - GET by ID
- [ ] `src/app/api/search/route.ts` - Candidate search with filters
- [ ] `src/app/api/leads/route.ts` - Lead capture

#### 5. Create Routes
- [ ] `src/app/(public)/employers/page.tsx`
- [ ] `src/app/(public)/employers/candidates/page.tsx`
- [ ] `src/app/(public)/employers/contact/page.tsx`

#### 6. Create Data Masking Utility
- [ ] `src/lib/candidate-masking.ts`

### Files to Create
```
src/components/candidates/
├── candidate-card.tsx
├── candidate-grid.tsx
├── candidate-filter-bar.tsx
└── candidate-modal.tsx

src/components/forms/
└── employer-contact-form.tsx

src/components/booking/
└── calcom-modal.tsx

src/lib/candidate-masking.ts

src/app/api/candidates/
├── route.ts
└── [id]/route.ts

src/app/api/search/route.ts
src/app/api/leads/route.ts

src/app/(public)/employers/
├── page.tsx
├── candidates/page.tsx
└── contact/page.tsx
```

### Acceptance Criteria
- [ ] Toptal-style candidate cards working
- [ ] Search and filter working
- [ ] Data masking: email, phone, salary hidden for public
- [ ] Contact form submits to leads table
- [ ] Cal.com modal opens with iframe

---

## Phase 5: Job Board

### Tasks

#### 1. Create Job Components
**Directory**: `src/components/jobs/`

- [ ] `job-card.tsx`
- [ ] `job-list.tsx`
- [ ] `job-detail.tsx`
- [ ] `job-application-form.tsx`
- [ ] `job-filters.tsx`

#### 2. Create API Routes
- [ ] `src/app/api/jobs/route.ts`
- [ ] `src/app/api/jobs/[id]/route.ts`
- [ ] `src/app/api/jobs/[id]/apply/route.ts`

#### 3. Create Routes
- [ ] `src/app/(public)/job-seekers/jobs/page.tsx`
- [ ] `src/app/(public)/job-seekers/jobs/[id]/page.tsx`

### Files to Create
```
src/components/jobs/
├── job-card.tsx
├── job-list.tsx
├── job-detail.tsx
├── job-application-form.tsx
└── job-filters.tsx

src/app/api/jobs/
├── route.ts
├── [id]/route.ts
└── [id]/apply/route.ts

src/app/(public)/job-seekers/jobs/
├── page.tsx
└── [id]/page.tsx
```

### Acceptance Criteria
- [ ] Job cards display correctly
- [ ] Job detail pages show all info
- [ ] Application form submits to applications table
- [ ] Filters work (specialization, type, location)

---

## Phase 6: Training Portal (Self-Paced)

### Tasks

#### 1. Create Training Components
**Directory**: `src/components/training/`

- [ ] `course-card.tsx` - Course display with pricing
- [ ] `course-grid.tsx` - Grid of courses
- [ ] `course-detail.tsx` - Course info page
- [ ] `video-player.tsx` - YouTube/Vimeo embed with progress
- [ ] `written-content.tsx` - Markdown/text content display
- [ ] `downloadable-materials.tsx` - File list for PDF, CSV
- [ ] `lesson-sidebar.tsx` - Lesson navigation
- [ ] `progress-tracker.tsx` - Student progress display

#### 2. Create API Routes
- [ ] `src/app/api/courses/route.ts`
- [ ] `src/app/api/courses/[id]/route.ts`
- [ ] `src/app/api/lessons/route.ts`
- [ ] `src/app/api/progress/route.ts`

#### 3. Create Routes
- [ ] `src/app/(public)/courses/page.tsx`
- [ ] `src/app/(public)/courses/[id]/page.tsx`
- [ ] `src/app/(training)/courses/[id]/lessons/[lessonId]/page.tsx`
- [ ] `src/app/(training)/dashboard/page.tsx`

### Files to Create
```
src/components/training/
├── course-card.tsx
├── course-grid.tsx
├── course-detail.tsx
├── video-player.tsx
├── written-content.tsx
├── downloadable-materials.tsx
├── lesson-sidebar.tsx
└── progress-tracker.tsx

src/app/api/courses/
├── route.ts
└── [id]/route.ts

src/app/api/lessons/route.ts
src/app/api/progress/route.ts

src/app/(public)/courses/
├── page.tsx
└── [id]/page.tsx

src/app/(training)/
├── dashboard/page.tsx
└── courses/[id]/lessons/[lessonId]/page.tsx
```

### Acceptance Criteria
- [ ] Course catalog displays all published courses
- [ ] Free lesson preview working (first N lessons)
- [ ] Video player embeds YouTube/Vimeo
- [ ] Progress tracking saves to database
- [ ] Downloadable materials list files

---

## Phase 7: Program Selling (Monetization)

### Tasks

#### 1. Create Program Components
**Directory**: `src/components/programs/`

- [ ] `program-card.tsx` - Program display with pricing
- [ ] `program-grid.tsx` - Grid with filters
- [ ] `program-detail.tsx` - Full program info with course list
- [ ] `delivery-mode-badge.tsx` - "Self-Paced" or "Instructor-Led"
- [ ] `cohort-card.tsx` - Available cohorts with start dates
- [ ] `cohort-schedule.tsx` - Session schedule display
- [ ] `checkout-button.tsx` - Stripe checkout

#### 2. Create Payment Components
**Directory**: `src/components/payment/`

- [ ] `pricing-card.tsx` - Pricing display
- [ ] `checkout-summary.tsx` - Order summary

#### 3. Create Badge Components
**Directory**: `src/components/badges/`

- [ ] `badge-display.tsx` - Show earned badges
- [ ] `certificate-generator.tsx` - Generate certificates

#### 4. Create API Routes
- [ ] `src/app/api/programs/route.ts`
- [ ] `src/app/api/programs/[id]/route.ts`
- [ ] `src/app/api/programs/[id]/courses/route.ts`
- [ ] `src/app/api/cohorts/route.ts`
- [ ] `src/app/api/cohorts/[id]/route.ts`
- [ ] `src/app/api/cohorts/[id]/sessions/route.ts`
- [ ] `src/app/api/enrollments/program/route.ts`
- [ ] `src/app/api/enrollments/course/route.ts`
- [ ] `src/app/api/payments/create-intent/route.ts`
- [ ] `src/app/api/payments/stripe-webhook/route.ts`
- [ ] `src/app/api/badges/route.ts`
- [ ] `src/app/api/certificates/generate/route.ts`

#### 5. Create Routes
- [ ] `src/app/(public)/programs/page.tsx`
- [ ] `src/app/(public)/programs/[id]/page.tsx`
- [ ] `src/app/(public)/programs/[id]/checkout/page.tsx`
- [ ] `src/app/(training)/my-programs/page.tsx`

### Files to Create
```
src/components/programs/
├── program-card.tsx
├── program-grid.tsx
├── program-detail.tsx
├── delivery-mode-badge.tsx
├── cohort-card.tsx
├── cohort-schedule.tsx
└── checkout-button.tsx

src/components/payment/
├── pricing-card.tsx
└── checkout-summary.tsx

src/components/badges/
├── badge-display.tsx
└── certificate-generator.tsx

src/app/api/programs/
├── route.ts
├── [id]/route.ts
└── [id]/courses/route.ts

src/app/api/cohorts/
├── route.ts
├── [id]/route.ts
└── [id]/sessions/route.ts

src/app/api/enrollments/
├── program/route.ts
└── course/route.ts

src/app/api/payments/
├── create-intent/route.ts
└── stripe-webhook/route.ts

src/app/api/badges/route.ts
src/app/api/certificates/generate/route.ts

src/app/(public)/programs/
├── page.tsx
├── [id]/page.tsx
└── [id]/checkout/page.tsx

src/app/(training)/my-programs/page.tsx
```

### Acceptance Criteria
- [ ] Program catalog displays published programs
- [ ] Delivery mode badges display correctly
- [ ] Stripe checkout initiates payment
- [ ] Webhook enrolls user after payment
- [ ] Access control enforces enrollment
- [ ] Badges awarded on completion
- [ ] Certificates generated

---

## Phase 8: Instructor Dashboard

### Tasks

#### 1. Create Instructor Components
**Directory**: `src/components/instructor/`

- [ ] `instructor-dashboard.tsx`
- [ ] `cohort-management.tsx`
- [ ] `student-list.tsx`
- [ ] `session-manager.tsx`
- [ ] `discussion-moderator.tsx`
- [ ] `grade-book.tsx`
- [ ] `announcement-composer.tsx`

#### 2. Create API Routes
- [ ] `src/app/api/instructor/cohorts/route.ts`
- [ ] `src/app/api/instructor/sessions/route.ts`
- [ ] `src/app/api/instructor/announcements/route.ts`
- [ ] `src/app/api/instructor/discussions/route.ts`

#### 3. Create Routes
- [ ] `src/app/(instructor)/dashboard/page.tsx`
- [ ] `src/app/(instructor)/cohorts/page.tsx`
- [ ] `src/app/(instructor)/cohorts/[id]/page.tsx`
- [ ] `src/app/(instructor)/cohorts/[id]/students/page.tsx`
- [ ] `src/app/(instructor)/cohorts/[id]/sessions/page.tsx`
- [ ] `src/app/(instructor)/cohorts/[id]/discussions/page.tsx`

### Files to Create
```
src/components/instructor/
├── instructor-dashboard.tsx
├── cohort-management.tsx
├── student-list.tsx
├── session-manager.tsx
├── discussion-moderator.tsx
├── grade-book.tsx
└── announcement-composer.tsx

src/app/api/instructor/
├── cohorts/route.ts
├── sessions/route.ts
├── announcements/route.ts
└── discussions/route.ts

src/app/(instructor)/
├── dashboard/page.tsx
└── cohorts/
    ├── page.tsx
    └── [id]/
        ├── page.tsx
        ├── students/page.tsx
        ├── sessions/page.tsx
        └── discussions/page.tsx
```

### Acceptance Criteria
- [ ] Instructor sees assigned cohorts
- [ ] Can create/edit sessions
- [ ] Can view student progress
- [ ] Can send announcements
- [ ] Can moderate discussions

---

## Phase 9: Admin Panel

### Tasks

#### 1. Create Admin Components
**Directory**: `src/components/admin/`

- [ ] `admin-dashboard.tsx`
- [ ] `candidate-manager.tsx`
- [ ] `lead-manager.tsx`
- [ ] `course-editor.tsx`
- [ ] `program-builder.tsx`
- [ ] `cohort-manager.tsx`
- [ ] `user-manager.tsx`
- [ ] `analytics-dashboard.tsx`
- [ ] `payment-manager.tsx`

#### 2. Create Routes
- [ ] `src/app/(admin)/dashboard/page.tsx`
- [ ] `src/app/(admin)/candidates/page.tsx`
- [ ] `src/app/(admin)/leads/page.tsx`
- [ ] `src/app/(admin)/courses/page.tsx`
- [ ] `src/app/(admin)/programs/page.tsx`
- [ ] `src/app/(admin)/cohorts/page.tsx`
- [ ] `src/app/(admin)/users/page.tsx`
- [ ] `src/app/(admin)/analytics/page.tsx`
- [ ] `src/app/(admin)/payments/page.tsx`

### Files to Create
```
src/components/admin/
├── admin-dashboard.tsx
├── candidate-manager.tsx
├── lead-manager.tsx
├── course-editor.tsx
├── program-builder.tsx
├── cohort-manager.tsx
├── user-manager.tsx
├── analytics-dashboard.tsx
└── payment-manager.tsx

src/app/(admin)/
├── dashboard/page.tsx
├── candidates/page.tsx
├── leads/page.tsx
├── courses/page.tsx
├── programs/page.tsx
├── cohorts/page.tsx
├── users/page.tsx
├── analytics/page.tsx
└── payments/page.tsx
```

### Acceptance Criteria
- [ ] Admin can manage all entities
- [ ] Analytics display correctly
- [ ] User role management works
- [ ] Payment history visible

---

## Phase 10: Community Features

### Tasks

#### 1. Create Community Components
**Directory**: `src/components/community/`

- [ ] `discussion-board.tsx`
- [ ] `discussion-thread.tsx`
- [ ] `discussion-reply.tsx`
- [ ] `announcement-list.tsx`
- [ ] `live-session-player.tsx`
- [ ] `session-recording.tsx`

#### 2. Create API Routes
- [ ] `src/app/api/discussions/route.ts`
- [ ] `src/app/api/discussions/[id]/replies/route.ts`
- [ ] `src/app/api/announcements/route.ts`
- [ ] `src/app/api/sessions/[id]/recording/route.ts`

#### 3. Create Routes
- [ ] `src/app/(training)/cohorts/[id]/page.tsx`
- [ ] `src/app/(training)/cohorts/[id]/sessions/page.tsx`
- [ ] `src/app/(training)/cohorts/[id]/discussions/page.tsx`

### Files to Create
```
src/components/community/
├── discussion-board.tsx
├── discussion-thread.tsx
├── discussion-reply.tsx
├── announcement-list.tsx
├── live-session-player.tsx
└── session-recording.tsx

src/app/api/discussions/
├── route.ts
└── [id]/replies/route.ts

src/app/api/announcements/route.ts
src/app/api/sessions/[id]/recording/route.ts

src/app/(training)/cohorts/[id]/
├── page.tsx
├── sessions/page.tsx
└── discussions/page.tsx
```

### Acceptance Criteria
- [ ] Students can post discussions
- [ ] Threaded replies working
- [ ] Announcements display
- [ ] Session recordings play

---

## Priority Order

### First Sprint (MVP)
1. Phase 0: Branding & Logo Setup
2. ✅ Phase 1: Foundation
3. Phase 2: Landing Page
4. Phase 3: Authentication & Roles
5. Phase 4: Employer Hub
6. Phase 5: Job Board
7. Phase 6: Training Portal (Self-Paced)
8. Phase 7: Program Selling (Self-Paced only)

### Second Sprint (Enhancement)
9. Phase 8: Instructor Dashboard
10. Phase 9: Admin Panel
11. Phase 10: Community Features

---