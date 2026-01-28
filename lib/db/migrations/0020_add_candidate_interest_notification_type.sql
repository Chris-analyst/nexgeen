-- Add candidate_interest to notification_type enum
-- Feature #420: In-app notification system for employer candidate interest

ALTER TYPE "notification_type" ADD VALUE 'candidate_interest';
