/**
 * Feature #149: Double-click submit prevention
 *
 * This script verifies that form submissions prevent duplicate entries
 * when users rapidly double-click the submit button.
 */

import { chromium } from 'playwright';

async function verifyDoubleClickPrevention() {
  console.log('='.repeat(70));
  console.log('Feature #149: Double-click submit prevention');
  console.log('='.repeat(70));

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Generate unique test email
  const timestamp = Date.now();
  const testEmail = `test_double_click_${timestamp}@example.com`;
  const testName = `Double Click Test ${timestamp}`;

  console.log('\n📧 Test Email:', testEmail);
  console.log('👤 Test Name:', testName);

  try {
    // Step 1: Navigate to registration
    console.log('\n[Step 1] Navigating to sign-up page...');
    await page.goto('http://localhost:3000/sign-up');
    await page.waitForLoadState('networkidle');
    console.log('✅ Page loaded');

    // Step 2: Fill form with unique email
    console.log('\n[Step 2] Filling registration form...');
    await page.fill('input[name="name"]', testName);
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', 'TestPassword123!');
    console.log('✅ Form filled');

    // Step 3: Simulate rapid double-click
    console.log('\n[Step 3] Simulating rapid double-click on submit button...');

    // Listen for all network requests
    const requests: string[] = [];
    page.on('request', request => {
      const url = request.url();
      if (url.includes('/sign-up') || url.includes('/auth')) {
        requests.push(url);
        console.log(`  📤 Request: ${request.method()} ${url}`);
      }
    });

    // Get the submit button
    const submitButton = page.locator('button[type="submit"]');

    // Rapidly click twice (simulate double-click)
    console.log('  🖱️  First click...');
    await submitButton.click();

    // Wait a very short time (10ms) - simulate impatient user double-clicking
    await page.waitForTimeout(10);

    console.log('  🖱️  Second click (10ms later)...');
    await submitButton.click().catch(() => {
      console.log('  ⚠️  Second click was blocked (button disabled)');
    });

    // Wait for navigation/redirect
    console.log('  ⏳ Waiting for redirect...');
    await page.waitForURL('**/dashboard', { timeout: 5000 }).catch(() => {
      console.log('  ⚠️  Redirect to dashboard did not occur');
    });

    console.log('✅ Double-click simulation complete');

    // Step 4: Check how many submission requests were made
    console.log('\n[Step 4] Analyzing submission requests...');
    console.log(`  Total submission requests: ${requests.length}`);

    if (requests.length === 1) {
      console.log('  ✅ Only ONE request made - double-click prevented!');
    } else if (requests.length > 1) {
      console.log('  ⚠️  Multiple requests made - may indicate double-submit issue');
    } else {
      console.log('  ⚠️  No requests captured');
    }

    // Step 5: Check database for duplicates
    console.log('\n[Step 5] Checking database for duplicate users...');

    // Direct database check
    const { db } = await import('/Users/chrisnjonjo/Documents/Auto Coder/revamp_nexgeen/lib/db/drizzle');
    const { users } = await import('/Users/chrisnjonjo/Documents/Auto Coder/revamp_nexgeen/lib/db/schema');
    const { eq } = await import('drizzle-orm');

    const foundUsers = await db
      .select()
      .from(users)
      .where(eq(users.email, testEmail));

    console.log(`  Found ${foundUsers.length} user(s) with email: ${testEmail}`);

    if (foundUsers.length === 1) {
      console.log('  ✅ Only ONE user created - NO DUPLICATES!');
      console.log(`  User ID: ${foundUsers[0].id}`);
      console.log(`  User Name: ${foundUsers[0].name}`);
      console.log(`  User Email: ${foundUsers[0].email}`);
    } else if (foundUsers.length === 0) {
      console.log('  ❌ No user found - registration may have failed');
    } else {
      console.log(`  ❌ DUPLICATE DETECTED! ${foundUsers.length} users created`);
      foundUsers.forEach((user, index) => {
        console.log(`  Duplicate ${index + 1}: ID=${user.id}, Name=${user.name}`);
      });
    }

    // Step 6: Verify button was disabled during submission
    console.log('\n[Step 6] Checking button state during submission...');

    // Go back to test button behavior
    await page.goto('http://localhost:3000/sign-up');
    await page.fill('input[name="name"]', `Another Test ${timestamp}`);
    await page.fill('input[name="email"]', `another${timestamp}@example.com`);
    await page.fill('input[name="password"]', 'TestPassword123!');

    const button = page.locator('button[type="submit"]');

    // Click and immediately check if button is disabled
    await button.click();
    const isDisabled = await button.isDisabled();

    console.log(`  Button disabled after click: ${isDisabled ? '✅ Yes' : '❌ No'}`);

    // Final verdict
    console.log('\n' + '='.repeat(70));
    console.log('VERIFICATION RESULTS:');
    console.log('='.repeat(70));

    const requestsPrevented = requests.length <= 1;
    const noDuplicates = foundUsers.length === 1;
    const buttonDisables = isDisabled;

    console.log(`Request Prevention: ${requestsPrevented ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`No Duplicate Users: ${noDuplicates ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Button Disables: ${buttonDisables ? '✅ PASS' : '❌ FAIL'}`);

    if (requestsPrevented && noDuplicates && buttonDisables) {
      console.log('\n🎉 FEATURE #149: PASSING ✅');
      console.log('Double-click prevention is working correctly!');
    } else {
      console.log('\n⚠️  FEATURE #149: NEEDS IMPROVEMENT');
      if (!requestsPrevented) {
        console.log('  - Multiple requests detected');
      }
      if (!noDuplicates) {
        console.log('  - Duplicate users created (DB constraint caught it)');
      }
      if (!buttonDisables) {
        console.log('  - Button does not disable immediately');
      }
    }

    console.log('='.repeat(70));

    // Cleanup: Delete test users
    console.log('\n[Cleanup] Deleting test users...');
    for (const user of foundUsers) {
      await db.delete(users).where(eq(users.id, user.id));
      console.log(`  Deleted user: ${user.email}`);
    }
    console.log('✅ Cleanup complete');

  } catch (error) {
    console.error('\n❌ Error during verification:', error);
  } finally {
    await browser.close();
  }
}

// Run verification
verifyDoubleClickPrevention().catch(console.error);
