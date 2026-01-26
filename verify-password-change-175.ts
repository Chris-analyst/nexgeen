import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { comparePasswords } from './lib/auth/session';

async function verifyPasswordChange() {
  const email = 'test-reset-175@example.com';

  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('User not found');
    process.exit(1);
  }

  const oldPasswordWorks = await comparePasswords('oldPassword123', user.passwordHash);
  const newPasswordWorks = await comparePasswords('newPassword123', user.passwordHash);

  console.log('User:', email);
  console.log('Old password works:', oldPasswordWorks);
  console.log('New password works:', newPasswordWorks);

  if (!oldPasswordWorks && newPasswordWorks) {
    console.log('\n✅ SUCCESS: Password was successfully changed!');
    console.log('The old password no longer works and the new password works.');
  } else {
    console.log('\n❌ FAILURE: Password change did not work as expected');
  }

  process.exit(0);
}

verifyPasswordChange().catch(console.error);
