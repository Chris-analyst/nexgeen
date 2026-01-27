import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser() {
  const email = 'test_duplicate_feature_14@example.com';

  console.log(`\n=== Cleaning up test user for Feature #14 ===`);
  console.log(`Deleting user: ${email}`);

  const result = await db
    .delete(users)
    .where(eq(users.email, email))
    .returning();

  if (result.length > 0) {
    console.log(`✓ Test user deleted successfully\n`);
    console.log('=== Cleanup Complete ===\n');
  } else {
    console.log(`✗ No user found with email: ${email}\n`);
  }

  process.exit(0);
}

cleanupTestUser().catch(console.error);
