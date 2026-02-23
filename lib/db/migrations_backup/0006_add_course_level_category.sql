-- Add course_level and course_category enums
CREATE TYPE "course_level" AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE "course_category" AS ENUM ('cad', 'fea_analysis', 'design', 'programming', 'management', 'other');

-- Add level and category columns to courses table
ALTER TABLE "courses" ADD COLUMN "level" "course_level" NOT NULL DEFAULT 'beginner';
ALTER TABLE "courses" ADD COLUMN "category" "course_category" NOT NULL DEFAULT 'other';

-- Create indexes for level and category
CREATE INDEX "courses_level_idx" ON "courses"("level");
CREATE INDEX "courses_category_idx" ON "courses"("category");
