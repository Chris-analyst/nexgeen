import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function fixTestUser() {
  console.log('Fixing test user password...');

  const passwordHash = await bcrypt.hash('password123', 10);

  await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.email, 'test-feature-234@example.com'));

  console.log('✅ Password updated!');
  console.log('   Email: test-feature-234@example.com');
  console.log('   Password: password123');
  process.exit(0);
}

fixTestUser();
