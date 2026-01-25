# NexGeen

A comprehensive tech recruitment and training platform combining self-paced and instructor-led programs with a candidate database.

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **PostgreSQL** - Local installation or cloud service (Supabase, Neon, Railway)
- **Stripe Account** - For payment processing ([Get started free](https://stripe.com))
- **cal.com Account** - For consultation booking

### Installation

1. **Run the initialization script**
   ```bash
   ./init.sh
   ```

2. **Configure environment variables**
   Edit `.env` with your credentials

3. **Run database migrations**
   ```bash
   pnpm db:push
   ```

4. **Start the development server**
   ```bash
   pnpm dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📚 Tech Stack

### Frontend
- **Next.js 15.6** (App Router) with React 19
- **TypeScript** for type safety
- **Tailwind CSS v4** for styling
- **shadcn/ui** component library
- **Framer Motion** for animations

### Backend
- **Next.js API Routes** and **Server Actions**
- **Drizzle ORM** with PostgreSQL
- **Custom JWT authentication** (jose + bcryptjs)
- **Stripe** for payments
- **Local file storage** for uploads

## 🎯 Core Features

### For Students
- Browse and purchase self-paced programs
- Apply for instructor-led programs
- Track learning progress
- Earn certificates upon completion
- Create candidate profile with resume
- Book mentorship consultations

### For Admins
- Manage programs, courses, and lessons
- Create and manage cohorts
- Review student applications
- View analytics and reports
- Manage consultations

### For Employers/Public
- Browse candidate profiles (anonymized)
- Book free consultations via cal.com
- View programs and pricing
- Contact for inquiries

## 🗄️ Database Schema

### Core Tables
- `users` - User accounts and authentication
- `programs` - Training programs
- `courses` - Program courses
- `lessons` - Course lessons
- `enrollments` - Student enrollments
- `candidate_profiles` - Candidate profiles
- `consultations` - Consultation bookings
- `cohorts` - Instructor-led cohorts
- `applications` - Cohort applications

## 🧪 Testing

The platform has **303 automated features** covering all functionality across 20 test categories:
- Security & Access Control
- Navigation Integrity
- Real Data Verification
- Workflow Completeness
- Error Handling
- UI-Backend Integration
- State & Persistence
- Responsive & Layout
- Accessibility
- Performance
- And more...

## 📝 Available Scripts

```bash
# Development
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server
pnpm lint             # Run ESLint

# Database
pnpm db:push          # Push schema changes to database
pnpm db:studio        # Open Drizzle Studio (database GUI)
pnpm db:generate      # Generate migration files
```

## 🎨 Design System

### Colors
- **Primary**: Navy (#001A33)
- **Secondary**: Electric Yellow (#F8FF00)
- **Accents**: Cyan (#00E5FF), Magenta (#FF00FF)

### Typography
- **Headings**: Outfit (weight 700)
- **Body**: Inter (weight 400)

---

**Built with ❤️ using Next.js, TypeScript, and modern web technologies.**
