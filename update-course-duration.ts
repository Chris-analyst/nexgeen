import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function updateCourse() {
  // Update a course to have 150 minutes (2h 30m)
  await db.execute(sql`
    UPDATE "courses"
    SET "duration_minutes" = 150
    WHERE "id" = 'ebd0bea6-733e-485e-af0f-4a1ddba25edc'
  `);
  console.log('✓ Updated Course 160-B to 150 minutes (2h 30m)');
  process.exit(0);
}

updateCourse().catch(console.error);
