-- Feature #396: Add individual course pricing
-- Add price column to courses table to allow selling courses individually
ALTER TABLE "courses" ADD COLUMN IF NOT EXISTS "price" DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- Add column comment
COMMENT ON COLUMN "courses"."price" IS 'Individual course price in USD (default 0 means course not sold separately)';
