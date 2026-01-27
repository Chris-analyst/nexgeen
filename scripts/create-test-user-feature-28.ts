/**
 * Create test user for Feature #28 browser testing
 */

import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { hashPassword } from '@/lib/auth/session';
import { eq } from 'drizzle-orm';

const TEST_USER_EMAIL = 'browser_test_feature_28@test.com';
const TEST_USER_PASSWORD = 'TestPass123';

async function main() {
  console.log('Creating test user for browser testing...');

  // Delete existing user if present
  await db
    .delete(users)
    .where(eq(users.email, TEST_USER_EMAIL));

  // Create new user
  const passwordHash = await hashPassword(TEST_USER_PASSWORD);
  const [newUser] = await db
    .insert(users)
    .values({
      email: TEST_USER_EMAIL,
      passwordHash,
      name: 'Browser Test User Feature 28',
      role: 'student',
      emailVerified: true,
      tokenVersion: 1,
    })
    .returning();

  console.log(`✅ Created test user: ${newUser.email}`);
  console.log(`   Password: ${TEST_USER_PASSWORD}`);
  console.log(`   Token Version: ${newUser.tokenVersion}`);
}

main().catch(console.error);
