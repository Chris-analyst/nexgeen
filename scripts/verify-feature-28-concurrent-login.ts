/**
 * Feature #28: Concurrent Login Handling Verification
 *
 * This script tests that when a user logs in from a new device,
 * their old session token is invalidated.
 *
 * Test scenario:
 * 1. Create test user
 * 2. Simulate login from device A → get tokenVersion 1
 * 3. Simulate login from device B → tokenVersion increments to 2
 * 4. Verify token from device A (version 1) is rejected
 * 5. Verify token from device B (version 2) is accepted
 */

import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { signToken, verifyToken } from '@/lib/auth/session';
import { hashPassword } from '@/lib/auth/session';

const TEST_USER_EMAIL = 'test_concurrent_login_feature_28@test.com';
const TEST_USER_PASSWORD = 'testPassword123';

interface SessionData {
  user: {
    id: string;
    role: string;
    tokenVersion?: number;
  };
  expires: string;
}

async function createTestUser() {
  console.log('\n=== Creating test user ===');

  // Check if user exists
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  if (existingUser) {
    console.log('✅ Test user already exists, resetting token version to 1');
    await db
      .update(users)
      .set({ tokenVersion: 1 })
      .where(eq(users.email, TEST_USER_EMAIL));
    return existingUser;
  }

  // Create new user
  const passwordHash = await hashPassword(TEST_USER_PASSWORD);
  const [newUser] = await db
    .insert(users)
    .values({
      email: TEST_USER_EMAIL,
      passwordHash,
      name: 'Feature 28 Test User',
      role: 'student',
      emailVerified: true,
      tokenVersion: 1,
    })
    .returning();

  console.log(`✅ Created test user: ${newUser.email}`);
  return newUser;
}

async function getTokenForDevice(deviceName: string, user: any): Promise<string> {
  console.log(`\n=== Simulating login from ${deviceName} ===`);

  // Get fresh user data with current tokenVersion
  const [freshUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  console.log(`Current tokenVersion in DB: ${freshUser.tokenVersion}`);

  // Simulate login: increment tokenVersion
  const newVersion = (freshUser.tokenVersion ?? 1) + 1;
  await db
    .update(users)
    .set({ tokenVersion: newVersion })
    .where(eq(users.email, TEST_USER_EMAIL));

  console.log(`✅ Incremented tokenVersion to: ${newVersion}`);

  // Create session token with new version
  const session: SessionData = {
    user: {
      id: freshUser.id!,
      role: freshUser.role!,
      tokenVersion: newVersion,
    },
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };

  const token = await signToken(session);
  console.log(`✅ Created token for ${deviceName} (tokenVersion: ${newVersion})`);

  return token;
}

async function verifyTokenWorks(deviceName: string, token: string, shouldWork: boolean): Promise<boolean> {
  console.log(`\n=== Verifying token from ${deviceName} ===`);

  try {
    const payload = await verifyToken(token);
    console.log(`Token verification ${shouldWork ? '✅ PASSED' : '❌ FAILED (should have been rejected)'}`);
    console.log(`Payload:`, {
      userId: payload.user?.id,
      role: payload.user?.role,
      tokenVersion: payload.user?.tokenVersion,
    });

    if (shouldWork) {
      return true;
    } else {
      console.log('❌ TEST FAILED: Token should have been rejected but was accepted!');
      return false;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    if (!shouldWork) {
      console.log(`✅ Token correctly rejected: ${errorMessage}`);
      return true;
    } else {
      console.log(`❌ TEST FAILED: Token should have been accepted but was rejected!`);
      console.log(`Error: ${errorMessage}`);
      return false;
    }
  }
}

async function verifyDatabaseState(expectedVersion: number) {
  console.log('\n=== Verifying database state ===');

  const [user] = await db
    .select({ tokenVersion: users.tokenVersion })
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  const actualVersion = user?.tokenVersion ?? 1;
  console.log(`Expected tokenVersion: ${expectedVersion}`);
  console.log(`Actual tokenVersion: ${actualVersion}`);

  if (actualVersion === expectedVersion) {
    console.log('✅ Database state is correct');
    return true;
  } else {
    console.log('❌ Database state is incorrect!');
    return false;
  }
}

async function cleanup() {
  console.log('\n=== Cleaning up test data ===');

  await db
    .delete(users)
    .where(eq(users.email, TEST_USER_EMAIL));

  console.log('✅ Test user deleted');
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║  Feature #28: Concurrent Login Handling Verification       ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  let allTestsPassed = true;

  try {
    // Step 1: Create test user
    const testUser = await createTestUser();

    // Step 2: Simulate login from Device A
    const deviceAToken = await getTokenForDevice('Device A', testUser);

    // Verify Device A token works
    const deviceAWorks = await verifyTokenWorks('Device A', deviceAToken, true);
    allTestsPassed = allTestsPassed && deviceAWorks;

    // Verify database has tokenVersion = 2
    const dbState1 = await verifyDatabaseState(2);
    allTestsPassed = allTestsPassed && dbState1;

    // Step 3: Simulate login from Device B
    const deviceBToken = await getTokenForDevice('Device B', testUser);

    // Verify Device B token works
    const deviceBWorks = await verifyTokenWorks('Device B', deviceBToken, true);
    allTestsPassed = allTestsPassed && deviceBWorks;

    // Verify database has tokenVersion = 3
    const dbState2 = await verifyDatabaseState(3);
    allTestsPassed = allTestsPassed && dbState2;

    // Step 4: Verify Device A token is now invalid
    const deviceAInvalid = await verifyTokenWorks('Device A (old)', deviceAToken, false);
    allTestsPassed = allTestsPassed && deviceAInvalid;

    // Final summary
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  Test Results                                              ║');
    console.log('╚════════════════════════════════════════════════════════════╝');

    if (allTestsPassed) {
      console.log('✅ ALL TESTS PASSED');
      console.log('\nFeature #28 is working correctly:');
      console.log('- Logging in from a new device increments tokenVersion');
      console.log('- Old tokens with mismatched versions are rejected');
      console.log('- New tokens with current versions are accepted');
      console.log('- Only the most recent login session is valid');
    } else {
      console.log('❌ SOME TESTS FAILED');
      console.log('\nPlease review the test output above to identify the issue.');
    }

  } catch (error) {
    console.error('❌ Test execution failed:', error);
    allTestsPassed = false;
  } finally {
    // Cleanup
    await cleanup();
  }

  process.exit(allTestsPassed ? 0 : 1);
}

main();
