import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser195() {
  const email = 'test-feature-195@example.com';

  // Delete profile first (foreign key constraint)
  await db.delete(candidateProfiles)
    .where(eq(candidateProfiles.userId, (
      await db.select({ id: users.id }).from(users).where(eq(users.email, email))
    )[0]?.id || ''
    ));

  // Delete user
  const result = await db.delete(users)
    .where(eq(users.email, email))
    .returning();

  if (result.length > 0) {
    console.log('✅ Test user deleted:', result[0].id);
  } else {
    console.log('⚠️  Test user not found');
  }
  process.exit(0);
}

cleanupTestUser195().catch(console.error);
