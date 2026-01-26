import { db } from './lib/db/drizzle';
import { users, enrollments } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function createEnrollmentForExistingUser() {
  const programId = 'bf3fd97d-c963-4f8b-93f4-a2d992cfc616'; // FEATURE_142_TEST program

  console.log('=== Creating Enrollment for Feature #142 Test ===\n');

  // Get first user that doesn't have this enrollment
  const allUsers = await db.select().from(users).limit(10);

  let targetUser = null;

  for (const user of allUsers) {
    const userEnrollments = await db
      .select()
      .from(enrollments)
      .where(
        and(
          eq(enrollments.userId, user.id),
          eq(enrollments.programId, programId)
        )
      );

    if (userEnrollments.length === 0) {
      targetUser = user;
      break;
    }
  }

  if (!targetUser) {
    console.log('❌ Could not find user without enrollment');
    console.log('All first 10 users already enrolled in this program');
    process.exit(1);
  }

  console.log(`Found user: ${targetUser.email}`);
  console.log(`User ID: ${targetUser.id}`);

  // Create enrollment
  const newEnrollments = await db
    .insert(enrollments)
    .values({
      userId: targetUser.id,
      programId: programId,
      status: 'active',
      enrolledAt: new Date(),
    })
    .returning();

  console.log('\n✅ Created enrollment');
  console.log(`   Enrollment ID: ${newEnrollments[0].id}`);
  console.log(`   User: ${targetUser.email}`);
  console.log(`   Program ID: ${programId}`);

  console.log('\n=== Test Instructions ===');
  console.log(`1. Sign in as: ${targetUser.email}`);
  console.log(`2. Navigate to: http://localhost:3000/lessons/314f9448-a45b-41b1-9e6a-6a97d069fd61`);
  console.log(`3. Should see lesson content (NOT redirect)`);

  process.exit(0);
}

createEnrollmentForExistingUser().catch(console.error);
