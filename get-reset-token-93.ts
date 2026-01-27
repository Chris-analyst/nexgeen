/**
 * Get the most recent reset token for Feature #93 testing
 */

import { db } from './lib/db/drizzle';
import { passwordResetTokens } from './lib/db/schema';
import { desc } from 'drizzle-orm';

const TEST_EMAIL = 'feature93-test-1769526063595@example.com';

async function getResetToken() {
  console.log('========================================');
  console.log('FETCHING RESET TOKEN FOR FEATURE #93');
  console.log('========================================');

  // Get the most recent reset token
  const [tokens] = await db.select()
    .from(passwordResetTokens)
    .orderBy(desc(passwordResetTokens.createdAt))
    .limit(1);

  if (!tokens) {
    console.log('❌ No reset token found in database');
    console.log('Please request a password reset first.');
    process.exit(1);
  }

  const resetLink = `http://localhost:3000/auth/reset-password/confirm?token=${tokens.token}`;

  console.log('✅ Reset token found!');
  console.log('');
  console.log('RESET LINK:');
  console.log(resetLink);
  console.log('');
  console.log('TOKEN DETAILS:');
  console.log(`Created: ${tokens.createdAt}`);
  console.log(`Expires: ${tokens.expiresAt}`);
  console.log(`Consumed: ${tokens.consumed}`);
  console.log('========================================');
}

getResetToken()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
