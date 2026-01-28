/**
 * Create test user for Feature #233 verification
 */

import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { hashPassword } from '../lib/auth/session';
import { eq } from 'drizzle-orm';

async function createTestUser() {
  console.log('Creating test user for Feature #233: Session timeout based on activity...');

  const testUser = {
    email: 'feature233@test.com',
    passwordHash: await hashPassword('Test1234!'),
    name: 'Feature 233 Test User',
    role: 'student',
    emailVerified: true,
  };

  try {
    // Check if user exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, testUser.email))
      .limit(1);

    if (existing.length > 0) {
      console.log('✅ Test user already exists:', testUser.email);
      console.log('   Password: Test1234!');
      return existing[0];
    }

    // Create new user
    const [user] = await db.insert(users).values(testUser).returning();
    console.log('✅ Test user created successfully!');
    console.log('   Email:', testUser.email);
    console.log('   Password: Test1234!');
    console.log('   User ID:', user.id);
    return user;
  } catch (error) {
    console.error('❌ Error creating test user:', error);
    throw error;
  }
}

createTestUser()
  .then(() => {
    console.log('\n✅ Test user ready for Feature #233 verification');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Failed to create test user:', error);
    process.exit(1);
  });
