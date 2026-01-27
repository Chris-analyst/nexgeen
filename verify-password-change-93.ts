/**
 * Verify password was actually changed in the database
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { comparePasswords } from './lib/auth/session';

const TEST_EMAIL = 'feature93-test-1769526063595@example.com';
const OLD_PASSWORD = 'originalpass123';
const NEW_PASSWORD = 'newpass12345';

async function verifyPasswordChange() {
  console.log('========================================');
  console.log('VERIFYING PASSWORD CHANGE FOR FEATURE #93');
  console.log('========================================');

  const [user] = await db.select().from(users).where(eq(users.email, TEST_EMAIL)).limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  const oldPasswordValid = await comparePasswords(OLD_PASSWORD, user.passwordHash);
  const newPasswordValid = await comparePasswords(NEW_PASSWORD, user.passwordHash);

  console.log('Password Verification Results:');
  console.log(`- Old password (${OLD_PASSWORD}): ${oldPasswordValid ? '❌ VALID (should be invalid)' : '✅ INVALID (correct)'}`);
  console.log(`- New password (${NEW_PASSWORD}): ${newPasswordValid ? '✅ VALID (correct)' : '❌ INVALID (should be valid)'}`);
  console.log('========================================');

  if (!oldPasswordValid && newPasswordValid) {
    console.log('✅ PASSWORD SUCCESSFULLY CHANGED IN DATABASE');
    return true;
  } else {
    console.log('❌ PASSWORD CHANGE VERIFICATION FAILED');
    return false;
  }
}

verifyPasswordChange()
  .then((success) => process.exit(success ? 0 : 1))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
