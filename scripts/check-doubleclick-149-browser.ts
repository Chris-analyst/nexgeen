/**
 * Regression Test for Feature #149: Double-Click Submit Prevention
 *
 * This test verifies that double-clicking the submit button
 * does NOT create duplicate user accounts.
 */

import { config } from 'dotenv';

// Load environment variables
config();

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

async function runDoubleClickTest() {
  console.log('========================================');
  console.log('Feature #149 Regression Test');
  console.log('Double-Click Submit Prevention');
  console.log('========================================\n');

  // Generate unique test email
  const timestamp = Date.now();
  const testEmail = `regression-149-${timestamp}@example.com`;
  const testName = `Regression Test 149 ${timestamp}`;

  console.log(`Test Email: ${testEmail}`);
  console.log(`Test Name: ${testName}\n`);

  // Navigate to sign-up page
  console.log('Step 1: Navigating to sign-up page...');
  const response = await fetch(`${BASE_URL}/sign-up`);
  if (!response.ok) {
    throw new Error(`Failed to load sign-up page: ${response.status}`);
  }
  console.log('✅ Sign-up page loaded\n');

  // Simulate double-click by making two rapid requests
  console.log('Step 2: Simulating double-click with 10ms delay...');

  const startTime = Date.now();
  let requestCount = 0;
  let firstRequestTime = 0;
  let secondRequestTime = 0;

  // Create form data
  const createFormData = () => {
    const formData = new FormData();
    formData.append('name', testName);
    formData.append('email', testEmail);
    formData.append('password', 'TestPass123');
    return formData;
  };

  // First click
  const firstClick = async () => {
    const clickTime = Date.now();
    console.log(`  First click at: ${clickTime}`);

    try {
      const formData = createFormData();
      const response = await fetch(`${BASE_URL}/sign-up`, {
        method: 'POST',
        body: formData,
        headers: {
          'Cookie': '' // No cookies for first request
        }
      });

      firstRequestTime = Date.now();
      requestCount++;
      console.log(`  Request #1 made at: ${firstRequestTime} (${firstRequestTime - clickTime}ms after click)`);

      return await response.text();
    } catch (error) {
      console.error('  First request failed:', error);
      throw error;
    }
  };

  // Second click (simulating double-click)
  const secondClick = async () => {
    const clickTime = Date.now();
    const delayFromFirstClick = clickTime - startTime;
    console.log(`  Second click at: ${clickTime} (${delayFromFirstClick}ms after first click)`);

    try {
      const formData = createFormData();
      const response = await fetch(`${BASE_URL}/sign-up`, {
        method: 'POST',
        body: formData,
        headers: {
          'Cookie': '' // No cookies
        }
      });

      secondRequestTime = Date.now();
      requestCount++;
      console.log(`  Request #2 made at: ${secondRequestTime} (${secondRequestTime - clickTime}ms after click)`);

      return await response.text();
    } catch (error) {
      console.error('  Second request failed:', error);
      throw error;
    }
  };

  // Execute double-click test
  const firstPromise = firstClick();
  await new Promise(resolve => setTimeout(resolve, 10)); // 10ms delay (typical double-click speed)
  const secondPromise = secondClick();

  await Promise.all([firstPromise, secondPromise]);

  console.log(`\n✅ Double-click simulation complete`);
  console.log(`  Total requests made: ${requestCount}`);

  // Wait a bit for database to settle
  console.log('\nStep 3: Waiting for database to settle...');
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Check database for duplicate users
  console.log('\nStep 4: Checking database for users...');

  const { db } = await import('./lib/db/drizzle');
  const { users } = await import('./lib/db/schema');
  const eq = await import('drizzle-orm').then(m => m.eq);

  const foundUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, testEmail));

  console.log(`\nDatabase Check Results:`);
  console.log(`  Email searched: ${testEmail}`);
  console.log(`  Users found: ${foundUsers.length}`);

  if (foundUsers.length === 0) {
    console.log('\n❌ FAIL: No users created');
    console.log('  Expected: 1 user');
    console.log('  Actual: 0 users');
    console.log('\n⚠️  The double-click prevention may have blocked BOTH submissions');
    console.log('  This could indicate the prevention is TOO aggressive');
    return false;
  } else if (foundUsers.length === 1) {
    console.log('\n✅ SUCCESS: Exactly ONE user record created');
    console.log('  Double-click prevention is WORKING!');
    console.log('\nUser Details:');
    console.log(`  - ID: ${foundUsers[0].id}`);
    console.log(`  - Name: ${foundUsers[0].name}`);
    console.log(`  - Email: ${foundUsers[0].email}`);
    console.log(`  - Role: ${foundUsers[0].role}`);
    console.log(`  - Created: ${foundUsers[0].createdAt}`);

    // Cleanup test user
    console.log('\nStep 5: Cleaning up test user...');
    await db.delete(users).where(eq(users.email, testEmail));
    console.log('✅ Test user deleted');

    return true;
  } else {
    console.log('\n❌ FAIL: Multiple users created!');
    console.log('  Expected: 1 user');
    console.log('  Actual: ' + foundUsers.length + ' users');
    console.log('\n⚠️  REGRESSION DETECTED!');
    console.log('  Double-click prevention is NOT working');
    console.log('  Duplicate accounts were created');

    // Cleanup duplicate users
    console.log('\nStep 5: Cleaning up duplicate test users...');
    await db.delete(users).where(eq(users.email, testEmail));
    console.log(`✅ Deleted ${foundUsers.length} test users`);

    return false;
  }
}

// Run the test
runDoubleClickTest()
  .then(success => {
    console.log('\n========================================');
    if (success) {
      console.log('RESULT: ✅ PASS (No Regression)');
      console.log('Feature #149 is working correctly');
    } else {
      console.log('RESULT: ❌ FAIL (Regression Found)');
      console.log('Feature #149 needs attention');
    }
    console.log('========================================\n');
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('\n========================================');
    console.error('ERROR: Test execution failed');
    console.error(error);
    console.error('========================================\n');
    process.exit(1);
  });
