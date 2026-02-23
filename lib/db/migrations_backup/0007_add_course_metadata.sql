-- Add course_language enum
DO $$ BEGIN
    CREATE TYPE "course_language" AS ENUM ('english', 'spanish', 'french', 'german', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Add language and hasCertificate columns to courses table
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "language" "course_language" NOT NULL DEFAULT 'english';
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "has_certificate" BOOLEAN NOT NULL DEFAULT true;

-- Create index for language
CREATE INDEX IF NOT EXISTS "courses_language_idx" ON "courses"("language");
