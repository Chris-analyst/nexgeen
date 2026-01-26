/**
 * Cleanup test user created during Feature #132 regression test
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser132() {
  try {
    console.log('Cleaning up test user for Feature #132...');

    const result = await db
      .delete(users)
      .where(eq(users.email, 'testuser132@example.com'))
      .returning();

    if (result.length > 0) {
      console.log('✅ Successfully deleted test user:', result[0].email);
    } else {
      console.log('⚠️ Test user not found (may have already been cleaned up)');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning up test user:', error);
    process.exit(1);
  }
}

cleanupTestUser132();
