import { config } from 'dotenv';
import { hashPassword } from '@/lib/auth/session';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';

config();

async function createTestUser() {
  console.log('Creating test user for Feature #43 verification...');

  const hashedPassword = await hashPassword('test123456');

  const [user] = await db.insert(users).values({
    email: 'feature43@test.com',
    passwordHash: hashedPassword,
    role: 'student',
    name: 'Feature Test43'
  }).returning();

  console.log('✅ Test user created:', user.email);
  console.log('User ID:', user.id);
  console.log('Password: test123456');
}

createTestUser()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
