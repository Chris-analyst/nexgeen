import { db } from '@/lib/db/drizzle';
import { programs, enrollments } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkTestData() {
  // Check if our test program exists
  const testPrograms = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Feature 153 Test Program 1769363502443'))
    .limit(1);

  console.log('Test Programs found:', testPrograms.length);
  if (testPrograms.length > 0) {
    console.log('Program details:', {
      id: testPrograms[0].id,
      title: testPrograms[0].title,
      isPublished: testPrograms[0].isPublished,
      price: testPrograms[0].selfPacedPrice,
    });
  }

  // Check enrollments for this program
  if (testPrograms.length > 0) {
    const programEnrollments = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.programId, testPrograms[0].id));

    console.log('Enrollments for this program:', programEnrollments.length);
    programEnrollments.forEach(e => {
      console.log('  - User:', e.userId, 'Status:', e.status);
    });
  }
}

checkTestData().catch(console.error);
