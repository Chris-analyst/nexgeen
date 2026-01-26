/**
 * Feature #253: Large export handling
 * Cleanup test data
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { like, eq, or, inArray } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #253...\n');

  // Get users with feature253.com email
  const testUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(like(users.email, '%feature253.com'));

  console.log(`Found ${testUsers.length} test users to delete`);

  if (testUsers.length === 0) {
    console.log('No test data to clean up');
    return;
  }

  const userIds = testUsers.map(u => u.id);

  // Delete candidate profiles first (foreign key constraint)
  // Delete in batches to avoid issues with large arrays
  const batchSize = 100;
  let deletedProfiles = 0;

  for (let i = 0; i < userIds.length; i += batchSize) {
    const batch = userIds.slice(i, i + batchSize);
    const result = await db
      .delete(candidateProfiles)
      .where(inArray(candidateProfiles.userId, batch))
      .returning();
    deletedProfiles += result.length;
  }

  console.log(`Deleted ${deletedProfiles} candidate profiles`);

  // Delete users
  const deletedUsers = await db
    .delete(users)
    .where(like(users.email, '%feature253.com'))
    .returning();

  console.log(`Deleted ${deletedUsers.length} users`);

  console.log('\n✅ Cleanup complete');
}

cleanupTestData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
  });
