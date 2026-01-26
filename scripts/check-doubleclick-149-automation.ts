/**
 * Regression Test for Feature #149: Double-Click Submit Prevention
 *
 * This test uses Playwright browser automation to verify that
 * double-clicking the submit button does NOT create duplicate user accounts.
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';
import { config } from 'dotenv';

// Load environment variables
config();

async function runDoubleClickTest() {
  console.log('========================================');
  console.log('Feature #149 Regression Test');
  console.log('Double-Click Submit Prevention');
  console.log('========================================\n');

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Generate unique test email
    const timestamp = Date.now();
    const testEmail = `regression-149-${timestamp}@example.com`;
    const testName = `Regression Test 149 ${timestamp}`;

    console.log(`Test Email: ${testEmail}`);
    console.log(`Test Name: ${testName}\n`);

    // Launch browser
    console.log('Step 1: Launching browser...');
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    context = await browser.newContext();
    page = await context.newPage();
    console.log('✅ Browser launched\n');

    // Navigate to sign-up page
    console.log('Step 2: Navigating to sign-up page...');
    await page.goto('http://localhost:3000/sign-up', { waitUntil: 'networkidle' });
    console.log('✅ Sign-up page loaded\n');

    // Intercept network requests to count submissions
    let requestCount = 0;
    const requestTimestamps: number[] = [];

    page.on('request', request => {
      const url = request.url();
      if (url.includes('/sign-up') && request.method() === 'POST') {
        requestCount++;
        requestTimestamps.push(Date.now());
        console.log(`  [Request #${requestCount}] ${url} at ${requestTimestamps[requestTimestamps.length - 1]}`);
      }
    });

    // Fill out the form
    console.log('Step 3: Filling registration form...');
    await page.fill('input[name="name"]', testName);
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', 'TestPass123');
    console.log('✅ Form filled\n');

    // Find the submit button
    const submitButton = await page.locator('button[type="submit"]').first();

    // Simulate double-click with 10ms delay
    console.log('Step 4: Simulating double-click (10ms delay)...');

    // Use browser evaluation to execute double-click
    await page.evaluate(async () => {
      const button = document.querySelector('button[type="submit"]') as HTMLButtonElement;
      if (!button) throw new Error('Submit button not found');

      const firstClickTime = Date.now();
      console.log(`[TEST] First click at: ${firstClickTime}`);

      // First click
      button.click();

      // Wait 10ms (typical double-click speed)
      await new Promise(resolve => setTimeout(resolve, 10));

      const secondClickTime = Date.now();
      console.log(`[TEST] Second click at: ${secondClickTime} (${secondClickTime - firstClickTime}ms after first)`);

      // Second click
      button.click();
    });

    console.log('✅ Double-click executed\n');

    // Wait for requests to complete
    console.log('Step 5: Waiting for requests to complete...');
    await page.waitForTimeout(2000);

    // Check if button was disabled
    const isButtonDisabled = await page.evaluate(() => {
      const button = document.querySelector('button[type="submit"]') as HTMLButtonElement;
      return button?.disabled || false;
    });

    console.log(`  Button disabled after double-click: ${isButtonDisabled}`);
    console.log(`  Total POST requests to /sign-up: ${requestCount}\n`);

    if (requestTimestamps.length >= 2) {
      const timeDiff = requestTimestamps[1] - requestTimestamps[0];
      console.log(`  Time between requests: ${timeDiff}ms`);
    }

    // Wait for database to settle
    console.log('Step 6: Waiting for database to settle...');
    await page.waitForTimeout(2000);

    // Check database for duplicate users
    console.log('\nStep 7: Checking database for users...');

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

      // Take screenshot of success
      await page.screenshot({
        path: `verification/feature-149-regression-${timestamp}.png`,
        fullPage: false
      });
      console.log('\n✅ Screenshot saved');

      // Cleanup test user
      console.log('\nStep 8: Cleaning up test user...');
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

      // Take screenshot of failure
      await page.screenshot({
        path: `verification/feature-149-regression-fail-${timestamp}.png`,
        fullPage: false
      });
      console.log('\n✅ Screenshot saved');

      // Cleanup duplicate users
      console.log('\nStep 8: Cleaning up duplicate test users...');
      await db.delete(users).where(eq(users.email, testEmail));
      console.log(`✅ Deleted ${foundUsers.length} test users`);

      return false;
    }
  } catch (error) {
    console.error('\n========================================');
    console.error('ERROR: Test execution failed');
    console.error(error);
    console.error('========================================\n');
    throw error;
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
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
    console.error('FATAL ERROR: Test execution failed');
    console.error(error);
    console.error('========================================\n');
    process.exit(1);
  });
