/**
 * Cleanup script for Feature #93 test data
 */

import { db } from './lib/db/drizzle';
import { users, passwordResetTokens } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

const TEST_EMAIL_PREFIX = 'feature93-test-';

async function cleanupTestData() {
  console.log('========================================');
  console.log('CLEANING UP FEATURE #93 TEST DATA');
  console.log('========================================');

  // Delete all test users and their password reset tokens
  const deletedUsers = await db.delete(users)
    .where(eq(users.email, TEST_EMAIL_PREFIX + '%'))
    .returning();

  console.log(`✅ Deleted ${deletedUsers.length} test users`);
  console.log('========================================');
}

cleanupTestData()
  .then(() => {
    console.log('\n✅ Cleanup complete.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  });
