-- Feature #319: Add modules table to organize lessons within courses
-- Create modules table
CREATE TABLE IF NOT EXISTS "modules" (
    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "course_id" uuid NOT NULL REFERENCES "courses"("id") ON DELETE CASCADE,
    "title" varchar(255) NOT NULL,
    "description" text,
    "order_index" integer NOT NULL DEFAULT 0,
    "created_at" timestamp NOT NULL DEFAULT NOW(),
    "updated_at" timestamp NOT NULL DEFAULT NOW()
);

-- Create indexes for modules
CREATE INDEX IF NOT EXISTS "modules_course_id_idx" ON "modules"("course_id");
CREATE INDEX IF NOT EXISTS "modules_order_idx" ON "modules"("order_index");

-- Add module_id column to lessons table (nullable for backwards compatibility)
ALTER TABLE "lessons" ADD COLUMN IF NOT EXISTS "module_id" uuid REFERENCES "modules"("id") ON DELETE SET NULL;

-- Create index for module_id in lessons
CREATE INDEX IF NOT EXISTS "lessons_module_id_idx" ON "lessons"("module_id");
