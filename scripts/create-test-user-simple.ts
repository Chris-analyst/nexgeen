import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { eq } from 'drizzle-orm';

(async () => {
  await db.delete(users).where(eq(users.email, 'browser_test_feature_28@test.com'));
  const passwordHash = await hashPassword('TestPass123');
  const [newUser] = await db.insert(users).values({
    email: 'browser_test_feature_28@test.com',
    passwordHash,
    name: 'Browser Test User',
    role: 'student',
    emailVerified: true,
    tokenVersion: 1
  }).returning();
  console.log('User created:', newUser.email, 'ID:', newUser.id);
})();
