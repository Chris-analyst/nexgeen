import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { hashPassword } from '../lib/auth/session';

const TEST_EMAIL = 'feature_75_test@example.com';
const TEST_PASSWORD = 'password123';
const TEST_NAME = 'Feature 75 Test User';

async function createTestUser() {
  try {
    const passwordHash = await hashPassword(TEST_PASSWORD);

    const [newUser] = await db.insert(users).values({
      email: TEST_EMAIL,
      passwordHash,
      name: TEST_NAME,
      role: 'student',
      emailVerified: true
    }).returning();

    console.log('✅ Test user created successfully!');
    console.log('Email:', TEST_EMAIL);
    console.log('Password:', TEST_PASSWORD);
    console.log('User ID:', newUser.id);
  } catch (error: any) {
    if (error.code === '23505') {
      console.log('ℹ️  Test user already exists');
      console.log('Email:', TEST_EMAIL);
      console.log('Password:', TEST_PASSWORD);
    } else {
      console.error('❌ Error creating test user:', error);
    }
  }
}

createTestUser();
