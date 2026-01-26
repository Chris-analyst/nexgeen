/**
 * Feature #152: Button disabled during processing
 * Verification Script
 *
 * This script verifies that buttons are disabled during async operations
 * and show proper loading states.
 */

import { chromium } from 'playwright';

async function verifyFeature152() {
  console.log('='.repeat(80));
  console.log('Feature #152 Verification: Button disabled during processing');
  console.log('='.repeat(80));

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });

  const page = await context.newPage();

  // Track console messages
  const consoleErrors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  try {
    console.log('\n[Test 1] Sign-Up Form - Button disabled during submission');
    console.log('-'.repeat(80));

    // Step 1: Navigate to sign-up page
    console.log('Step 1: Navigate to sign-up page');
    await page.goto('http://localhost:3000/sign-up');
    await page.waitForLoadState('networkidle');

    // Step 2: Fill out the form
    console.log('Step 2: Fill out the form');
    const timestamp = Date.now();
    const testEmail = `feature152_${timestamp}@test.com`;
    const testName = `Feature 152 Test ${timestamp}`;

    await page.fill('input[name="name"]', testName);
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', 'TestPass123');

    // Step 3: Get the submit button and verify it's NOT disabled initially
    console.log('Step 3: Verify button is NOT disabled before submission');
    const submitButton = page.locator('button[type="submit"]');
    const isDisabledBefore = await submitButton.isDisabled();
    console.log(`  Button disabled before click: ${isDisabledBefore}`);

    if (isDisabledBefore) {
      console.log('  ❌ FAIL: Button should NOT be disabled before submission');
      throw new Error('Button incorrectly disabled before submission');
    }
    console.log('  ✅ PASS: Button is enabled before submission');

    // Step 4: Click the submit button
    console.log('Step 4: Click submit button');

    // Listen for network requests
    let requestMade = false;
    page.on('request', (request) => {
      if (request.url().includes('/sign-up') || request.url().includes('/login')) {
        requestMade = true;
      }
    });

    // Click and immediately check button state
    await submitButton.click();

    // Step 5: Verify button is disabled IMMEDIATELY after click
    console.log('Step 5: Verify button is disabled IMMEDIATELY after click');
    const isDisabledAfter = await submitButton.isDisabled();
    console.log(`  Button disabled after click: ${isDisabledAfter}`);

    if (!isDisabledAfter) {
      console.log('  ❌ FAIL: Button should be disabled during submission');
      throw new Error('Button not disabled during submission');
    }
    console.log('  ✅ PASS: Button is disabled during submission');

    // Step 6: Verify button shows loading state
    console.log('Step 6: Verify button shows loading state');
    const hasLoader = await submitButton.locator('svg.animate-spin').count();
    const hasLoadingText = await page.locator('button[type="submit"]').textContent();
    console.log(`  Loader icon present: ${hasLoader > 0}`);
    console.log(`  Button text: "${hasLoadingText}"`);

    if (hasLoader === 0) {
      console.log('  ❌ FAIL: Button should show loading spinner');
      throw new Error('Loading spinner not showing');
    }

    if (!hasLoadingText?.includes('Loading')) {
      console.log('  ❌ FAIL: Button should show "Loading..." text');
      throw new Error('Loading text not showing');
    }
    console.log('  ✅ PASS: Button shows loading state');

    // Step 7: Wait for form submission to complete
    console.log('Step 7: Wait for form submission to complete');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
    console.log('  ✅ Redirected to dashboard');

    // Step 8: Verify user is logged in
    console.log('Step 8: Verify user is logged in');
    const welcomeText = await page.locator('text=/Welcome back/i').textContent();
    console.log(`  Welcome message: "${welcomeText}"`);

    if (!welcomeText?.includes('Feature 152')) {
      console.log('  ⚠️  WARNING: Welcome text does not contain expected name');
    }
    console.log('  ✅ PASS: User logged in successfully');

    console.log('\n[Test 2] Sign-In Form - Button disabled during submission');
    console.log('-'.repeat(80));

    // Logout
    console.log('Step 1: Logout');
    await page.click('[aria-label="User menu"]');
    await page.click('text=/Sign out/i');
    await page.waitForURL('http://localhost:3000/');

    // Navigate to sign-in
    console.log('Step 2: Navigate to sign-in page');
    await page.goto('http://localhost:3000/sign-in');
    await page.waitForLoadState('networkidle');

    // Fill sign-in form
    console.log('Step 3: Fill sign-in form');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', 'TestPass123');

    // Verify button state
    console.log('Step 4: Verify button state before submission');
    const signInButton = page.locator('button[type="submit"]');
    const signInDisabledBefore = await signInButton.isDisabled();
    console.log(`  Button disabled before click: ${signInDisabledBefore}`);

    if (signInDisabledBefore) {
      console.log('  ❌ FAIL: Sign-in button should NOT be disabled before submission');
      throw new Error('Sign-in button incorrectly disabled before submission');
    }
    console.log('  ✅ PASS: Sign-in button is enabled before submission');

    // Click submit
    console.log('Step 5: Click submit and verify disabled state');
    await signInButton.click();

    const signInDisabledAfter = await signInButton.isDisabled();
    console.log(`  Button disabled after click: ${signInDisabledAfter}`);

    if (!signInDisabledAfter) {
      console.log('  ❌ FAIL: Sign-in button should be disabled during submission');
      throw new Error('Sign-in button not disabled during submission');
    }
    console.log('  ✅ PASS: Sign-in button is disabled during submission');

    // Verify loading state
    console.log('Step 6: Verify loading state');
    const signInHasLoader = await signInButton.locator('svg.animate-spin').count();
    const signInText = await signInButton.textContent();
    console.log(`  Loader icon present: ${signInHasLoader > 0}`);
    console.log(`  Button text: "${signInText}"`);

    if (signInHasLoader === 0 || !signInText?.includes('Loading')) {
      console.log('  ❌ FAIL: Sign-in button should show loading state');
      throw new Error('Sign-in loading state not showing');
    }
    console.log('  ✅ PASS: Sign-in button shows loading state');

    // Wait for redirect
    console.log('Step 7: Wait for redirect to dashboard');
    await page.waitForURL('**/dashboard', { timeout: 10000 });
    console.log('  ✅ Redirected to dashboard');

    console.log('\n[Test 3] Account Settings - Button disabled during save');
    console.log('-'.repeat(80));

    // Navigate to account settings
    console.log('Step 1: Navigate to account settings');
    await page.goto('http://localhost:3000/dashboard/general');
    await page.waitForLoadState('networkidle');

    // Update name
    console.log('Step 2: Update name field');
    const newName = `Updated ${timestamp}`;
    await page.fill('input[name="name"]', newName);

    // Get save button
    console.log('Step 3: Verify save button state before click');
    const saveButton = page.locator('form[action] button[type="submit"]');
    const saveDisabledBefore = await saveButton.isDisabled();
    console.log(`  Save button disabled before click: ${saveDisabledBefore}`);

    if (saveDisabledBefore) {
      console.log('  ❌ FAIL: Save button should NOT be disabled before submission');
      throw new Error('Save button incorrectly disabled before submission');
    }
    console.log('  ✅ PASS: Save button is enabled before submission');

    // Click save
    console.log('Step 4: Click save and verify disabled state');
    await saveButton.click();

    const saveDisabledAfter = await saveButton.isDisabled();
    console.log(`  Save button disabled after click: ${saveDisabledAfter}`);

    if (!saveDisabledAfter) {
      console.log('  ❌ FAIL: Save button should be disabled during save');
      throw new Error('Save button not disabled during save');
    }
    console.log('  ✅ PASS: Save button is disabled during save');

    // Verify loading state
    console.log('Step 5: Verify loading state');
    const saveHasLoader = await saveButton.locator('svg.animate-spin').count();
    const saveText = await saveButton.textContent();
    console.log(`  Loader icon present: ${saveHasLoader > 0}`);
    console.log(`  Button text: "${saveText}"`);

    if (saveHasLoader === 0 || !saveText?.includes('Saving')) {
      console.log('  ❌ FAIL: Save button should show "Saving..." state');
      throw new Error('Save loading state not showing');
    }
    console.log('  ✅ PASS: Save button shows "Saving..." state');

    // Wait for success message
    console.log('Step 6: Wait for success message');
    await page.waitForSelector('text=/Account updated/i', { timeout: 5000 });
    console.log('  ✅ Success message displayed');

    console.log('\n' + '='.repeat(80));
    console.log('VERIFICATION RESULTS: Feature #152');
    console.log('='.repeat(80));
    console.log('✅ Test 1: Sign-Up form button disabled state - PASS');
    console.log('✅ Test 2: Sign-In form button disabled state - PASS');
    console.log('✅ Test 3: Account settings button disabled state - PASS');
    console.log('\nAll tests passed! Feature #152 is working correctly.');
    console.log('='.repeat(80));

    console.log('\nConsole Errors:', consoleErrors.length);
    if (consoleErrors.length > 0) {
      console.log('Errors:', consoleErrors);
    }

  } catch (error) {
    console.error('\n❌ VERIFICATION FAILED:', error);
    throw error;
  } finally {
    await browser.close();
  }
}

// Run verification
verifyFeature152().catch(console.error);
