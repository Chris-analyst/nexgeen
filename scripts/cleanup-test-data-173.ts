/**
 * CLEANUP SCRIPT FOR FEATURE #173
 * Removes test program created during verification
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData173() {
  console.log('Cleaning up test data for Feature #173...');

  try {
    // Delete test program
    const deleted = await db
      .delete(programs)
      .where(eq(programs.title, 'TEST_173_NO_THUMBNAIL'))
      .returning();

    if (deleted.length > 0) {
      console.log('✅ Deleted test program:', deleted[0].title);
      console.log('   ID:', deleted[0].id);
    } else {
      console.log('⚠️  No test program found to delete');
    }

    console.log('✅ Cleanup complete!');
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
    throw error;
  }
}

cleanupTestData173()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
