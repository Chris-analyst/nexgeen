import { db } from './lib/db/drizzle';
import { users, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function enrollTestUser() {
  const testEmail = 'test142-1769463768@example.com';
  const programId = 'bf3fd97d-c963-4f8b-93f4-a2d992cfc616'; // FEATURE_142_TEST program

  console.log('=== Enrolling Test User for Feature #142 ===\n');

  // Find user
  const userResults = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail));

  if (userResults.length === 0) {
    console.log('❌ User not found:', testEmail);
    process.exit(1);
  }

  const user = userResults[0];
  console.log('✅ Found user:', user.email);
  console.log('   User ID:', user.id);

  // Check if already enrolled
  const existingEnrollments = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id));

  const alreadyEnrolled = existingEnrollments.some(
    (e) => e.programId === programId
  );

  if (alreadyEnrolled) {
    console.log('\n✅ User already enrolled in test program');
  } else {
    // Create enrollment
    const newEnrollments = await db
      .insert(enrollments)
      .values({
        userId: user.id,
        programId: programId,
        status: 'active',
        enrolledAt: new Date(),
      })
      .returning();

    console.log('\n✅ Created enrollment');
    console.log('   Enrollment ID:', newEnrollments[0].id);
  }

  console.log('\n=== Ready to Test ===');
  console.log('User is now enrolled in FEATURE_142_TEST program');
  console.log('Navigate to: http://localhost:3000/lessons/314f9448-a45b-41b1-9e6a-6a97d069fd61');
  console.log('Should see lesson content (NOT redirect)');

  process.exit(0);
}

enrollTestUser().catch(console.error);
