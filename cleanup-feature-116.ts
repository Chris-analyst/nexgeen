import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function cleanup() {
  const userId = '4de568e5-1e68-4fd8-9abc-c666666d0cee';
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  console.log('Cleaning up test data for feature 116...\n');

  // Delete lesson progress
  const deletedProgress = await db
    .delete(lessonProgress)
    .where(eq(lessonProgress.userId, userId));
  console.log('✅ Deleted lesson progress records');

  // Delete enrollment
  const deletedEnrollment = await db
    .delete(enrollments)
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.programId, programId)
      )
    );
  console.log('✅ Deleted enrollment');

  // Delete user
  const deletedUser = await db
    .delete(users)
    .where(eq(users.id, userId));
  console.log('✅ Deleted test user');

  console.log('\nCleanup complete!');
  process.exit(0);
}

cleanup().catch(console.error);
