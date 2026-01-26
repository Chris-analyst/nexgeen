/**
 * Feature #221: Error messages announced to screen readers
 * Verification script to check current state of error message ARIA attributes
 */

import { chromium } from 'playwright';

async function checkErrorAria() {
  console.log('=== Feature #221: Error Message ARIA Attributes Check ===\n');

  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    // Navigate to sign-up page
    console.log('Step 1: Navigating to sign-up page...');
    await page.goto('http://localhost:3000/sign-up');
    await page.waitForLoadState('networkidle');

    // Take screenshot of initial state
    await page.screenshot({ path: 'verification/feature-221-01-initial.png' });
    console.log('✓ Screenshot saved: verification/feature-221-01-initial.png');

    // Check form fields for aria-describedby
    console.log('\nStep 2: Checking form fields for aria-describedby...');

    const nameInput = page.locator('#name');
    const emailInput = page.locator('#email');
    const passwordInput = page.locator('#password');

    const nameAria = await nameInput.getAttribute('aria-describedby');
    const emailAria = await emailInput.getAttribute('aria-describedby');
    const passwordAria = await passwordInput.getAttribute('aria-describedby');

    console.log('Name input aria-describedby:', nameAria || 'NOT SET ❌');
    console.log('Email input aria-describedby:', emailAria || 'NOT SET ❌');
    console.log('Password input aria-describedby:', passwordAria || 'NOT SET ❌');

    // Check for aria-invalid
    console.log('\nStep 3: Checking for aria-invalid attribute...');
    const nameInvalid = await nameInput.getAttribute('aria-invalid');
    const emailInvalid = await emailInput.getAttribute('aria-invalid');
    const passwordInvalid = await passwordInput.getAttribute('aria-invalid');

    console.log('Name input aria-invalid:', nameInvalid || 'NOT SET ❌');
    console.log('Email input aria-invalid:', emailInvalid || 'NOT SET ❌');
    console.log('Password input aria-invalid:', passwordInvalid || 'NOT SET ❌');

    // Submit empty form to trigger errors
    console.log('\nStep 4: Submitting empty form to trigger errors...');
    await page.click('button[type="submit"]');

    // Wait for error messages to appear
    await page.waitForTimeout(1000);

    // Take screenshot of errors
    await page.screenshot({ path: 'verification/feature-221-02-errors.png' });
    console.log('✓ Screenshot saved: verification/feature-221-02-errors.png');

    // Check if error messages appeared
    console.log('\nStep 5: Checking if error messages appeared...');

    const nameError = page.locator('text=Name required').isVisible();
    const emailError = page.locator('text=Email required').isVisible();
    const passwordError = page.locator('text=Password required').isVisible();

    console.log('Name error visible:', await nameError ? 'YES ✅' : 'NO ❌');
    console.log('Email error visible:', await emailError ? 'YES ✅' : 'NO ❌');
    console.log('Password error visible:', await passwordError ? 'YES ✅' : 'NO ❌');

    // Check if error message containers have aria-live
    console.log('\nStep 6: Checking for aria-live on error containers...');

    // Look for error message elements
    const errorElements = await page.locator('.text-red-500').all();
    console.log(`Found ${errorElements.length} error message elements`);

    for (let i = 0; i < errorElements.length; i++) {
      const elem = errorElements[i];
      const ariaLive = await elem.getAttribute('aria-live');
      const ariaAtomic = await elem.getAttribute('aria-atomic');
      const role = await elem.getAttribute('role');

      console.log(`Error ${i + 1}:`);
      console.log(`  - aria-live: ${ariaLive || 'NOT SET ❌'}`);
      console.log(`  - aria-atomic: ${ariaAtomic || 'NOT SET ❌'}`);
      console.log(`  - role: ${role || 'NOT SET'}`);
    }

    // Check if inputs now have aria-invalid="true"
    console.log('\nStep 7: Checking aria-invalid after errors...');

    const nameInvalidAfter = await nameInput.getAttribute('aria-invalid');
    const emailInvalidAfter = await emailInput.getAttribute('aria-invalid');
    const passwordInvalidAfter = await passwordInput.getAttribute('aria-invalid');

    console.log('Name input aria-invalid (after error):', nameInvalidAfter || 'NOT SET ❌');
    console.log('Email input aria-invalid (after error):', emailInvalidAfter || 'NOT SET ❌');
    console.log('Password input aria-invalid (after error):', passwordInvalidAfter || 'NOT SET ❌');

    // Check for aria-describedby pointing to error messages
    console.log('\nStep 8: Checking if inputs reference error messages...');

    const nameDescribedByAfter = await nameInput.getAttribute('aria-describedby');
    const emailDescribedByAfter = await emailInput.getAttribute('aria-describedby');
    const passwordDescribedByAfter = await passwordInput.getAttribute('aria-describedby');

    console.log('Name input aria-describedby (after error):', nameDescribedByAfter || 'NOT SET ❌');
    console.log('Email input aria-describedby (after error):', emailDescribedByAfter || 'NOT SET ❌');
    console.log('Password input aria-describedby (after error):', passwordDescribedByAfter || 'NOT SET ❌');

    // Summary
    console.log('\n=== SUMMARY ===');
    console.log('Current Implementation Status:');
    console.log('1. aria-describedby on inputs: NOT IMPLEMENTED ❌');
    console.log('2. aria-invalid on invalid inputs: NOT IMPLEMENTED ❌');
    console.log('3. aria-live on error messages: NOT IMPLEMENTED ❌');
    console.log('4. aria-atomic on error messages: NOT IMPLEMENTED ❌');
    console.log('5. Error messages associated with fields: NOT IMPLEMENTED ❌');

    console.log('\nWCAG 2.1 Requirements:');
    console.log('- SC 3.3.1: Error Identification - PARTIAL ❌');
    console.log('- SC 3.3.3: Error Suggestion - PARTIAL ❌');
    console.log('- SC 4.1.3: Status Messages - NOT IMPLEMENTED ❌');

  } catch (error) {
    console.error('Error during verification:', error);
  } finally {
    await browser.close();
  }
}

checkErrorAria().catch(console.error);
