/**
 * Feature #256: Cleanup 1000 test candidates
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq, like } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('=== Cleaning up 1000 test candidates for Feature #256 ===\n');

  try {
    // Get all test users (feature256@test.com pattern)
    const testUsers = await db
      .select()
      .from(users)
      .where(like(users.email, '%feature256%@test.com'));

    console.log(`Found ${testUsers.length} test users to delete...`);

    // Delete candidate profiles first (foreign key constraint)
    let deletedProfiles = 0;
    for (const user of testUsers) {
      await db
        .delete(candidateProfiles)
        .where(eq(candidateProfiles.userId, user.id));
      deletedProfiles++;
    }

    console.log(`✓ Deleted ${deletedProfiles} candidate profiles`);

    // Delete users
    let deletedUsers = 0;
    for (const user of testUsers) {
      await db
        .delete(users)
        .where(eq(users.id, user.id));
      deletedUsers++;
    }

    console.log(`✓ Deleted ${deletedUsers} test users`);
    console.log('\n✓ Cleanup completed successfully!');
    console.log(`\nTotal cleaned up: ${deletedUsers} users with profiles`);

    process.exit(0);
  } catch (error) {
    console.error('\n✗ Error cleaning up test data:', error);
    process.exit(1);
  }
}

cleanupTestData();
