#!/usr/bin/env node

/**
 * Feature #111 Cleanup Script
 */

import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress } from './lib/db/schema';
import { eq, like } from 'drizzle-orm';
import postgres from 'postgres';

async function cleanup() {
  console.log('=== Feature #111 Cleanup ===\n');

  // Find test users
  const testUsers = await db
    .select()
    .from(users)
    .where(like(users.email, 'feature111-%'));

  console.log(`Found ${testUsers.length} test user(s)`);

  for (const user of testUsers) {
    console.log(`\nDeleting: ${user.email}`);

    // Delete enrollments
    await db.delete(enrollments).where(eq(enrollments.userId, user.id));

    // Delete lesson progress
    await db.delete(lessonProgress).where(eq(lessonProgress.userId, user.id));

    // Delete user (cascade handles programs, courses, lessons)
    await db.delete(users).where(eq(users.id, user.id));

    console.log(`  ✓ Deleted user and all related data`);
  }

  console.log('\n=== Cleanup Complete ===');
  process.exit(0);
}

cleanup().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
