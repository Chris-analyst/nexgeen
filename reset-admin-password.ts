import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function resetAdminPassword() {
  const email = 'feature256900@test.com';
  const newPassword = 'Test123!';

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const [updated] = await db.update(users)
    .set({ passwordHash: hashedPassword })
    .where(eq(users.email, email))
    .returning();

  if (updated) {
    console.log('Password reset successful for:');
    console.log('  Name:', updated.name);
    console.log('  Email:', updated.email);
    console.log('  New Password:', newPassword);
  } else {
    console.log('User not found');
  }

  process.exit(0);
}

resetAdminPassword().catch(console.error);
