import { db } from './lib/db/drizzle';
import { enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestEnrollment() {
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  // Get a test user
  const userResult = await db
    .select()
    .from(users)
    .where(eq(users.email, 'testuser11@nexgeen.test'))
    .limit(1);

  if (userResult.length === 0) {
    console.log('Test user not found');
    process.exit(1);
  }

  const user = userResult[0];

  // Check if enrollment already exists
  const existingEnrollment = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id))
    .limit(1);

  if (existingEnrollment.length > 0) {
    console.log('User already has enrollment(s)');
    // Delete existing enrollments for this user to test with new program
    for (const enrollment of existingEnrollment) {
      await db.delete(enrollments).where(eq(enrollments.id, enrollment.id));
    }
    console.log('Deleted existing enrollments');
  }

  // Create new enrollment
  const newEnrollment = await db
    .insert(enrollments)
    .values({
      userId: user.id,
      programId: programId,
      status: 'active',
      progressPercentage: 0,
    })
    .returning();

  console.log('✅ Created enrollment for user:', user.email);
  console.log('   Program ID:', programId);
  console.log('   Enrollment ID:', newEnrollment[0].id);
  console.log('\nYou can now sign in as testuser11@nexgeen.test to access lessons');

  process.exit(0);
}

createTestEnrollment().catch(console.error);
