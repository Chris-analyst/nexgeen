# Mechanical Engineering Recruitment & Training Platform

## Project Overview

Build a comprehensive platform combining:
- **Recruitment**: Candidate database (Toptal-style cards) + Job board
- **Training**: Course delivery with **both self-paced AND instructor-led programs**
- **Monetization**: Program selling via Stripe

## Tech Stack

- **Framework**: Next.js 16 with App Router, React 19, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: BetterAuth with Google OAuth only (no email/password)
- **UI**: shadcn/ui with Tailwind CSS v4
- **Styling**: Custom brand colors (Navy, Electric Yellow, Cyan, Magenta)
- **Fonts**: Outfit (headings, weight 700) + Inter (body, weight 400)
- **Animations**: Framer Motion
- **Payment**: Stripe for program selling
- **AI**: OpenRouter integration (optional/advanced features)

## Brand Colors

- Navy: `#001A33`
- Electric Yellow: `#F8FF00`
- Cyan: `#00E5FF`
- Magenta: `#FF00FF`

## User Roles

- **Student**: Access to training portal, enroll in programs/courses
- **Instructor**: Manage cohorts, lead sessions, moderate discussions
- **Admin**: Full platform management
- **Employer**: Browse candidates, post jobs, contact for hiring

## Critical Feature: Self-Paced vs Instructor-Led

| Feature | Self-Paced | Instructor-Led |
|---------|-----------|----------------|
| Enrollment | Anytime | Cohort-based (fixed start) |
| Access | Immediate | Starts on cohort date |
| Support | Async community | Live sessions + dedicated instructor |
| Price | Lower | Premium |
| Progress | Student-driven | Structured timeline |
| Certificate | Auto on completion | Instructor-approved |

## Acceptance Criteria

### Phase 1: Foundation ✅
- [x] 25 new database tables created
- [x] Brand colors configured in Tailwind v4
- [x] Fonts (Outfit + Inter) added
- [x] BetterAuth with Google OAuth configured
- [x] Role field added to user table
- [x] Role-based hooks created
- [x] Seed data created
- [x] Database migration generated

### Phase 2: Landing Page
- [ ] Hero section with dual CTAs (Employers & Students)
- [ ] Services overview (Staffing, Training, Consultation)
- [ ] Featured candidates teaser (masked data)
- [ ] Testimonials carousel
- [ ] Bottom CTA section
- [ ] Framer Motion animations (fade-in, slide-up)
- [ ] Responsive design (mobile, tablet, desktop)

### Phase 3: Authentication & Roles
- [ ] Google OAuth login working
- [ ] Role-based middleware implemented
- [ ] Protected route groups: (training), (instructor), (admin)
- [ ] Role assignment working

### Phase 4: Employer Hub (Recruitment)
- [ ] Toptal-style candidate cards (25% avatar/CTA, 75% details)
- [ ] Candidate grid with search/filters
- [ ] Filter by specialization, experience, skills
- [ ] Data masking: hide email, phone, salary for public view
- [ ] Candidate modal with full profile
- [ ] Employer contact form (lead capture)
- [ ] Cal.com booking modal integration

### Phase 5: Job Board
- [ ] Job cards with key details
- [ ] Job detail pages
- [ ] Job application form
- [ ] Job filters (specialization, employment type, location)
- [ ] Resume upload for applicants

### Phase 6: Training Portal (Self-Paced)
- [ ] Course catalog with pricing
- [ ] Course detail pages
- [ ] Free lesson preview (first N lessons accessible)
- [ ] Video player (YouTube/Vimeo embed)
- [ ] Written content display (markdown)
- [ ] Downloadable materials (PDF, CSV)
- [ ] Lesson sidebar navigation
- [ ] Progress tracker
- [ ] Student dashboard

### Phase 7: Program Selling (Monetization)
- [ ] Program catalog (self-paced + instructor-led)
- [ ] Program detail pages with course list
- [ ] Delivery mode badges (Self-Paced / Instructor-Led)
- [ ] Cohort cards with start dates
- [ ] Stripe checkout integration
- [ ] Access control logic (5-tier priority)
- [ ] Auto-enrollment after payment
- [ ] Badge system for completion
- [ ] Certificate generator

### Phase 8: Instructor Dashboard
- [ ] Instructor dashboard with cohort overview
- [ ] Student list per cohort
- [ ] Session manager (create/edit live sessions)
- [ ] Discussion moderator
- [ ] Grade book (view student progress)
- [ ] Announcement composer

### Phase 9: Admin Panel
- [ ] Admin dashboard with analytics
- [ ] Candidate manager
- [ ] Lead manager
- [ ] Course editor
- [ ] Program builder (bundle courses)
- [ ] Cohort manager
- [ ] User manager (assign roles)
- [ ] Payment manager

### Phase 10: Community Features
- [ ] Discussion board per cohort
- [ ] Thread view with replies
- [ ] Announcement list
- [ ] Live session player/recording viewer

## Environment Variables

```env
# Database
POSTGRES_URL=postgresql://user:password@localhost:5432/db_name

# Better Auth
BETTER_AUTH_SECRET=32-char-random-string

# Google OAuth (Required - only auth method)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# OpenRouter AI (for AI features - optional)
OPENROUTER_API_KEY=sk-or-v1-your-key
OPENROUTER_MODEL=openai/gpt-5-mini

# Stripe (Required for program selling)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Cal.com (optional - for booking)
CAL_COM_LINK=https://cal.com/your-username/consultation

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# File Storage (optional)
BLOB_READ_WRITE_TOKEN=
```

## Key Principles

1. **Google OAuth Only**: No email/password login
2. **Role-Based Access**: Strict middleware enforcement
3. **Data Masking**: Candidate data hidden until authorized
4. **Video Hosting**: YouTube/Vimeo embed (no file uploads)
5. **In-App Notifications**: No email service required
6. **Stripe Checkout**: Use hosted checkout, no custom forms
7. **Responsive Design**: Mobile-first approach
8. **Dark Mode**: Support light/dark themes
9. **TypeScript**: Strict typing throughout
10. **SEO Optimized**: Proper metadata and structured data
