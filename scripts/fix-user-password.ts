import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function main() {
  const testEmail = 'feature66_1769362743751@test.com';
  const testPassword = 'testpass123';

  // Hash password properly
  const passwordHash = await bcrypt.hash(testPassword, 10);

  // Update user with correct hash
  const [updatedUser] = await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.email, testEmail))
    .returning();

  console.log('✅ Updated user with correct password hash');
  console.log('User:', updatedUser.email);
  console.log('Password:', testPassword);
}

main().catch(console.error);
