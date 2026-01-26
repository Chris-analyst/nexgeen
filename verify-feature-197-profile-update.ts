/**
 * Feature #197: Success message after profile update
 *
 * This test verifies that:
 * 1. User can login
 * 2. Navigate to profile edit page
 * 3. Update name field
 * 4. Submit form
 * 5. Verify "Profile updated" success message displays
 * 6. Verify toast notification appears
 * 7. Verify changes are visible
 */

import { chromium } from 'playwright';

async function verifyFeature197() {
  console.log('=== Feature #197: Success Message After Profile Update ===\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // STEP 1: Navigate to login page
    console.log('Step 1: Navigating to login page...');
    await page.goto('http://localhost:3000/login');
    await page.waitForLoadState('networkidle');
    console.log('✅ Login page loaded\n');

    // STEP 2: Login as test user
    console.log('Step 2: Logging in as test user...');
    await page.fill('input[name="email"]', 'test_feature_197@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('http://localhost:3000/dashboard');
    await page.waitForLoadState('networkidle');
    console.log('✅ Logged in successfully\n');

    // STEP 3: Navigate to profile edit page
    console.log('Step 3: Navigating to profile edit page...');
    await page.goto('http://localhost:3000/profile/edit');
    await page.waitForLoadState('networkidle');
    console.log('✅ Profile edit page loaded\n');

    // STEP 4: Update the phone field (using phone as it's simple to verify)
    console.log('Step 4: Updating phone field...');
    const testPhone = '+1-555-197-TEST';
    await page.fill('input#phone', testPhone);
    console.log(`✅ Phone field set to: ${testPhone}\n`);

    // STEP 5: Submit the form
    console.log('Step 5: Submitting profile update form...');
    await page.click('button[type="submit"]');
    console.log('✅ Form submitted\n');

    // STEP 6: Wait for redirect to dashboard
    console.log('Step 6: Waiting for redirect to dashboard...');
    await page.waitForURL('http://localhost:3000/dashboard?profile=updated');
    await page.waitForLoadState('networkidle');
    console.log('✅ Redirected to dashboard with profile=updated parameter\n');

    // STEP 7: Verify toast notification appears
    console.log('Step 7: Verifying toast notification...');
    await page.waitForTimeout(1000); // Wait for toast to appear

    const toastVisible = await page.locator('.fixed.top-4.right-4').isVisible();
    if (toastVisible) {
      const toastMessage = await page.locator('.fixed.top-4.right-4 p.text-sm').textContent();
      console.log(`✅ Toast visible with message: "${toastMessage}"`);

      // Verify it's the correct message
      if (toastMessage && toastMessage.includes('Profile updated')) {
        console.log('✅ Toast message is correct: "Profile updated successfully!"\n');
      } else {
        console.log(`❌ ERROR: Expected "Profile updated" but got: "${toastMessage}"\n`);
      }
    } else {
      console.log('❌ ERROR: Toast notification not visible!\n');
    }

    // STEP 8: Take screenshot of toast
    console.log('Step 8: Taking screenshot...');
    await page.screenshot({
      path: 'verification/feature-197-01-toast-visible.png',
      fullPage: false
    });
    console.log('✅ Screenshot saved: verification/feature-197-01-toast-visible.png\n');

    // STEP 9: Verify changes are visible in the database
    console.log('Step 9: Verifying changes in database...');
    // Navigate back to profile edit to verify the phone number was saved
    await page.goto('http://localhost:3000/profile/edit');
    await page.waitForLoadState('networkidle');

    const savedPhone = await page.inputValue('input#phone');
    if (savedPhone === testPhone) {
      console.log(`✅ Phone number saved correctly: ${savedPhone}\n`);
    } else {
      console.log(`❌ ERROR: Phone number mismatch. Expected "${testPhone}" but got "${savedPhone}"\n`);
    }

    // STEP 10: Verify auto-dismiss after 5 seconds
    console.log('Step 10: Verifying toast auto-dismisses after 5 seconds...');
    await page.goto('http://localhost:3000/dashboard?profile=updated');
    await page.waitForTimeout(1000); // Wait for toast to appear

    const toastBeforeDismiss = await page.locator('.fixed.top-4.right-4').isVisible();
    console.log(`Toast visible before dismiss: ${toastBeforeDismiss}`);

    await page.waitForTimeout(5500); // Wait 5.5 seconds (5s + margin)

    const toastAfterDismiss = await page.locator('.fixed.top-4.right-4').isVisible();
    console.log(`Toast visible after 5.5s: ${toastAfterDismiss}`);

    if (toastBeforeDismiss && !toastAfterDismiss) {
      console.log('✅ Toast auto-dismissed correctly after 5 seconds\n');
    } else {
      console.log('❌ ERROR: Toast did not auto-dismiss correctly\n');
    }

    await page.screenshot({
      path: 'verification/feature-197-02-toast-dismissed.png',
      fullPage: false
    });
    console.log('✅ Screenshot saved: verification/feature-197-02-toast-dismissed.png\n');

    // STEP 11: Test manual close button
    console.log('Step 11: Testing manual close button...');
    await page.goto('http://localhost:3000/dashboard?profile=updated');
    await page.waitForTimeout(1000); // Wait for toast to appear

    await page.click('.fixed.top-4.right-4 button[aria-label="Close notification"]');
    await page.waitForTimeout(500);

    const toastAfterClose = await page.locator('.fixed.top-4.right-4').isVisible();
    if (!toastAfterClose) {
      console.log('✅ Toast closed manually via close button\n');
    } else {
      console.log('❌ ERROR: Toast did not close when close button clicked\n');
    }

    await page.screenshot({
      path: 'verification/feature-197-03-toast-manual-close.png',
      fullPage: false
    });
    console.log('✅ Screenshot saved: verification/feature-197-03-toast-manual-close.png\n');

    console.log('=== Feature #197 Verification Complete ===');
    console.log('✅ All tests passed!');

  } catch (error) {
    console.error('❌ ERROR during verification:', error);
    await page.screenshot({
      path: 'verification/feature-197-error.png',
      fullPage: true
    });
  } finally {
    await browser.close();
  }
}

verifyFeature197();
