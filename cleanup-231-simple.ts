import { db } from './lib/db/drizzle';
import { users, certificates, lessonProgress, enrollments } from './lib/db/schema';
import { eq, like } from 'drizzle-orm';

async function cleanup() {
  console.log('🧹 Cleaning up Feature #231 test data...');

  try {
    // Get test user
    const testUsers = await db.select().from(users).where(like(users.email, 'regression-231-test%'));

    if (testUsers.length === 0) {
      console.log('✅ No test data found');
      return;
    }

    for (const testUser of testUsers) {
      console.log('Deleting user:', testUser.email);

      // Delete in order to respect foreign key constraints
      await db.delete(certificates).where(eq(certificates.userId, testUser.id));
      await db.delete(lessonProgress).where(eq(lessonProgress.userId, testUser.id));
      await db.delete(enrollments).where(eq(enrollments.userId, testUser.id));

      // Delete user (programs/courses will cascade or be cleaned separately)
      await db.delete(users).where(eq(users.id, testUser.id));

      console.log('✅ Deleted user and related records');
    }

    console.log('\n✅ All test data cleaned up successfully\n');
  } catch (error) {
    console.error('❌ Cleanup error:', error);
  }
}

cleanup();
