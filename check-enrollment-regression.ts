import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkEnrollment() {
  console.log('=== Checking Database State ===\n');

  // Check user
  const userList = await db.select().from(users).where(eq(users.email, 'testuser11@nexgeen.test'));
  console.log('User:', userList.length > 0 ? `✅ Found (${userList[0].id})` : '❌ Not found');

  // Check enrollments
  const enrollmentList = await db.select().from(enrollments).where(eq(enrollments.userId, '5965d428-7f9f-4915-82be-c2e9832097ea'));
  console.log(`Enrollments for user: ${enrollmentList.length}`);

  // Check all enrollments
  const allEnrollments = await db.select().from(enrollments);
  console.log(`Total enrollments in DB: ${allEnrollments.length}`);

  // Check programs
  const allPrograms = await db.select().from(programs);
  console.log(`Total programs in DB: ${allPrograms.length}`);
  if (allPrograms.length > 0) {
    console.log('Programs:', allPrograms.map(p => `${p.title} (${p.id})`).join('\n  '));
  }
}

checkEnrollment().catch(console.error);
