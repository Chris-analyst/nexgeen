/**
 * Cleanup test data for Feature #119
 * Consultation booking creates records correctly
 */

import { db } from './lib/db/drizzle';
import { consultations, users, activityLogs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const TEST_USER_EMAIL = 'feature119-test@example.com';
const TEST_CONSULTATION_ID = '7f3a5c3d-4835-4929-9cbd-66ddafe480c4';

async function cleanupFeature119() {
  console.log('Cleaning up test data for Feature #119...');

  try {
    // Find test user
    const testUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, TEST_USER_EMAIL))
      .limit(1);

    if (testUsers.length === 0) {
      console.log('✅ No test user found - already cleaned up');
      return;
    }

    const testUser = testUsers[0];
    console.log(`Found test user: ${testUser.email} (ID: ${testUser.id})`);

    // Delete activity logs for this consultation
    const deletedLogs = await db
      .delete(activityLogs)
      .where(eq(activityLogs.entityId, TEST_CONSULTATION_ID));

    console.log(`✅ Deleted activity logs for consultation`);

    // Delete consultation
    const deletedConsultations = await db
      .delete(consultations)
      .where(eq(consultations.id, TEST_CONSULTATION_ID));

    console.log(`✅ Deleted consultation record`);

    // Delete test user
    const deletedUsers = await db
      .delete(users)
      .where(eq(users.id, testUser.id));

    console.log(`✅ Deleted test user`);

    console.log('\n' + '='.repeat(80));
    console.log('CLEANUP COMPLETE');
    console.log('='.repeat(80));
    console.log('\nDeleted records:');
    console.log(`  - Test user: ${TEST_USER_EMAIL}`);
    console.log(`  - Consultation: ${TEST_CONSULTATION_ID}`);
    console.log(`  - Activity logs`);
    console.log('\n' + '='.repeat(80));

  } catch (error) {
    console.error('Error during cleanup:', error);
    throw error;
  }
}

cleanupFeature119()
  .then(() => {
    console.log('\n✅ Cleanup completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  });
