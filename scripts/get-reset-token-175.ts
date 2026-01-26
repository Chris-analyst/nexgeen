import { db } from './lib/db/drizzle';
import { passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getLatestResetToken() {
  const [token] = await db.select()
    .from(passwordResetTokens)
    .orderBy(passwordResetTokens.createdAt)
    .limit(1);

  if (token) {
    console.log('Latest reset token:', token.token);
    console.log('Expires at:', token.expiresAt);
    console.log('Consumed:', token.consumed);
    console.log('\nReset Link:');
    console.log(`http://localhost:3000/auth/reset-password/confirm?token=${token.token}`);
  } else {
    console.log('No reset token found');
  }

  process.exit(0);
}

getLatestResetToken().catch(console.error);
