import { db } from '../lib/db/drizzle';
import { passwordResetTokens, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const email = 'test-reset-175-regression@example.com';

  // Get user first
  const [user] = await db.select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    console.log('No user found with email:', email);
    process.exit(1);
  }

  // Get the most recent reset token
  const [token] = await db.select({
    token: passwordResetTokens.token,
    expiresAt: passwordResetTokens.expiresAt,
    consumed: passwordResetTokens.consumed,
  })
  .from(passwordResetTokens)
  .where(eq(passwordResetTokens.userId, user.id))
  .orderBy(passwordResetTokens.createdAt)
  .limit(1);

  if (!token) {
    console.log('No reset token found for user:', user.id);
    process.exit(1);
  }

  console.log('Token found:');
  console.log('Token:', token.token);
  console.log('Expires at:', token.expiresAt);
  console.log('Consumed:', token.consumed);
  console.log('');
  console.log('Reset link:', `http://localhost:3000/auth/reset-password/confirm?token=${token.token}`);

  process.exit(0);
}

main().catch(console.error);
