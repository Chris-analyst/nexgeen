import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq, sql } from 'drizzle-orm';

async function cleanupTestData() {
  // Find the test user we created
  const testUsers = await db.select({
    id: users.id,
    email: users.email,
  }).from(users).where(sql`${users.email} LIKE ${'%test-feature-184%'}`);

  console.log(`Found ${testUsers.length} test users to clean up`);

  for (const user of testUsers) {
    // Delete candidate profile first (foreign key constraint)
    await db.delete(candidateProfiles).where(eq(candidateProfiles.userId, user.id));
    console.log(`Deleted candidate profile for: ${user.email}`);

    // Delete user
    await db.delete(users).where(eq(users.id, user.id));
    console.log(`Deleted user: ${user.email}`);
  }

  console.log('\n✅ Cleanup complete');
}

cleanupTestData().catch(console.error);
