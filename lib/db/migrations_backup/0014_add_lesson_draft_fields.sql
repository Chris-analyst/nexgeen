-- Migration: Add draft fields to lessons table for auto-save functionality
-- Feature #122: Draft lesson content persists (auto-save)

-- Add draft content field
ALTER TABLE "lessons" ADD COLUMN "draft_content" text;

-- Add draft title field
ALTER TABLE "lessons" ADD COLUMN "draft_title" varchar(255);

-- Add draft video URL field
ALTER TABLE "lessons" ADD COLUMN "draft_video_url" varchar(500);

-- Add draft duration field
ALTER TABLE "lessons" ADD COLUMN "draft_duration_minutes" integer;

-- Add draft updated timestamp
ALTER TABLE "lessons" ADD COLUMN "draft_updated_at" timestamp;

-- Add index on draft_updated_at for efficient queries of recent drafts
CREATE INDEX "lessons_draft_updated_at_idx" ON "lessons"("draft_updated_at");
