-- Feature #315: Add discount fields to programs table
ALTER TABLE "programs" ADD COLUMN "discount_percentage" integer NOT NULL DEFAULT 0;
ALTER TABLE "programs" ADD COLUMN "discount_valid_until" timestamp;
