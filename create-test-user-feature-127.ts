/**
 * Create test user for Feature #127 cart persistence testing
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

const TEST_EMAIL = 'feature127@test.com';
const TEST_PASSWORD = 'test123456';

async function createUser() {
  console.log('Creating test user for Feature #127...');

  try {
    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.email, TEST_EMAIL)
    });

    if (existingUser) {
      console.log('✓ Test user already exists:', TEST_EMAIL);
      console.log('  User ID:', existingUser.id);
      return existingUser.id;
    }

    // Create new user
    const hashedPassword = await hash(TEST_PASSWORD, 10);
    const newUser = await db.insert(users).values({
      email: TEST_EMAIL,
      passwordHash: hashedPassword,
      name: 'Feature 127 Test User'
    }).returning();

    console.log('✓ Test user created successfully!');
    console.log('  Email:', TEST_EMAIL);
    console.log('  Password:', TEST_PASSWORD);
    console.log('  User ID:', newUser[0].id);

    return newUser[0].id;
  } catch (error) {
    console.error('✗ Failed to create test user:', error);
    throw error;
  }
}

createUser()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
