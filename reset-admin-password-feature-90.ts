import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function resetAdminPassword() {
  const email = 'feature256900@test.com';
  const newPassword = 'TestPassword123!';

  try {
    // Hash password
    const passwordHash = await hash(newPassword, 10);

    // Update password
    const [updated] = await db
      .update(users)
      .set({
        passwordHash,
        emailVerified: true,
      })
      .where(eq(users.email, email))
      .returning();

    console.log('✅ Admin password reset successfully!');
    console.log('Email:', email);
    console.log('New Password:', newPassword);
    console.log('User ID:', updated.id);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting password:', error);
    process.exit(1);
  }
}

resetAdminPassword();
