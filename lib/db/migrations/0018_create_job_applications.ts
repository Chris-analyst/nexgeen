import { client } from '../drizzle';

async function runMigration() {
  console.log('Running job_applications migration...');

  try {
    // Create the job_application_status enum
    await client`
      DO $$ BEGIN
        CREATE TYPE job_application_status AS ENUM ('pending', 'reviewed', 'accepted', 'rejected');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `;
    console.log('✓ Created job_application_status enum');

    // Create the job_applications table
    await client`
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
    `;
    console.log('✓ Created job_applications table');

    // Create indexes
    await client`
      CREATE INDEX IF NOT EXISTS job_applications_status_idx ON job_applications(status);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS job_applications_job_id_idx ON job_applications(job_id);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS job_applications_user_id_idx ON job_applications(user_id);
    `;
    await client`
      CREATE INDEX IF NOT EXISTS job_applications_created_at_idx ON job_applications(created_at DESC);
    `;
    console.log('✓ Created indexes');

    // Add comments
    await client`
      COMMENT ON TABLE job_applications IS 'Stores job applications submitted by candidates for job postings. Supports both authenticated users (user_id) and anonymous applications.';
    `;
    await client`
      COMMENT ON COLUMN job_applications.id IS 'Unique identifier for the job application';
    `;
    await client`
      COMMENT ON COLUMN job_applications.job_id IS 'Reference to the job being applied for';
    `;
    await client`
      COMMENT ON COLUMN job_applications.user_id IS 'Reference to the user who applied (nullable for anonymous applications)';
    `;
    await client`
      COMMENT ON COLUMN job_applications.applicant_name IS 'Name of the applicant (required even for authenticated users)';
    `;
    await client`
      COMMENT ON COLUMN job_applications.email IS 'Email address of the applicant';
    `;
    await client`
      COMMENT ON COLUMN job_applications.resume_url IS 'URL to the applicant''s resume file (optional)';
    `;
    await client`
      COMMENT ON COLUMN job_applications.cover_letter IS 'Applicant''s cover letter text (optional)';
    `;
    await client`
      COMMENT ON COLUMN job_applications.status IS 'Current status of the application: pending, reviewed, accepted, or rejected';
    `;
    await client`
      COMMENT ON COLUMN job_applications.created_at IS 'Timestamp when the application was submitted';
    `;
    await client`
      COMMENT ON COLUMN job_applications.updated_at IS 'Timestamp when the application was last updated';
    `;
    console.log('✓ Added table and column comments');

    console.log('\n✅ Migration completed successfully!');
    console.log('\nTable created with the following structure:');
    console.log('  - id: UUID (primary key)');
    console.log('  - job_id: UUID (foreign key to jobs)');
    console.log('  - user_id: UUID (foreign key to users, nullable)');
    console.log('  - applicant_name: VARCHAR(255)');
    console.log('  - email: VARCHAR(255)');
    console.log('  - resume_url: VARCHAR(500) (optional)');
    console.log('  - cover_letter: TEXT (optional)');
    console.log('  - status: job_application_status (default: pending)');
    console.log('  - created_at: TIMESTAMP');
    console.log('  - updated_at: TIMESTAMP');

    await client.end();
  } catch (error) {
    console.error('❌ Migration failed:', error);
    await client.end();
    process.exit(1);
  }
}

runMigration();
