/**
 * Create test user for Feature #35 testing
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

async function createTestUser() {
  const email = `feature35_test_${Date.now()}@test.com`;
  const password = await hash('test123456', 10);

  const user = await db.insert(users).values({
    email,
    passwordHash: password,
    name: 'Feature 35 Test User',
    role: 'student',
    emailVerified: true,
  }).returning();

  console.log(`✅ Created test user:`);
  console.log(`   Email: ${email}`);
  console.log(`   Password: test123456`);
  console.log(`   User ID: ${user[0].id}`);
}

createTestUser().catch(console.error);
