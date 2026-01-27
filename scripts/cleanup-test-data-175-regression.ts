import { db } from '../lib/db/drizzle';
import { users, passwordResetTokens } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const email = 'test-reset-175-regression@example.com';

  // Get user
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

  if (user) {
    // Delete all reset tokens for this user
    await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id));
    console.log('✅ Reset tokens deleted');

    // Delete user
    await db.delete(users).where(eq(users.email, email));
    console.log('✅ Test user deleted');
  }

  console.log('');
  console.log('✅ Cleanup complete');

  process.exit(0);
}

main().catch(console.error);
