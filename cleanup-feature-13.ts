import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq, or, like } from 'drizzle-orm';

async function cleanupFeature13() {
  const testEmails = [
    'test-password-validation-13@example.com',
    'valid-password-8chars-13@example.com',
    'short-password-6chars@example.com',
    'test-7chars@example.com',
    'true-7chars@example.com'
  ];

  for (const email of testEmails) {
    await db.delete(users).where(eq(users.email, email));
    console.log(`Deleted test user: ${email}`);
  }

  console.log('Feature 13 cleanup complete');
  process.exit(0);
}

cleanupFeature13().catch(console.error);
