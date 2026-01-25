import { db } from './lib/db/setup';
import { enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkEnrollment() {
  const enrollmentList = await db.select().from(enrollments).where(eq(enrollments.userId, '5965d428-7f9f-4915-82be-c2e9832097ea'));
  console.log('Enrollments for testuser11@nexgeen.test:');
  console.log(JSON.stringify(enrollmentList, null, 2));
  console.log(`Total count: ${enrollmentList.length}`);
}

checkEnrollment().catch(console.error);
