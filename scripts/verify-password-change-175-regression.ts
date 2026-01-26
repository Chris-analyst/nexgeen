import { db } from './lib/db/drizzle';
import { users, passwordResetTokens } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function main() {
  const email = 'test-reset-175-regression@example.com';
  const oldPassword = 'oldPassword123';
  const newPassword = 'newPassword123';

  // Get user
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  console.log('✅ User found:', user.id);

  // Verify old password doesn't work
  const oldPasswordValid = await bcrypt.compare(oldPassword, user.passwordHash);
  if (oldPasswordValid) {
    console.log('❌ Old password still works - password was NOT changed!');
    process.exit(1);
  }
  console.log('✅ Old password no longer works');

  // Verify new password works
  const newPasswordValid = await bcrypt.compare(newPassword, user.passwordHash);
  if (!newPasswordValid) {
    console.log('❌ New password does not work - password was NOT changed correctly!');
    process.exit(1);
  }
  console.log('✅ New password works - password was changed successfully');

  // Check token was consumed
  const [token] = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.userId, user.id)).limit(1);

  if (!token) {
    console.log('⚠️  Token not found (may have been deleted)');
  } else {
    if (token.consumed) {
      console.log('✅ Token was marked as consumed');
      console.log('   Consumed at:', token.consumedAt);
    } else {
      console.log('❌ Token was NOT marked as consumed');
      process.exit(1);
    }
  }

  console.log('');
  console.log('✅✅✅ ALL CHECKS PASSED ✅✅✅');
  console.log('Password reset feature is working correctly!');

  process.exit(0);
}

main().catch(console.error);
