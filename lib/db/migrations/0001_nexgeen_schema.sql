-- Drop old template tables
DROP TABLE IF EXISTS "activity_logs" CASCADE;
DROP TABLE IF EXISTS "invitations" CASCADE;
DROP TABLE IF EXISTS "team_members" CASCADE;
DROP TABLE IF EXISTS "teams" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;

-- Create enums
CREATE TYPE "user_role" AS ENUM ('admin', 'student', 'public');
CREATE TYPE "program_type" AS ENUM ('self_paced', 'instructor_led', 'both');
CREATE TYPE "enrollment_status" AS ENUM ('active', 'completed', 'cancelled');
CREATE TYPE "application_status" AS ENUM ('pending', 'approved', 'rejected', 'waitlisted');
CREATE TYPE "consultation_type" AS ENUM ('employer', 'student');
CREATE TYPE "consultation_status" AS ENUM ('pending', 'confirmed', 'completed', 'cancelled');
CREATE TYPE "order_status" AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE "employment_type" AS ENUM ('full_time', 'contract', 'freelance', 'open_to_all');
CREATE TYPE "availability_status" AS ENUM ('available', 'not_available', 'employed');
CREATE TYPE "visibility" AS ENUM ('public', 'private', 'employers_only');
CREATE TYPE "cohort_status" AS ENUM ('upcoming', 'active', 'completed');
CREATE TYPE "inquiry_status" AS ENUM ('new', 'contacted', 'resolved');

-- Create users table with UUID
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(100),
	"email" varchar(255) NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'public' NOT NULL,
	"avatar_url" varchar(500),
	"email_verified" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" ("email");
--> statement-breakpoint
CREATE INDEX "users_email_idx" ON "users" ("email");

-- Create programs table
CREATE TABLE "programs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"thumbnail_url" varchar(500),
	"self_paced_price" decimal(10,2) DEFAULT '0' NOT NULL,
	"instructor_led_price" decimal(10,2) DEFAULT '0' NOT NULL,
	"type" "program_type" DEFAULT 'self_paced' NOT NULL,
	"is_published" boolean DEFAULT false NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"whats_included" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "programs_title_idx" ON "programs" ("title");
--> statement-breakpoint
CREATE INDEX "programs_type_idx" ON "programs" ("type");
--> statement-breakpoint
CREATE INDEX "programs_published_idx" ON "programs" ("is_published");

-- Create courses table
CREATE TABLE "courses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"program_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"duration_minutes" integer DEFAULT '0' NOT NULL,
	"order_index" integer DEFAULT '0' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "courses_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE INDEX "courses_program_id_idx" ON "courses" ("program_id");
--> statement-breakpoint
CREATE INDEX "courses_order_idx" ON "courses" ("order_index");

-- Create lessons table
CREATE TABLE "lessons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"course_id" uuid NOT NULL,
	"title" varchar(255) NOT NULL,
	"content" text NOT NULL,
	"video_url" varchar(500),
	"duration_minutes" integer DEFAULT '0' NOT NULL,
	"order_index" integer DEFAULT '0' NOT NULL,
	"resources" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "lessons_course_id_courses_id_fk" FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE INDEX "lessons_course_id_idx" ON "lessons" ("course_id");
--> statement-breakpoint
CREATE INDEX "lessons_order_idx" ON "lessons" ("order_index");

-- Create cohorts table
CREATE TABLE "cohorts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"program_id" uuid NOT NULL,
	"name" varchar(255) NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"capacity" integer NOT NULL,
	"current_enrollment" integer DEFAULT '0' NOT NULL,
	"status" "cohort_status" DEFAULT 'upcoming' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "cohorts_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE INDEX "cohorts_program_id_idx" ON "cohorts" ("program_id");
--> statement-breakpoint
CREATE INDEX "cohorts_status_idx" ON "cohorts" ("status");

-- Create enrollments table
CREATE TABLE "enrollments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"program_id" uuid NOT NULL,
	"cohort_id" uuid,
	"status" "enrollment_status" DEFAULT 'active' NOT NULL,
	"progress_percentage" integer DEFAULT '0' NOT NULL,
	"enrolled_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp,
	CONSTRAINT "enrollments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "enrollments_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "enrollments_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "cohorts"("id") ON DELETE SET NULL ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_user_program_unique" ON "enrollments" ("user_id", "program_id");
--> statement-breakpoint
CREATE INDEX "enrollments_user_id_idx" ON "enrollments" ("user_id");
--> statement-breakpoint
CREATE INDEX "enrollments_program_id_idx" ON "enrollments" ("program_id");

-- Create lesson_progress table
CREATE TABLE "lesson_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"lesson_id" uuid NOT NULL,
	"is_completed" boolean DEFAULT false NOT NULL,
	"completed_at" timestamp,
	CONSTRAINT "lesson_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "lesson_progress_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "lessons"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE UNIQUE INDEX "lesson_progress_user_lesson_unique" ON "lesson_progress" ("user_id", "lesson_id");
--> statement-breakpoint
CREATE INDEX "lesson_progress_user_id_idx" ON "lesson_progress" ("user_id");
--> statement-breakpoint
CREATE INDEX "lesson_progress_lesson_id_idx" ON "lesson_progress" ("lesson_id");

-- Create candidate_profiles table
CREATE TABLE "candidate_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"resume_url" varchar(500),
	"phone" varchar(20),
	"location" varchar(255),
	"employment_type" "employment_type" DEFAULT 'open_to_all' NOT NULL,
	"availability_status" "availability_status" DEFAULT 'available' NOT NULL,
	"about" text,
	"skills" jsonb DEFAULT '[]' NOT NULL,
	"experience" jsonb DEFAULT '[]' NOT NULL,
	"education" jsonb DEFAULT '[]' NOT NULL,
	"portfolio_url" varchar(500),
	"github_url" varchar(500),
	"linkedin_url" varchar(500),
	"is_student" boolean DEFAULT false NOT NULL,
	"is_graduate" boolean DEFAULT false NOT NULL,
	"visibility" "visibility" DEFAULT 'public' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "candidate_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE UNIQUE INDEX "candidate_profiles_user_id_unique" ON "candidate_profiles" ("user_id");
--> statement-breakpoint
CREATE INDEX "candidate_profiles_location_idx" ON "candidate_profiles" ("location");
--> statement-breakpoint
CREATE INDEX "candidate_profiles_employment_type_idx" ON "candidate_profiles" ("employment_type");
--> statement-breakpoint
CREATE INDEX "candidate_profiles_availability_idx" ON "candidate_profiles" ("availability_status");

-- Create applications table
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"cohort_id" uuid NOT NULL,
	"status" "application_status" DEFAULT 'pending' NOT NULL,
	"applied_at" timestamp DEFAULT now() NOT NULL,
	"reviewed_at" timestamp,
	"notes" text,
	CONSTRAINT "applications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "applications_cohort_id_cohorts_id_fk" FOREIGN KEY ("cohort_id") REFERENCES "cohorts"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE INDEX "applications_user_id_idx" ON "applications" ("user_id");
--> statement-breakpoint
CREATE INDEX "applications_cohort_id_idx" ON "applications" ("cohort_id");
--> statement-breakpoint
CREATE INDEX "applications_status_idx" ON "applications" ("status");

-- Create consultations table
CREATE TABLE "consultations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "consultation_type" NOT NULL,
	"topic" varchar(255) NOT NULL,
	"preferred_date" date NOT NULL,
	"preferred_time" varchar(50) NOT NULL,
	"duration_minutes" integer DEFAULT '30' NOT NULL,
	"status" "consultation_status" DEFAULT 'pending' NOT NULL,
	"payment_id" varchar(255),
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "consultations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE INDEX "consultations_user_id_idx" ON "consultations" ("user_id");
--> statement-breakpoint
CREATE INDEX "consultations_status_idx" ON "consultations" ("status");

-- Create orders table
CREATE TABLE "orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"program_id" uuid NOT NULL,
	"amount" decimal(10,2) NOT NULL,
	"currency" varchar(3) DEFAULT 'USD' NOT NULL,
	"stripe_payment_intent_id" varchar(255),
	"status" "order_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "orders_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "orders_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE UNIQUE INDEX "orders_stripe_payment_intent_idx" ON "orders" ("stripe_payment_intent_id");
--> statement-breakpoint
CREATE INDEX "orders_user_id_idx" ON "orders" ("user_id");
--> statement-breakpoint
CREATE INDEX "orders_program_id_idx" ON "orders" ("program_id");

-- Create certificates table
CREATE TABLE "certificates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"program_id" uuid NOT NULL,
	"certificate_url" varchar(500) NOT NULL,
	"issued_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "certificates_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "certificates_program_id_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "programs"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE UNIQUE INDEX "certificates_user_program_unique" ON "certificates" ("user_id", "program_id");
--> statement-breakpoint
CREATE INDEX "certificates_user_id_idx" ON "certificates" ("user_id");

-- Create saved_candidates table
CREATE TABLE "saved_candidates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"employer_id" uuid NOT NULL,
	"candidate_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "saved_candidates_employer_id_users_id_fk" FOREIGN KEY ("employer_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
	CONSTRAINT "saved_candidates_candidate_id_users_id_fk" FOREIGN KEY ("candidate_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE UNIQUE INDEX "saved_candidates_employer_candidate_unique" ON "saved_candidates" ("employer_id", "candidate_id");

-- Create employer_inquiries table
CREATE TABLE "employer_inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_name" varchar(255) NOT NULL,
	"contact_person" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"phone" varchar(20),
	"requirements" text NOT NULL,
	"status" "inquiry_status" DEFAULT 'new' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "employer_inquiries_status_idx" ON "employer_inquiries" ("status");
--> statement-breakpoint
CREATE INDEX "employer_inquiries_created_at_idx" ON "employer_inquiries" ("created_at");

-- Create activity_logs table
CREATE TABLE "activity_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"action" varchar(100) NOT NULL,
	"entity_type" varchar(50) NOT NULL,
	"entity_id" uuid NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "activity_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
);
--> statement-breakpoint
CREATE INDEX "activity_logs_user_id_idx" ON "activity_logs" ("user_id");
--> statement-breakpoint
CREATE INDEX "activity_logs_created_at_idx" ON "activity_logs" ("created_at");
