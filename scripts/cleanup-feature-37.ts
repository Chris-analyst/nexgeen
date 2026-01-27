/**
 * Cleanup test data for Feature #37
 */

import { db } from '../lib/db/drizzle';
import { users, candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  console.log('Cleaning up Feature #37 test data...');

  const email = 'feature_37_student_a@example.com';

  const user = await db.query.users.findFirst({
    where: eq(users.email, email)
  });

  if (user) {
    await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
    console.log('✅ Deleted test user and profile');
  } else {
    console.log('ℹ️  Test user not found (may already be cleaned up)');
  }
}

cleanup().catch(console.error);
