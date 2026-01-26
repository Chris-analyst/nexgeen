/**
 * Get the most recent password reset token for testing
 */

import { db } from '../lib/db/drizzle';
import { passwordResetTokens } from '../lib/db/schema';
import { desc } from 'drizzle-orm';

async function getToken() {
  const [token] = await db.select()
    .from(passwordResetTokens)
    .orderBy(desc(passwordResetTokens.createdAt))
    .limit(1);

  if (!token) {
    console.log('No reset token found');
    process.exit(1);
  }

  console.log('=== Most Recent Reset Token ===');
  console.log('Token:', token.token);
  console.log('User ID:', token.userId);
  console.log('Consumed:', token.consumed);
  console.log('Consumed At:', token.consumedAt || 'N/A');
  console.log('Expires At:', token.expiresAt);
  console.log('Created At:', token.createdAt);
  console.log('================================');
  console.log('');
  console.log('Reset Link:', `http://localhost:3000/auth/reset-password/confirm?token=${token.token}`);
}

getToken().catch(console.error);
