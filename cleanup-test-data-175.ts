import { db } from './lib/db/drizzle';
import { users, passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  const email = 'test-reset-175@example.com';

  // Get user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (user) {
    // Delete all password reset tokens for this user
    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id));
    console.log('Deleted password reset tokens for user');

    // Delete user
    await db.delete(users).where(eq(users.id, user.id));
    console.log('Deleted test user:', email);
  }

  console.log('\n✅ Cleanup complete');
  process.exit(0);
}

cleanupTestData().catch(console.error);
