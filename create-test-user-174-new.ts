/**
 * Create a test user WITHOUT an avatar for Feature #174 verification
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

const TEST_USER = {
  email: `feature174-${Date.now()}@nexgeen.test`,
  name: 'Feature 174 No Avatar',
  password: 'Test123456!',
  avatarUrl: null,
  role: 'student',
};

async function createTestUser() {
  const passwordHash = await hash(TEST_USER.password, 10);

  const result = await db
    .insert(users)
    .values({
      email: TEST_USER.email,
      name: TEST_USER.name,
      passwordHash,
      role: TEST_USER.role as any,
      avatarUrl: null,
      emailVerified: true,
    })
    .returning({
      id: users.id,
      email: users.email,
    });

  console.log('Created user:', result[0].email);
  console.log('Password: Test123456!');
  return result[0];
}

createTestUser().then(() => process.exit(0));
