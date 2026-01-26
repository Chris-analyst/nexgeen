/**
 * Feature #256: Check candidate count for performance test
 */

import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { count, eq, sql } from 'drizzle-orm';

async function checkCandidateCount() {
  console.log('Checking current candidate count...');

  // Count total candidate profiles
  const candidates = await db
    .select({ count: count() })
    .from(users)
    .innerJoin(candidateProfiles, eq(users.id, candidateProfiles.userId));

  const total = candidates[0].count;
  console.log(`\nTotal candidates in database: ${total}`);

  if (total < 1000) {
    console.log(`\nNeed to create ${1000 - total} more candidates to reach 1000`);
    console.log('Run: npm run ts-node create-1000-candidates-256.ts');
  } else {
    console.log('\n✓ Already have 1000+ candidates!');
    console.log('Ready for performance testing');
  }

  process.exit(0);
}

checkCandidateCount()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
