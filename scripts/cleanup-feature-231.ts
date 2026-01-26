/**
 * Cleanup script for Feature #231 test data
 */

import { db } from './lib/db/drizzle';
import { eq } from 'drizzle-orm';
import { users, programs } from './lib/db/schema';

const TEST_EMAIL = 'feature231test1769414961309@nexgeen.test';

async function cleanup() {
  console.log('\n' + '='.repeat(80));
  console.log('Cleaning up Feature #231 test data');
  console.log('='.repeat(80) + '\n');

  // Delete user (this will cascade to enrollments, lesson_progress, certificates)
  const deletedUsers = await db
    .delete(users)
    .where(eq(users.email, TEST_EMAIL))
    .returning();

  if (deletedUsers.length > 0) {
    console.log(`✓ Deleted user: ${deletedUsers[0].email}`);
  } else {
    console.log(`ℹ️  User not found: ${TEST_EMAIL}`);
  }

  // Delete program
  const deletedPrograms = await db
    .delete(programs)
    .where(eq(programs.title, 'FEATURE_231_TEST_1769414961309'))
    .returning();

  if (deletedPrograms.length > 0) {
    console.log(`✓ Deleted program: ${deletedPrograms[0].title}`);
  } else {
    console.log(`ℹ️  Program not found: FEATURE_231_TEST_1769414961309`);
  }

  console.log('\n' + '='.repeat(80));
  console.log('Cleanup complete');
  console.log('='.repeat(80) + '\n');
}

cleanup().catch(console.error);
