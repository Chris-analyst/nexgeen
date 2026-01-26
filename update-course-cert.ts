import { db } from './lib/db/drizzle';
import { sql } from 'drizzle-orm';

async function updateCourse() {
  await db.execute(sql`
    UPDATE "courses"
    SET "has_certificate" = false
    WHERE "id" = 'ebd0bea6-733e-485e-af0f-4a1ddba25edc'
  `);
  console.log('✓ Updated Course 160-B to hasCertificate=false');
  process.exit(0);
}

updateCourse().catch(console.error);
