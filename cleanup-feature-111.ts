/**
 * Feature #111 Cleanup Script
 *
 * Removes test data created for progress calculation testing
 */

import { db } from './lib/db/drizzle';
import { users, programs, enrollments, lessonProgress } from './lib/db/schema';
import { eq, or, like } from 'drizzle-orm';

async function cleanup() {
  console.log('=== Feature #111 Cleanup ===\n');

  // Find test users
  console.log('Searching for test users...');
  const testUsers = await db
    .select()
    .from(users)
    .where(like(users.email, 'feature111-test-%'));

  console.log(`Found ${testUsers.length} test user(s)`);

  for (const user of testUsers) {
    console.log(`\nDeleting user: ${user.email} (ID: ${user.id})`);

    // Delete enrollments (cascade will handle this, but being explicit)
    await db.delete(enrollments).where(eq(enrollments.userId, user.id));
    console.log(`  ✓ Deleted enrollments`);

    // Delete lesson progress records
    const deletedProgress = await db.delete(lessonProgress).where(eq(lessonProgress.userId, user.id));
    console.log(`  ✓ Deleted lesson progress records`);

    // Delete user (cascade will delete related programs, courses, lessons)
    await db.delete(users).where(eq(users.id, user.id));
    console.log(`  ✓ Deleted user and related data`);
  }

  console.log('\n=== Cleanup Complete ===\n');
  console.log(`Deleted ${testUsers.length} test user(s) and all related data.`);
}

cleanup().catch(console.error);
