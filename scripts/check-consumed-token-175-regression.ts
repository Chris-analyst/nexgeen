import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function main() {
  const email = 'test-reset-175-regression@example.com';
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (!user) {
    console.log('❌ User not found');
    process.exit(1);
  }

  // Verify password is still newPassword123 (not changed to yetAnotherPassword123)
  const newPasswordValid = await bcrypt.compare('newPassword123', user.passwordHash);
  const yetAnotherPasswordValid = await bcrypt.compare('yetAnotherPassword123', user.passwordHash);

  if (newPasswordValid && !yetAnotherPasswordValid) {
    console.log('✅ Password was NOT changed by consumed token');
    console.log('✅ Current password: newPassword123');
    process.exit(0);
  } else {
    console.log('❌ Password was changed - security issue!');
    process.exit(1);
  }
}

main().catch(console.error);
