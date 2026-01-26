import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';

async function testNoCertificate() {
  // Update Course 160-B to hasCertificate=false
  await db.update(courses)
    .set({ hasCertificate: false })
    .where(eq(courses.id, 'ebd0bea6-733e-485e-af0f-4a1ddba25edc'));

  console.log('✓ Updated Course 160-B to hasCertificate=false');
  process.exit(0);
}

testNoCertificate().catch(console.error);
