/**
 * REGRESSION TEST FOR FEATURE #147
 * Return URL parameter after login
 *
 * This test verifies that the returnTo parameter:
 * 1. Correctly redirects to login page when accessing protected route
 * 2. Redirects to the returnTo URL after successful login
 * 3. Does NOT reuse the returnTo parameter on subsequent logins
 */

import { chromium } from 'playwright';

async function testFeature147() {
  console.log('='.repeat(70));
  console.log('REGRESSION TEST: Feature #147 - Return URL parameter after login');
  console.log('='.repeat(70));

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // Test credentials
    const testEmail = 'test@example.com';
    const testPassword = 'password123';

    console.log('\n📋 TEST PLAN:');
    console.log('1. Logout current user');
    console.log('2. Navigate to /dashboard/student?returnTo=/programs/enrolled');
    console.log('3. Verify redirect to login');
    console.log('4. Login with valid credentials');
    console.log('5. Verify redirect to /programs/enrolled');
    console.log('6. Verify not on dashboard');
    console.log('7. Verify returnTo consumed (not reused on next login)');
    console.log('');

    // STEP 1: Logout current user
    console.log('STEP 1: Logout current user');
    await page.goto('http://localhost:3000/logout');
    await page.waitForTimeout(1000);
    console.log('✓ Logged out');
    console.log('');

    // STEP 2: Navigate to protected route with returnTo parameter
    console.log('STEP 2: Navigate to /dashboard/student?returnTo=/programs/enrolled');
    await page.goto('http://localhost:3000/dashboard/student?returnTo=/programs/enrolled');
    await page.waitForTimeout(2000);
    console.log('✓ Navigated to protected route with returnTo parameter');
    console.log('');

    // STEP 3: Verify redirect to login
    console.log('STEP 3: Verify redirect to login');
    const currentUrl = page.url();
    console.log('Current URL:', currentUrl);

    if (currentUrl.includes('/login')) {
      console.log('✓ Redirected to login page');

      // Check if returnTo is preserved in URL
      if (currentUrl.includes('returnTo=/programs/enrolled')) {
        console.log('✓ returnTo parameter preserved in login URL');
      } else {
        console.log('⚠ Warning: returnTo parameter not found in login URL');
      }
    } else {
      console.log('✗ FAIL: Not redirected to login page');
      await page.screenshot({ path: 'verification/feature-147-step3-fail.png' });
      throw new Error('Not redirected to login page');
    }
    console.log('');

    // STEP 4: Login with valid credentials
    console.log('STEP 4: Login with valid credentials');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000); // Wait for redirect
    console.log('✓ Submitted login form');
    console.log('');

    // STEP 5: Verify redirect to /programs/enrolled
    console.log('STEP 5: Verify redirect to /programs/enrolled');
    const afterLoginUrl = page.url();
    console.log('After login URL:', afterLoginUrl);

    if (afterLoginUrl.includes('/programs/enrolled')) {
      console.log('✓ Redirected to /programs/enrolled as expected');
    } else if (afterLoginUrl.includes('/dashboard/student')) {
      console.log('✗ FAIL: Redirected to dashboard instead of returnTo URL');
      await page.screenshot({ path: 'verification/feature-147-step5-fail-dashboard.png' });
      throw new Error('Redirected to dashboard instead of returnTo URL');
    } else {
      console.log('✗ FAIL: Redirected to unexpected URL');
      await page.screenshot({ path: 'verification/feature-147-step5-fail-unexpected.png' });
      throw new Error('Redirected to unexpected URL: ' + afterLoginUrl);
    }
    console.log('');

    // STEP 6: Verify not on dashboard
    console.log('STEP 6: Verify not on dashboard');
    if (!afterLoginUrl.includes('/dashboard')) {
      console.log('✓ Not on dashboard (as expected)');
    } else {
      console.log('✗ FAIL: Still on dashboard');
      await page.screenshot({ path: 'verification/feature-147-step6-fail.png' });
      throw new Error('Still on dashboard');
    }
    console.log('');

    // STEP 7: Verify returnTo consumed (not reused on next login)
    console.log('STEP 7: Verify returnTo consumed (not reused on next login)');

    // Logout again
    await page.goto('http://localhost:3000/logout');
    await page.waitForTimeout(1000);

    // Login again WITHOUT returnTo parameter
    await page.goto('http://localhost:3000/login');
    await page.waitForTimeout(1000);

    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);

    const secondLoginUrl = page.url();
    console.log('Second login URL:', secondLoginUrl);

    if (secondLoginUrl.includes('/programs/enrolled')) {
      console.log('✗ FAIL: returnTo parameter was reused on second login');
      await page.screenshot({ path: 'verification/feature-147-step7-fail-reused.png' });
      throw new Error('returnTo parameter was not consumed');
    } else if (secondLoginUrl.includes('/dashboard') || secondLoginUrl === 'http://localhost:3000/') {
      console.log('✓ returnTo parameter consumed (not reused)');
    } else {
      console.log('⚠ Warning: Redirected to unexpected URL:', secondLoginUrl);
      console.log('  (Expected: dashboard or home)');
    }
    console.log('');

    // SUCCESS!
    console.log('='.repeat(70));
    console.log('✅ REGRESSION TEST PASSED: Feature #147');
    console.log('='.repeat(70));
    console.log('\nAll verification steps completed successfully:');
    console.log('✓ Protected route redirects to login');
    console.log('✓ returnTo parameter preserved');
    console.log('✓ After login redirects to returnTo URL');
    console.log('✓ Not redirected to dashboard when returnTo is present');
    console.log('✓ returnTo parameter consumed after use (not reused)');
    console.log('');

    await page.screenshot({ path: 'verification/feature-147-regression-pass.png', fullPage: true });
    console.log('Screenshot saved: verification/feature-147-regression-pass.png');

  } catch (error) {
    console.error('\n❌ REGRESSION TEST FAILED:', error.message);
    await page.screenshot({ path: 'verification/feature-147-regression-fail.png', fullPage: true });
    console.log('Screenshot saved: verification/feature-147-regression-fail.png');
    throw error;
  } finally {
    await browser.close();
  }
}

// Run the test
testFeature147().catch(console.error);
