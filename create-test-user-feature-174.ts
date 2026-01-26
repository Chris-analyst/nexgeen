/**
 * Create a test user WITHOUT an avatar for Feature #174 verification
 *
 * Feature #174: Default avatar for users
 * - Users without avatar should show default image
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { hash } from 'bcryptjs';

const TEST_USER = {
  email: `feature174-no-avatar-${Date.now()}@nexgeen.test`,
  name: 'Feature 174 Test User - No Avatar',
  password: 'TestPassword123!',
  avatarUrl: null, // CRITICAL: No avatar set
  role: 'student',
};

async function createTestUser() {
  console.log('='.repeat(60));
  console.log('Creating test user WITHOUT avatar for Feature #174');
  console.log('='.repeat(60));

  try {
    // Check if user already exists
    const existing = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        avatarUrl: users.avatarUrl,
      })
      .from(users)
      .where((users) => users.email === TEST_USER.email)
      .limit(1);

    if (existing.length > 0) {
      console.log('\n✅ Test user already exists:');
      console.log(`   ID: ${existing[0].id}`);
      console.log(`   Email: ${existing[0].email}`);
      console.log(`   Name: ${existing[0].name}`);
      console.log(`   Avatar URL: ${existing[0].avatarUrl || 'NOT SET (as expected)'}`);
      console.log('\nYou can use this existing user for testing.');
      return existing[0];
    }

    // Hash password
    const passwordHash = await hash(TEST_USER.password, 10);

    // Insert user WITHOUT avatar
    const result = await db
      .insert(users)
      .values({
        email: TEST_USER.email,
        name: TEST_USER.name,
        passwordHash,
        role: TEST_USER.role as any,
        avatarUrl: TEST_USER.avatarUrl, // Explicitly null
        emailVerified: true,
      })
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        avatarUrl: users.avatarUrl,
      });

    const user = result[0];

    console.log('\n✅ Test user created successfully:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Avatar URL: ${user.avatarUrl || 'NOT SET (as expected)'}`);
    console.log('\n📝 Test credentials:');
    console.log(`   Email: ${TEST_USER.email}`);
    console.log(`   Password: ${TEST_USER.password}`);
    console.log('\n🎯 Verification Steps:');
    console.log('   1. Log in with this user');
    console.log('   2. Check the header - should see DEFAULT AVATAR (orange circle)');
    console.log('   3. Go to /dashboard/general - should see DEFAULT AVATAR');
    console.log('   4. Upload a custom avatar - should REPLACE the default');
    console.log('   5. Refresh page - custom avatar should persist');

    return user;

  } catch (error) {
    console.error('\n❌ Error creating test user:', error);
    throw error;
  }
}

createTestUser()
  .then(() => {
    console.log('\n' + '='.repeat(60));
    console.log('✅ Test user creation complete');
    console.log('='.repeat(60));
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n' + '='.repeat(60));
    console.error('❌ Test user creation failed');
    console.error('='.repeat(60));
    process.exit(1);
  });
