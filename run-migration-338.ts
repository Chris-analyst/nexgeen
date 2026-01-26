import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function runMigration() {
  console.log('Running migration: Add prerequisites to courses table...');

  try {
    // Add prerequisites column
    await db.execute(sql`
      ALTER TABLE courses ADD COLUMN IF NOT EXISTS prerequisites jsonb;
    `);

    // Add comment
    await db.execute(sql`
      COMMENT ON COLUMN courses.prerequisites IS 'Course prerequisites - can be course IDs or text requirements';
    `);

    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
