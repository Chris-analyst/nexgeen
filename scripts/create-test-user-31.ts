import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';

async function createTestUser() {
  const passwordHash = await hashPassword('TestPassword123!');

  const [user] = await db.insert(users).values({
    email: 'feature_31_test@example.com',
    passwordHash,
    name: 'Feature 31 Test User',
    role: 'student',
    emailVerified: true
  }).returning();

  console.log('Test user created:', user.id, user.email);
  return user;
}

createTestUser()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
