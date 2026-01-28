-- Feature #399: Create course_enrollments table for individual course tracking
-- This table allows users to purchase and complete individual courses without enrolling in the full program

-- Create course_enrollments table
CREATE TABLE IF NOT EXISTS "course_enrollments" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "course_id" UUID NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
  "enrolled_at" TIMESTAMP NOT NULL DEFAULT NOW(),
  "completed_at" TIMESTAMP,
  "progress_percentage" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "course_enrollments_user_course_unique" UNIQUE ("user_id", "course_id")
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS "course_enrollments_user_id_idx" ON "course_enrollments"("user_id");
CREATE INDEX IF NOT EXISTS "course_enrollments_course_id_idx" ON "course_enrollments"("course_id");

-- Add table comment
COMMENT ON TABLE "course_enrollments" IS 'Individual course enrollments - allows purchasing and completing courses separate from program enrollment';

-- Add column comments
COMMENT ON COLUMN "course_enrollments"."user_id" IS 'Reference to the user who enrolled in the course';
COMMENT ON COLUMN "course_enrollments"."course_id" IS 'Reference to the course the user enrolled in';
COMMENT ON COLUMN "course_enrollments"."enrolled_at" IS 'Timestamp when the user enrolled in the course';
COMMENT ON COLUMN "course_enrollments"."completed_at" IS 'Timestamp when the user completed the course (null if not completed)';
COMMENT ON COLUMN "course_enrollments"."progress_percentage" IS 'Course completion percentage (0-100)';
