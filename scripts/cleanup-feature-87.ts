import { db } from '../lib/db/drizzle';
import { users, candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupFeature87() {
  console.log('=== Cleaning up Feature #87 Test Data ===\n');

  // Find the test user
  const testUser = await db.query.users.findFirst({
    where: eq(users.email, 'feature87_test_12345@example.com')
  });

  if (!testUser) {
    console.log('✅ Test user not found (already cleaned up)');
    return;
  }

  console.log('Found test user:', testUser.email);

  // Delete candidate profile (will cascade due to foreign key)
  const deletedProfile = await db
    .delete(candidateProfiles)
    .where(eq(candidateProfiles.userId, testUser.id))
    .returning();

  if (deletedProfile.length > 0) {
    console.log('✅ Deleted candidate profile');
  }

  // Delete user
  const deletedUser = await db
    .delete(users)
    .where(eq(users.id, testUser.id))
    .returning();

  if (deletedUser.length > 0) {
    console.log('✅ Deleted test user');
  }

  console.log('\n✅ Feature #87 cleanup complete!');
}

cleanupFeature87().catch(console.error);
