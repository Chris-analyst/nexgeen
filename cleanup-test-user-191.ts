/**
 * Cleanup test user for Feature #191
 */

import { db } from './lib/db/drizzle';
import { candidateProfiles, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  // Get the test user
  const user = await db.query.users.findFirst({
    where: eq(users.email, 'testuser191@example.com')
  });

  if (user) {
    // Delete candidate profile first (foreign key constraint)
    await db.delete(candidateProfiles)
      .where(eq(candidateProfiles.userId, user.id));

    // Delete user
    await db.delete(users)
      .where(eq(users.id, user.id));

    console.log('✅ Test user and profile deleted');
  } else {
    console.log('⚠️  Test user not found (may already be deleted)');
  }

  process.exit(0);
}

cleanupTestData().catch(console.error);
