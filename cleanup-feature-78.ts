import { db } from './lib/db/drizzle';
import { users, enrollments, activityLogs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupFeature78() {
  console.log('=== Cleaning up Feature #78 test data ===\n');

  // Get the test user
  const testUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature78_activity_log_test@nexgeen.com'))
    .limit(1);

  if (testUsers.length === 0) {
    console.log('✅ No test data to clean up');
    process.exit(0);
  }

  const user = testUsers[0];
  console.log(`Found test user: ${user.email} (${user.id})`);

  // Delete activity logs
  await db
    .delete(activityLogs)
    .where(eq(activityLogs.userId, user.id));
  console.log('✅ Deleted activity logs');

  // Delete enrollments
  await db
    .delete(enrollments)
    .where(eq(enrollments.userId, user.id));
  console.log('✅ Deleted enrollments');

  // Delete user
  await db
    .delete(users)
    .where(eq(users.id, user.id));
  console.log('✅ Deleted test user');

  console.log('\n✅ Cleanup complete!');
}

cleanupFeature78().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
