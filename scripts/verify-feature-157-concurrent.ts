/**
 * Direct API test for Feature #157: Concurrent form submission handling
 *
 * This test uses the signUp Server Action directly to simulate
 * concurrent registration attempts from multiple tabs.
 */

import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

const testEmail = `concurrent-api-test-${Date.now()}@example.com`;

async function cleanupTestUser(email: string) {
  await db.delete(users).where(eq(users.email, email));
}

async function checkUserCount(email: string): Promise<number> {
  const result = await db.select().from(users).where(eq(users.email, email));
  return result.length;
}

async function simulateConcurrentSignUp() {
  console.log('==================================================');
  console.log('Feature #157: Concurrent Form Submission Handling');
  console.log('Direct Server Action Test');
  console.log('==================================================');

  console.log('\n📧 Test Email:', testEmail);
  console.log('🔑 Test Password: TestPassword123');
  console.log('👤 Test Name: Concurrent Test User');

  // Cleanup first
  await cleanupTestUser(testEmail);
  console.log('\n🧹 Cleaned up any existing test users');

  // Prepare form data for both requests
  const formData1 = new FormData();
  formData1.append('email', testEmail);
  formData1.append('password', 'TestPassword123');
  formData1.append('name', 'Concurrent Test User');

  const formData2 = new FormData();
  formData2.append('email', testEmail);
  formData2.append('password', 'TestPassword123');
  formData2.append('name', 'Concurrent Test User');

  console.log('\n🔄 Simulating concurrent submissions...');

  // Import the signUp action
  const { signUp } = await import('./app/(login)/actions');

  // Submit both forms simultaneously
  const startTime = Date.now();

  const [result1, result2] = await Promise.all([
    signUp(formData1).catch(err => ({ error: err.message, isError: true })),
    signUp(formData2).catch(err => ({ error: err.message, isError: true }))
  ]);

  const endTime = Date.now();
  const duration = endTime - startTime;

  console.log(`\n⏱️  Both requests completed in ${duration}ms`);

  console.log('\n📊 Results:');
  console.log('\nRequest 1:');
  if (result1.error) {
    console.log(`  ❌ Error: ${result1.error}`);
  } else if (result1.isError) {
    console.log(`  ❌ Exception: ${result1.error}`);
  } else {
    console.log(`  ✅ Success (would redirect to dashboard)`);
  }

  console.log('\nRequest 2:');
  if (result2.error) {
    console.log(`  ❌ Error: ${result2.error}`);
  } else if (result2.isError) {
    console.log(`  ❌ Exception: ${result2.error}`);
  } else {
    console.log(`  ✅ Success (would redirect to dashboard)`);
  }

  // Check database
  const userCount = await checkUserCount(testEmail);
  console.log(`\n🗄️  Database check:`);
  console.log(`  Users with email "${testEmail}": ${userCount}`);

  // Verify results
  console.log('\n✅ Verification:');

  let allTestsPassed = true;

  // Test 1: One succeeded, one failed
  const oneSucceeded = (result1.error || result1.isError) !== (result2.error || result2.isError);
  if (oneSucceeded) {
    console.log('  ✅ One request succeeded, one failed');
  } else {
    console.log('  ❌ FAILED: Both requests had same result');
    allTestsPassed = false;
  }

  // Test 2: Error message is user-friendly
  const failedResult = (result1.error || result1.isError) ? result1 : result2;
  const hasFriendlyError = failedResult.error?.includes('already exists') ||
                           failedResult.error?.includes('sign in');

  if (hasFriendlyError) {
    console.log('  ✅ Error message is user-friendly:', failedResult.error);
  } else if (failedResult.isError) {
    console.log('  ⚠️  Warning: Error was exception (redirect):', failedResult.error);
    console.log('      This is expected behavior - successful request redirects');
  } else {
    console.log('  ❌ FAILED: Error message not user-friendly');
    allTestsPassed = false;
  }

  // Test 3: Only one user in database
  if (userCount === 1) {
    console.log('  ✅ Only one user created in database');
  } else {
    console.log(`  ❌ FAILED: ${userCount} users created in database`);
    allTestsPassed = false;
  }

  // Cleanup
  await cleanupTestUser(testEmail);
  console.log('\n🧹 Cleaned up test user');

  console.log('\n==================================================');
  if (allTestsPassed) {
    console.log('✅ ALL TESTS PASSED');
  } else {
    console.log('❌ SOME TESTS FAILED');
  }
  console.log('==================================================\n');

  return allTestsPassed;
}

// Run the test
simulateConcurrentSignUp()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ Test error:', error);
    process.exit(1);
  });
