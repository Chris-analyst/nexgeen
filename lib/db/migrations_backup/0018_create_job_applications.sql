-- Feature #408: Create job_applications table
-- Create job_application_status enum
CREATE TYPE job_application_status AS ENUM ('pending', 'reviewed', 'accepted', 'rejected');

-- Create job_applications table
CREATE TABLE IF NOT EXISTS job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  applicant_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  resume_url VARCHAR(500),
  cover_letter TEXT,
  status job_application_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS job_applications_status_idx ON job_applications(status);
CREATE INDEX IF NOT EXISTS job_applications_job_id_idx ON job_applications(job_id);
CREATE INDEX IF NOT EXISTS job_applications_user_id_idx ON job_applications(user_id);
CREATE INDEX IF NOT EXISTS job_applications_created_at_idx ON job_applications(created_at DESC);

-- Add table comment
COMMENT ON TABLE job_applications IS 'Stores job applications submitted by candidates for job postings. Supports both authenticated users (user_id) and anonymous applications.';

-- Add column comments
COMMENT ON COLUMN job_applications.id IS 'Unique identifier for the job application';
COMMENT ON COLUMN job_applications.job_id IS 'Reference to the job being applied for';
COMMENT ON COLUMN job_applications.user_id IS 'Reference to the user who applied (nullable for anonymous applications)';
COMMENT ON COLUMN job_applications.applicant_name IS 'Name of the applicant (required even for authenticated users)';
COMMENT ON COLUMN job_applications.email IS 'Email address of the applicant';
COMMENT ON COLUMN job_applications.resume_url IS 'URL to the applicant\'s resume file (optional)';
COMMENT ON COLUMN job_applications.cover_letter IS 'Applicant\'s cover letter text (optional)';
COMMENT ON COLUMN job_applications.status IS 'Current status of the application: pending, reviewed, accepted, or rejected';
COMMENT ON COLUMN job_applications.created_at IS 'Timestamp when the application was submitted';
COMMENT ON COLUMN job_applications.updated_at IS 'Timestamp when the application was last updated';
