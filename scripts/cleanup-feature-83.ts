import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Cleanup script for Feature #83 test data
 */

async function cleanupFeature83() {
  console.log('\n' + '='.repeat(70));
  console.log('FEATURE #83 CLEANUP');
  console.log('='.repeat(70));

  try {
    // Delete test users
    const result = await db
      .delete(users)
      .where(eq(users.email, 'feature_83_test_1740636993108@example.com'));

    console.log('\n✅ Test user deleted successfully');
    console.log('\n' + '='.repeat(70));
  } catch (error) {
    console.error('\n❌ Cleanup failed:', error);
  }
}

cleanupFeature83();
