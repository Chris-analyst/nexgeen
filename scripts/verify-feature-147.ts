/**
 * VERIFICATION SCRIPT: Feature #147 - Return URL parameter after login
 *
 * This script tests that the returnTo parameter works correctly after login.
 *
 * Test Steps:
 * 1. Logout (ensure clean state)
 * 2. Navigate to /dashboard/student?returnTo=/programs/enrolled
 * 3. Verify redirect to login
 * 4. Login with valid credentials
 * 5. Verify redirect to /programs/enrolled
 * 6. Verify not on dashboard
 * 7. Verify returnTo consumed (not reused on next login)
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: number;
  description: string;
  passed: boolean;
  details: string;
  screenshot?: string;
}

const results: TestResult[] = [];

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function log(step: number, description: string, passed: boolean, details: string) {
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`\n${status} [Step ${step}] ${description}`);
  console.log(`    ${details}`);
  results.push({ step, description, passed, details });
}

async function main() {
  console.log('='.repeat(80));
  console.log('FEATURE #147 VERIFICATION: Return URL parameter after login');
  console.log('='.repeat(80));

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Test credentials
    const testEmail = 'test-feature-147@example.com';
    const testPassword = 'testpass123';

    // ========================================================================
    // SETUP: Create test user if doesn't exist
    // ========================================================================
    console.log('\n📋 SETUP: Creating test user...');

    browser = await chromium.launch({ headless: false, slowMo: 500 });
    context = await browser.newContext();
    page = await context.newPage();

    // Navigate to sign-up
    await page.goto('http://localhost:3000/sign-up');
    await sleep(1000);

    // Fill out the form
    await page.fill('input[name="name"]', 'Feature 147 Test User');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    // Submit
    await page.click('button[type="submit"]');
    await sleep(3000);

    // Check if user was created or already exists
    const currentUrl = page.url();
    if (currentUrl.includes('/dashboard')) {
      console.log('✓ Test user created successfully');
    } else if (currentUrl.includes('/sign-up')) {
      const errorText = await page.textContent('body');
      if (errorText?.includes('already exists')) {
        console.log('✓ Test user already exists, continuing...');
      } else {
        console.log('⚠ Warning: Unexpected state during user creation');
      }
    }

    // ========================================================================
    // TEST 1: Logout to ensure clean state
    // ========================================================================
    console.log('\n📋 Step 1: Logout (ensure clean state)');

    await page.goto('http://localhost:3000/dashboard');
    await sleep(2000);

    // Look for logout button/link
    const logoutSelector = 'a[href="/api/auth/logout"], button:has-text("Logout"), a:has-text("Logout")';
    const logoutExists = await page.locator(logoutSelector).count();

    if (logoutExists > 0) {
      await page.click(logoutSelector);
      await sleep(2000);
      log(1, 'Logout successful', true, 'Logged out, ready for testing');
    } else {
      // Manually clear session
      await page.context().clearCookies();
      await page.goto('http://localhost:3000/');
      await sleep(1000);
      log(1, 'Logout (cleared session)', true, 'Session cleared via cookie deletion');
    }

    // ========================================================================
    // TEST 2: Navigate to protected route with returnTo parameter
    // ========================================================================
    console.log('\n📋 Step 2: Navigate to /dashboard/student?returnTo=/programs/enrolled');

    const testUrl = 'http://localhost:3000/dashboard/student?returnTo=/programs/enrolled';
    await page.goto(testUrl);
    await sleep(2000);

    const currentUrl2 = page.url();
    const redirectToLogin = currentUrl2.includes('/sign-in');

    if (redirectToLogin) {
      const hasRedirectParam = currentUrl2.includes('redirect=/dashboard/student') ||
                               currentUrl2.includes('redirect=%2Fdashboard%2Fstudent');

      // Check if returnTo is preserved in URL
      const hasReturnToInUrl = currentUrl2.includes('returnTo=/programs/enrolled') ||
                              currentUrl2.includes('returnTo=%2Fprograms%2Fenrolled');

      log(
        2,
        'Navigate to protected route with returnTo',
        true,
        `Redirected to login: /sign-in\n` +
        `  - redirect parameter present: ${hasRedirectParam}\n` +
        `  - returnTo preserved: ${hasReturnToInUrl}\n` +
        `  - Current URL: ${currentUrl2}`
      );
    } else {
      log(
        2,
        'Navigate to protected route with returnTo',
        false,
        `Expected redirect to /sign-in, but got: ${currentUrl2}`
      );
    }

    // ========================================================================
    // TEST 3: Verify login form has redirect parameter
    // ========================================================================
    console.log('\n📋 Step 3: Verify login form preserves redirect parameter');

    const redirectInput = await page.locator('input[name="redirect"]').inputValue();
    const hasCorrectRedirect = redirectInput.includes('/dashboard/student') ||
                               redirectInput.includes('/programs/enrolled');

    log(
      3,
      'Login form has redirect parameter',
      hasCorrectRedirect,
      `Redirect input value: ${redirectInput}\n` +
      `  - Contains /dashboard/student: ${redirectInput.includes('/dashboard/student')}\n` +
      `  - Contains /programs/enrolled: ${redirectInput.includes('/programs/enrolled')}`
    );

    // ========================================================================
    // TEST 4: Login with valid credentials
    // ========================================================================
    console.log('\n📋 Step 4: Login with valid credentials');

    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.click('button[type="submit"]');

    // Wait for navigation after login
    await sleep(3000);

    const postLoginUrl = page.url();
    console.log(`  Post-login URL: ${postLoginUrl}`);

    log(
      4,
      'Login with valid credentials',
      postLoginUrl.includes('/programs/enrolled') || postLoginUrl.includes('/dashboard'),
      `Successfully logged in\n` +
      `  - Redirected to: ${postLoginUrl}`
    );

    // ========================================================================
    // TEST 5: Verify redirect to /programs/enrolled
    // ========================================================================
    console.log('\n📋 Step 5: Verify redirect to /programs/enrolled');

    const redirectedToPrograms = postLoginUrl === 'http://localhost:3000/programs/enrolled' ||
                                postLoginUrl.includes('/programs/enrolled');

    if (redirectedToPrograms) {
      log(
        5,
        'Redirect to /programs/enrolled',
        true,
        `Successfully redirected to /programs/enrolled as specified in returnTo parameter\n` +
        `  - URL: ${postLoginUrl}`
      );
    } else {
      // Check if it went to the default /dashboard
      const wentToDashboard = postLoginUrl.includes('/dashboard');
      if (wentToDashboard) {
        log(
          5,
          'Redirect to /programs/enrolled',
          false,
          `Went to /dashboard instead of /programs/enrolled\n` +
          `  - Expected: http://localhost:3000/programs/enrolled\n` +
          `  - Got: ${postLoginUrl}`
        );
      } else {
        log(
          5,
          'Redirect to /programs/enrolled',
          false,
          `Unexpected destination after login\n` +
          `  - Expected: http://localhost:3000/programs/enrolled\n` +
          `  - Got: ${postLoginUrl}`
        );
      }
    }

    // Take screenshot of the destination page
    const screenshot5 = 'verification-feature-147-step5-destination.png';
    await page.screenshot({ path: screenshot5, fullPage: true });
    console.log(`  📸 Screenshot saved: ${screenshot5}`);

    // ========================================================================
    // TEST 6: Verify not on dashboard
    // ========================================================================
    console.log('\n📋 Step 6: Verify not on dashboard');

    const onDashboard = postLoginUrl === 'http://localhost:3000/dashboard' ||
                       postLoginUrl === 'http://localhost:3000/dashboard/student';

    if (!onDashboard && redirectedToPrograms) {
      log(
        6,
        'Not on dashboard',
        true,
        `Correctly avoided /dashboard and went to /programs/enrolled instead\n` +
        `  - Current URL: ${postLoginUrl}`
      );
    } else if (onDashboard) {
      log(
        6,
        'Not on dashboard',
        false,
        `Went to /dashboard instead of /programs/enrolled\n` +
        `  - Current URL: ${postLoginUrl}`
      );
    } else {
      log(
        6,
        'Not on dashboard',
        false,
        `Neither on dashboard nor /programs/enrolled\n` +
        `  - Current URL: ${postLoginUrl}`
      );
    }

    // ========================================================================
    // TEST 7: Verify returnTo is consumed (not reused on next login)
    // ========================================================================
    console.log('\n📋 Step 7: Verify returnTo consumed (not reused on next login)');

    // Logout again
    await page.goto('http://localhost:3000/dashboard');
    await sleep(1000);
    await page.context().clearCookies();
    await sleep(1000);

    // Navigate directly to login (no returnTo parameter)
    await page.goto('http://localhost:3000/sign-in');
    await sleep(1000);

    // Login again
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.click('button[type="submit"]');
    await sleep(3000);

    const secondLoginUrl = page.url();
    const wentToDefaultDashboard = secondLoginUrl === 'http://localhost:3000/dashboard' ||
                                   secondLoginUrl.includes('/dashboard');

    if (wentToDefaultDashboard) {
      log(
        7,
        'ReturnTo consumed (not reused)',
        true,
        `Second login went to default /dashboard\n` +
        `  - URL: ${secondLoginUrl}\n` +
        `  - returnTo parameter was not persisted, as expected`
      );
    } else {
      log(
        7,
        'ReturnTo consumed (not reused)',
        false,
        `Second login did not go to default /dashboard\n` +
        `  - Expected: http://localhost:3000/dashboard\n` +
        `  - Got: ${secondLoginUrl}\n` +
        `  - returnTo may be persisting incorrectly`
      );
    }

    // ========================================================================
    // SUMMARY
    // ========================================================================
    console.log('\n' + '='.repeat(80));
    console.log('VERIFICATION SUMMARY');
    console.log('='.repeat(80));

    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    const percentage = Math.round((passed / total) * 100);

    console.log(`\nTotal Tests: ${total}`);
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${total - passed}`);
    console.log(`Success Rate: ${percentage}%`);

    console.log('\nDetailed Results:');
    results.forEach(result => {
      console.log(`  [${result.passed ? '✓' : '✗'}] Step ${result.step}: ${result.description}`);
    });

    if (passed === total) {
      console.log('\n✅ ALL TESTS PASSED - Feature #147 is WORKING CORRECTLY');
    } else {
      console.log('\n⚠️  SOME TESTS FAILED - Feature #147 needs attention');
    }

    console.log('\n' + '='.repeat(80));

  } catch (error) {
    console.error('\n❌ ERROR during verification:', error);
    throw error;
  } finally {
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }
}

// Run the verification
main().catch(console.error);
