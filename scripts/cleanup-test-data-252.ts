import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

/**
 * Cleanup test data for Feature #252
 */

async function cleanupTestData252() {
  console.log('Cleaning up test data for Feature #252...\n');

  const testEmails = [
    'test-252-comma@example.com',
    'test-252-quotes@example.com',
    'test-252-newlines@example.com',
    'test-252-unicode@example.com',
    'test-252-mixed@example.com',
    'test-252-empty@example.com',
    'test-252-long@example.com',
  ];

  for (const email of testEmails) {
    // Delete candidate profiles (cascade will handle this, but let's be explicit)
    await db.delete(candidateProfiles).where(
      eq(candidateProfiles.userId, (
        db.select({ id: users.id }).from(users).where(eq(users.email, email))
      ) as any)
    );

    // Delete users
    const result = await db.delete(users).where(eq(users.email, email));

    console.log(`✓ Deleted test user: ${email}`);
  }

  console.log('\n========================================');
  console.log('CLEANUP COMPLETE');
  console.log('========================================');
}

// Execute if run directly
if (require.main === module) {
  cleanupTestData252()
    .then(() => {
      console.log('\n✓ Test data cleanup completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n✗ Error cleaning up test data:', error);
      process.exit(1);
    });
}

export { cleanupTestData252 };
