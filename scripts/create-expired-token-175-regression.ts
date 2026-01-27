import { db } from '../lib/db/drizzle';
import { passwordResetTokens, users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

async function main() {
  const email = 'test-reset-175-regression@example.com';

  // Get user
  const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  // Create expired token (expired 2 hours ago)
  const expiredToken = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() - 2 * 60 * 60 * 1000); // 2 hours ago

  await db.insert(passwordResetTokens).values({
    token: expiredToken,
    userId: user.id,
    expiresAt,
    consumed: false,
  });

  console.log('✅ Expired token created');
  console.log('Token:', expiredToken);
  console.log('Expires at:', expiresAt);
  console.log('Expired:', true);
  console.log('');
  console.log('Test link:', `http://localhost:3000/auth/reset-password/confirm?token=${expiredToken}`);

  process.exit(0);
}

main().catch(console.error);
