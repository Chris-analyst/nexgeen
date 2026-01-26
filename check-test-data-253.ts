/**
 * Feature #253: Check test data
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { count, like } from 'drizzle-orm';

async function checkTestData() {
  // Count users with feature253 email pattern
  const feature253Users = await db
    .select({ count: count() })
    .from(users)
    .where(like(users.email, '%feature253.com'));

  console.log(`Users with feature253.com email: ${feature253Users[0].count}`);

  // Count total candidate profiles
  const totalProfiles = await db
    .select({ count: count() })
    .from(candidateProfiles);

  console.log(`Total candidate profiles: ${totalProfiles[0].count}`);
}

checkTestData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
