/**
 * Cleanup all Feature #231 test data
 */

import { db } from './lib/db/drizzle';
import { eq, like } from 'drizzle-orm';
import { users, programs } from './lib/db/schema';

async function cleanup() {
  console.log('\n' + '='.repeat(80));
  console.log('Cleaning up ALL Feature #231 test data');
  console.log('='.repeat(80) + '\n');

  // Delete all test users
  const deletedUsers = await db
    .delete(users)
    .where(like(users.email, '%feature231test%'))
    .returning();

  console.log(`✓ Deleted ${deletedUsers.length} test users`);

  // Delete all test programs
  const deletedPrograms = await db
    .delete(programs)
    .where(like(programs.title, '%FEATURE_231_TEST%'))
    .returning();

  console.log(`✓ Deleted ${deletedPrograms.length} test programs`);

  // Also delete browser test programs
  const deletedBrowserPrograms = await db
    .delete(programs)
    .where(like(programs.title, '%Browser Test Program 231%'))
    .returning();

  console.log(`✓ Deleted ${deletedBrowserPrograms.length} browser test programs`);

  console.log('\n' + '='.repeat(80));
  console.log('✅ All test data cleaned up');
  console.log('='.repeat(80) + '\n');
}

cleanup().catch(console.error);
