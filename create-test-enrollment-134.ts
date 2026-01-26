import { db } from './lib/db/drizzle';
import { enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestEnrollment() {
  const userId = '9ed7f19d-3526-4780-87be-3af94638900e'; // feature134@nexgeen.test
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41'; // FEATURE_138_TEST program

  // Check if enrollment already exists
  const existing = await db.select().from(enrollments)
    .where(eq(enrollments.userId, userId))
    .where(eq(enrollments.programId, programId));

  if (existing.length > 0) {
    console.log('Enrollment already exists, deleting old ones...');
    await db.delete(enrollments)
      .where(eq(enrollments.userId, userId))
      .where(eq(enrollments.programId, programId));
  }

  // Create new enrollment
  const [enrollment] = await db.insert(enrollments).values({
    userId,
    programId,
    status: 'active',
    enrolledAt: new Date(),
  }).returning();

  console.log('✅ Test enrollment created:');
  console.log('   Enrollment ID:', enrollment.id);
  console.log('   User ID:', userId);
  console.log('   Program ID:', programId);
  console.log('   Status:', enrollment.status);
}

createTestEnrollment().catch(console.error);
