import { db } from '../lib/db/drizzle';
import { passwordResetTokens, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const email = 'test-reset-175-regression@example.com';

  // Get user
  const [user] = await db.select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  // Get all tokens for this user
  const tokens = await db.select({
    token: passwordResetTokens.token,
    expiresAt: passwordResetTokens.expiresAt,
    consumed: passwordResetTokens.consumed,
    consumedAt: passwordResetTokens.consumedAt,
  })
  .from(passwordResetTokens)
  .where(eq(passwordResetTokens.userId, user.id));

  console.log('📊 Token Analysis for User:', email);
  console.log('Total tokens:', tokens.length);
  console.log('');

  tokens.forEach((t, i) => {
    const isExpired = new Date() > new Date(t.expiresAt);
    console.log(`Token ${i + 1}:`);
    console.log('  Token:', t.token.substring(0, 20) + '...');
    console.log('  Expires:', t.expiresAt);
    console.log('  Expired:', isExpired);
    console.log('  Consumed:', t.consumed);
    console.log('  Consumed At:', t.consumedAt || 'N/A');
    console.log('');
  });

  // Find the valid token we used
  const validToken = tokens.find(t => t.token === '96e9110898c4819fe19b23f505877b6259923ae20bcc687de84c8de13566ba16');
  if (validToken) {
    console.log('✅ Valid token found and marked as consumed:', validToken.consumed);
  }

  // Find the expired token
  const expiredToken = tokens.find(t => t.token === 'adefacb5ab168ac9971889c800f0570307add4e9df66df156e92b67394d8216a');
  if (expiredToken) {
    const isExpired = new Date() > new Date(expiredToken.expiresAt);
    console.log('✅ Expired token found and is expired:', isExpired);
    console.log('   Expired token consumed:', expiredToken.consumed);
  }

  process.exit(0);
}

main().catch(console.error);
