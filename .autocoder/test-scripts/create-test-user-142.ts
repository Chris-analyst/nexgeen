import { db } from './lib/db/drizzle';
import { users, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestUserAndEnroll() {
  const testEmail = `test-feature-142-${Date.now()}@example.com`;
  const testPassword = 'password123';
  const programId = 'bf3fd97d-c963-4f8b-93f4-a2d992cfc616'; // FEATURE_142_TEST program

  console.log('=== Creating Test User for Feature #142 ===\n');

  // Check if user already exists
  const existingUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail));

  if (existingUsers.length > 0) {
    console.log('User already exists, using existing user');
    var user = existingUsers[0];
  } else {
    // Create new user
    const hashedPassword = await bcrypt.hash(testPassword, 10);

    const newUsers = await db
      .insert(users)
      .values({
        email: testEmail,
        password: hashedPassword,
        name: 'Feature 142 Test User',
      })
      .returning();

    user = newUsers[0];
    console.log(`✅ Created user: ${testEmail}`);
    console.log(`   Password: ${testPassword}`);
    console.log(`   User ID: ${user.id}`);
  }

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

    console.log('\n✅ Enrolled user in test program');
    console.log(`   Enrollment ID: ${newEnrollments[0].id}`);
  }

  console.log('\n=== Test Credentials ===');
  console.log(`Email: ${testEmail}`);
  console.log(`Password: ${testPassword}`);
  console.log(`\nTest this user by:`);
  console.log(`1. Going to http://localhost:3000/sign-in`);
  console.log(`2. Signing in with the credentials above`);
  console.log(`3. Navigating to http://localhost:3000/lessons/314f9448-a45b-41b1-9e6a-6a97d069fd61`);
  console.log(`4. Should see lesson content (not redirect)`);

  process.exit(0);
}

createTestUserAndEnroll().catch(console.error);
