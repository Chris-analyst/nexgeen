import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hashPassword } from './lib/auth/session';

async function createTestUser() {
  const email = 'test-session-refresh@example.com';
  const password = 'TestPass123';

  const passwordHash = await hashPassword(password);

  const [user] = await db.insert(users).values({
    email,
    passwordHash,
    name: 'Session Refresh Test User',
    role: 'student'
  }).returning();

  console.log('Created test user:');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', user.id);
  console.log('\nYou can now login with these credentials to test session refresh.');
}

createTestUser().then(() => process.exit(0));
