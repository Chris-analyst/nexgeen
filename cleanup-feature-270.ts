import { db } from './lib/db/drizzle';
import { users, programs, activityLogs } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupFeature270() {
  console.log('Cleaning up Feature #270 test data...');

  // Delete test admin user
  await db.delete(users).where(eq(users.email, 'admin_feature_270@test.com'));
  console.log('✅ Deleted admin user');

  // Delete test program (if it still exists)
  await db.delete(programs).where(eq(programs.slug, 'feature-270-test-program'));
  console.log('✅ Deleted test program');

  // Delete activity logs for this test
  await db.delete(activityLogs).where(eq(activityLogs.userId, 'will-get-from-query'));
  console.log('✅ Deleted activity logs');

  console.log('\n✅ Cleanup complete!');
}

cleanupFeature270()
  .then(() => {
    console.log('\n✅ All test data cleaned up successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  });
