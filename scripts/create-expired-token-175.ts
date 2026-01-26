import { db } from './lib/db/drizzle';
import { passwordResetTokens, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

async function createExpiredToken() {
  const email = 'test-reset-175@example.com';

  // Get the user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('User not found');
    process.exit(1);
  }

  // Create an expired token (expired 1 hour ago)
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago

  await db.insert(passwordResetTokens).values({
    token,
    userId: user.id,
    expiresAt,
    consumed: false,
  });

  console.log('Expired reset token created!');
  console.log('Token:', token);
  console.log('Expired at:', expiresAt.toISOString());
  console.log('\nReset Link (should be expired):');
  console.log(`http://localhost:3000/auth/reset-password/confirm?token=${token}`);

  process.exit(0);
}

createExpiredToken().catch(console.error);
