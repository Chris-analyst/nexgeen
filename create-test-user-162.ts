import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = 'test-delete-162@nexgeen.test';
  const password = 'TestUser123!';
  const name = 'Test User 162 for Deletion';

  // Create new student user
  const passwordHash = await hash(password, 10);
  const newUser = await db.insert(users).values({
    email,
    passwordHash,
    name,
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log('✓ Created test user:', email);
  console.log('  Password:', password);
  console.log('  User ID:', newUser[0].id);

  return newUser[0];
}

createTestUser().catch(console.error);
