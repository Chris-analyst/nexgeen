-- Migration: Add live_sessions table and live_session_status enum
-- Date: 2026-01-26
-- Feature: #234 - Countdown for live sessions

-- Create live_session_status enum
CREATE TYPE live_session_status AS ENUM ('upcoming', 'live', 'completed', 'cancelled');

-- Create live_sessions table
CREATE TABLE IF NOT EXISTS live_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id UUID NOT NULL REFERENCES cohorts(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  session_date TIMESTAMP NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  meeting_url VARCHAR(500),
  status live_session_status NOT NULL DEFAULT 'upcoming',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS live_sessions_cohort_id_idx ON live_sessions(cohort_id);
CREATE INDEX IF NOT EXISTS live_sessions_session_date_idx ON live_sessions(session_date);
CREATE INDEX IF NOT EXISTS live_sessions_status_idx ON live_sessions(status);
