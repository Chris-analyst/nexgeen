/**
 * Test script for Feature #157: Concurrent form submission handling
 *
 * This script simulates two registration requests with the same email
 * submitted simultaneously to test concurrent submission handling.
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from './lib/auth/session';
import { randomUUID } from 'crypto';

interface TestUser {
  email: string;
  name: string;
  passwordHash: string;
  role: string;
  emailVerified: boolean;
}

async function cleanupTestUsers(email: string) {
  console.log(`\n🧹 Cleaning up test users with email: ${email}`);
  const deleted = await db.delete(users).where(eq(users.email, email));
  console.log(`✅ Cleanup complete`);
  return deleted;
}

async function checkUserExists(email: string): Promise<boolean> {
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return existing.length > 0;
}

async function countUsersWithEmail(email: string): Promise<number> {
  const result = await db.select().from(users).where(eq(users.email, email));
  return result.length;
}

async function simulateConcurrentRegistration(email: string): Promise<{
  success: boolean;
  results: any[];
  userCount: number;
  error?: string;
}> {
  console.log(`\n🔄 Simulating concurrent registrations for: ${email}`);

  const testUserData: TestUser = {
    email,
    name: `Test User ${email.split('@')[0]}`,
    passwordHash: await hashPassword('TestPassword123'),
    role: 'student',
    emailVerified: false
  };

  // Simulate two simultaneous registration requests
  const promises = [
    db.insert(users).values(testUserData).returning().catch(err => ({
      error: err.message,
      code: err.code,
      detail: err.detail
    })),
    db.insert(users).values(testUserData).returning().catch(err => ({
      error: err.message,
      code: err.code,
      detail: err.detail
    }))
  ];

  const results = await Promise.all(promises);

  // Count how many users were actually created
  const userCount = await countUsersWithEmail(email);

  console.log(`\n📊 Results:`);
  console.log(`  Request 1: ${results[0].error ? '❌ Error' : '✅ Success'}`);
  if (results[0].error) {
    console.log(`    Error: ${results[0].error}`);
    console.log(`    Code: ${results[0].code}`);
    console.log(`    Detail: ${results[0].detail}`);
  } else {
    console.log(`    User ID: ${results[0][0]?.id}`);
  }

  console.log(`  Request 2: ${results[1].error ? '❌ Error' : '✅ Success'}`);
  if (results[1].error) {
    console.log(`    Error: ${results[1].error}`);
    console.log(`    Code: ${results[1].code}`);
    console.log(`    Detail: ${results[1].detail}`);
  } else {
    console.log(`    User ID: ${results[1][0]?.id}`);
  }

  console.log(`  Users created in database: ${userCount}`);

  // Verify: Only one user should exist
  if (userCount === 1) {
    console.log(`\n✅ TEST PASSED: Concurrent submission prevented correctly`);
    return { success: true, results, userCount };
  } else if (userCount === 0) {
    console.log(`\n❌ TEST FAILED: No users created (both failed)`);
    return { success: false, results, userCount, error: 'No users created' };
  } else {
    console.log(`\n❌ TEST FAILED: Multiple users created (${userCount}) - race condition detected`);
    return { success: false, results, userCount, error: 'Race condition: multiple users created' };
  }
}

async function runTest() {
  const testEmail = `test-concurrent-${Date.now()}@example.com`;

  console.log('==================================================');
  console.log('Feature #157: Concurrent Form Submission Handling');
  console.log('==================================================');

  // Cleanup first
  await cleanupTestUsers(testEmail);

  // Verify no users exist
  const existsBefore = await checkUserExists(testEmail);
  console.log(`\n1. Pre-test check: User exists? ${existsBefore ? '❌ YES' : '✅ NO'}`);

  if (existsBefore) {
    console.log('⚠️  Warning: Test user already exists, cleaning up...');
    await cleanupTestUsers(testEmail);
  }

  // Simulate concurrent registrations
  const testResult = await simulateConcurrentRegistration(testEmail);

  // Verify final state
  const existsAfter = await checkUserExists(testEmail);
  const countAfter = await countUsersWithEmail(testEmail);

  console.log(`\n2. Post-test check:`);
  console.log(`   User exists? ${existsAfter ? '✅ YES' : '❌ NO'}`);
  console.log(`   Total users: ${countAfter}`);

  console.log(`\n3. Test result: ${testResult.success ? '✅ PASSED' : '❌ FAILED'}`);

  if (!testResult.success) {
    console.log(`   Error: ${testResult.error}`);
  }

  // Cleanup
  await cleanupTestUsers(testEmail);

  console.log('\n==================================================');
  console.log('Test Complete');
  console.log('==================================================\n');

  return testResult;
}

// Run the test
runTest()
  .then(result => {
    if (result.success) {
      console.log('✅ All tests passed!');
      process.exit(0);
    } else {
      console.log('❌ Tests failed!');
      process.exit(1);
    }
  })
  .catch(error => {
    console.error('❌ Test error:', error);
    process.exit(1);
  });
