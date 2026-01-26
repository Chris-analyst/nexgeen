/**
 * Cleanup script for Feature #237 test data
 *
 * This script cleans up any remaining test programs created during
 * the Feature #237 verification process.
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq, or, like } from 'drizzle-orm';

async function cleanupFeature237() {
  console.log('=== Feature #237 Cleanup ===\n');

  try {
    // Delete all test programs for Feature 237
    const result = await db
      .delete(programs)
      .where(
        or(
          like(programs.title, 'Feature 237 Test Program%'),
          eq(programs.title, 'Feature 237 Test Program')
        )
      );

    console.log('✅ Cleanup complete');
    console.log('Deleted all Feature 237 test programs');
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
  }
}

cleanupFeature237();
