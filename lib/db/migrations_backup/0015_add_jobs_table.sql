-- Feature #392: Add jobs table
-- Create job_status enum
CREATE TYPE job_status AS ENUM ('active', 'closed', 'expired');

-- Create jobs table
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  company VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  employment_type employment_type NOT NULL DEFAULT 'full_time',
  description TEXT NOT NULL,
  requirements TEXT NOT NULL,
  salary_min DECIMAL(10, 2),
  salary_max DECIMAL(10, 2),
  application_url VARCHAR(500),
  application_email VARCHAR(255),
  status job_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS jobs_status_idx ON jobs(status);
CREATE INDEX IF NOT EXISTS jobs_employment_type_idx ON jobs(employment_type);
CREATE INDEX IF NOT EXISTS jobs_location_idx ON jobs(location);
CREATE INDEX IF NOT EXISTS jobs_company_idx ON jobs(company);

-- Add table comment
COMMENT ON TABLE jobs IS 'Stores job postings that can be managed by admins and viewed by candidates';
