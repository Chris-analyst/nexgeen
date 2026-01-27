/**
 * Feature #28: Concurrent Login Handling - Browser Verification
 *
 * This script tests the end-to-end user experience:
 * 1. Create test user and log in on first browser tab (Device A)
 * 2. Verify user can access dashboard
 * 3. Log in as same user in a second browser tab (Device B)
 * 4. Try to access dashboard from first tab (Device A)
 * 5. Verify first tab is redirected to login with session invalidated message
 */

import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { db } from '@/lib/db/drizzle';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { hashPassword } from '@/lib/auth/session';

const BASE_URL = 'http://localhost:3000';
const TEST_USER_EMAIL = 'browser_test_feature_28@test.com';
const TEST_USER_PASSWORD = 'TestPass123';

async function createTestUser() {
  console.log('\n=== Creating test user ===');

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
      name: 'Browser Test User',
      role: 'student',
      emailVerified: true,
      tokenVersion: 1,
    })
    .returning();

  console.log(`✅ Created test user: ${newUser.email}`);
  return newUser;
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
  console.log('║  Feature #28: Concurrent Login - Browser Verification       ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  const browser = await chromium.launch({ headless: false, slowMo: 500 });
  let allTestsPassed = true;

  try {
    // Create test user
    await createTestUser();

    // Create two browser contexts (simulating two devices)
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();

    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    // ========== STEP 1: Login on Device A ==========
    console.log('\n=== STEP 1: Login on Device A ===');
    await pageA.goto(`${BASE_URL}/sign-in`);

    // Fill in login form
    await pageA.fill('input[name="email"]', TEST_USER_EMAIL);
    await pageA.fill('input[name="password"]', TEST_USER_PASSWORD);
    await pageA.click('button[type="submit"]');

    // Wait for navigation to dashboard
    await pageA.waitForURL('**/dashboard', { timeout: 5000 });
    console.log('✅ Device A logged in successfully, redirected to dashboard');

    // Verify dashboard is accessible
    const dashboardTitleA = await pageA.textContent('h1');
    console.log(`✅ Device A dashboard title: "${dashboardTitleA}"`);

    // Get token version from database
    const [userAfterLoginA] = await db
      .select({ tokenVersion: users.tokenVersion })
      .from(users)
      .where(eq(users.email, TEST_USER_EMAIL))
      .limit(1);
    console.log(`✅ Token version after Device A login: ${userAfterLoginA?.tokenVersion}`);

    // ========== STEP 2: Login on Device B ==========
    console.log('\n=== STEP 2: Login on Device B ===');
    await pageB.goto(`${BASE_URL}/sign-in`);

    // Fill in login form
    await pageB.fill('input[name="email"]', TEST_USER_EMAIL);
    await pageB.fill('input[name="password"]', TEST_USER_PASSWORD);
    await pageB.click('button[type="submit"]');

    // Wait for navigation to dashboard
    await pageB.waitForURL('**/dashboard', { timeout: 5000 });
    console.log('✅ Device B logged in successfully, redirected to dashboard');

    // Verify dashboard is accessible
    const dashboardTitleB = await pageB.textContent('h1');
    console.log(`✅ Device B dashboard title: "${dashboardTitleB}"`);

    // Get token version from database
    const [userAfterLoginB] = await db
      .select({ tokenVersion: users.tokenVersion })
      .from(users)
      .where(eq(users.email, TEST_USER_EMAIL))
      .limit(1);
    console.log(`✅ Token version after Device B login: ${userAfterLoginB?.tokenVersion}`);

    // ========== STEP 3: Try to access dashboard from Device A ==========
    console.log('\n=== STEP 3: Try to access dashboard from Device A (old session) ===');

    // Navigate to dashboard on Device A
    await pageA.goto(`${BASE_URL}/dashboard`);

    // Check if redirected to login with session_invalidated error
    await pageA.waitForURL('**/sign-in**', { timeout: 5000 });
    const currentUrl = pageA.url();

    if (currentUrl.includes('error=session_invalidated')) {
      console.log('✅ Device A correctly redirected to login with session_invalidated error');

      // Check for the error message
      const errorMessage = await pageA.textContent('.bg-blue-50');
      if (errorMessage && errorMessage.includes('another device')) {
        console.log('✅ Session invalidated message displayed correctly');
        console.log(`   Message: "${errorMessage.trim()}"`);
      } else {
        console.log('❌ Session invalidated message not found!');
        allTestsPassed = false;
      }
    } else {
      console.log(`❌ Device A was NOT redirected to login! Current URL: ${currentUrl}`);
      allTestsPassed = false;
    }

    // ========== STEP 4: Verify Device B still works ==========
    console.log('\n=== STEP 4: Verify Device B still has access ===');

    // Navigate to dashboard on Device B
    await pageB.goto(`${BASE_URL}/dashboard`);

    // Should still be on dashboard (no redirect)
    const urlB = pageB.url();
    if (urlB.includes('/dashboard')) {
      console.log('✅ Device B still has access to dashboard');
    } else {
      console.log(`❌ Device B was redirected unexpectedly! URL: ${urlB}`);
      allTestsPassed = false;
    }

    // Close contexts
    await contextA.close();
    await contextB.close();

    // Final summary
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║  Browser Test Results                                      ║');
    console.log('╚════════════════════════════════════════════════════════════╝');

    if (allTestsPassed) {
      console.log('✅ ALL BROWSER TESTS PASSED');
      console.log('\nFeature #28 is working correctly in the browser:');
      console.log('- User can log in from first device');
      console.log('- User can log in from second device');
      console.log('- First device session is invalidated after second login');
      console.log('- User sees clear "session invalidated" message');
      console.log('- Second device session remains active');
    } else {
      console.log('❌ SOME BROWSER TESTS FAILED');
    }

  } catch (error) {
    console.error('❌ Browser test execution failed:', error);
    allTestsPassed = false;
  } finally {
    await browser.close();
    await cleanup();
  }

  process.exit(allTestsPassed ? 0 : 1);
}

main();
