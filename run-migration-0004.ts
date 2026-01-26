import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function runMigration() {
  console.log('Running migration: Add live_sessions table');

  try {
    // Create the enum type
    await db.execute(sql`
      CREATE TYPE live_session_status AS ENUM ('upcoming', 'live', 'completed', 'cancelled');
    `);
    console.log('✓ Created live_session_status enum');
  } catch (error: any) {
    if (error.message.includes('already exists')) {
      console.log('✓ Enum live_session_status already exists');
    } else {
      console.error('Error creating enum:', error.message);
    }
  }

  try {
    // Create the live_sessions table
    await db.execute(sql`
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
      )
    `);
    console.log('✓ Created live_sessions table');
  } catch (error: any) {
    console.error('Error creating table:', error.message);
  }

  try {
    // Create indexes
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS live_sessions_cohort_id_idx ON live_sessions(cohort_id)
    `);
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS live_sessions_session_date_idx ON live_sessions(session_date)
    `);
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS live_sessions_status_idx ON live_sessions(status)
    `);
    console.log('✓ Created indexes');
  } catch (error: any) {
    console.error('Error creating indexes:', error.message);
  }

  console.log('\n✅ Migration complete!');
  process.exit(0);
}

runMigration().catch((error) => {
  console.error('Migration failed:', error);
  process.exit(1);
});
