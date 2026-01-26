import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq, or, like } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #246');

  const testEmails = [
    'admin246@nexgeen.com',
    'john.smith246@example.com',
    'sakura.tanaka246@example.com',
    'maria.garcia246@example.com',
    'ahmed.hassan246@example.com',
    'li.wei246@example.com',
    'emma.johnson246@example.com',
    'james.wilson246@example.com',
    'yuki.sato246@example.com',
  ];

  for (const email of testEmails) {
    // Delete candidate profile first (foreign key)
    await db.delete(candidateProfiles)
      .where(eq(candidateProfiles.userId, (
        await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1)
      )[0]?.id || ''))
      .catch(() => {});

    // Delete user
    await db.delete(users).where(eq(users.email, email));
    console.log(`✓ Deleted: ${email}`);
  }

  console.log('\n✅ Test data cleanup complete!');
  process.exit(0);
}

cleanupTestData().catch((error) => {
  console.error('Error cleaning up test data:', error);
  process.exit(1);
});
