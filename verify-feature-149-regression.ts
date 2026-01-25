/**
 * Regression Test for Feature #149: Double-click submit prevention
 *
 * This test verifies that double-clicking the submit button on the registration
 * form does NOT create duplicate user accounts.
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: string;
  status: 'pass' | 'fail';
  details: string;
  timestamp: string;
}

const results: TestResult[] = [];

function logResult(step: string, status: 'pass' | 'fail', details: string) {
  const result = {
    step,
    status,
    details,
    timestamp: new Date().toISOString()
  };
  results.push(result);
  console.log(`[${status.toUpperCase()}] ${step}: ${details}`);
  return result;
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkUserCountByEmail(email: string): Promise<number> {
  // Query the database directly
  const { DB } = await import('@/lib/db');
  const { users, eq, or } = await import('@/lib/schema');

  try {
    const allUsers = await DB.select()
      .from(users)
      .where(
        or(
          eq(users.email, email)
        )
      );

    return allUsers.length;
  } catch (error) {
    console.error('Error checking user count:', error);
    return -1;
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('REGRESSION TEST: Feature #149 - Double-click submit prevention');
  console.log('='.repeat(60));
  console.log('');

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Generate unique test email
    const timestamp = Date.now();
    const testEmail = `regression-149-${timestamp}@example.com`;
    const testName = 'Regression Test 149';
    const testPassword = 'testPassword123';

    // STEP 1: Navigate to registration
    logResult('STEP 1', 'pass', 'Launching browser and navigating to registration page');

    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    context = await browser.newContext({
      viewport: { width: 1280, height: 720 }
    });

    page = await context.newPage();

    // Listen for console messages
    const consoleMessages: string[] = [];
    page.on('console', msg => {
      consoleMessages.push(msg.text());
    });

    // Listen for network requests
    const apiRequests: string[] = [];
    page.on('request', request => {
      if (request.url().includes('/api/')) {
        apiRequests.push(`${request.method()} ${request.url()}`);
      }
    });

    await page.goto('http://localhost:3000/sign-up', {
      waitUntil: 'networkidle'
    });

    await sleep(1000);
    logResult('STEP 1', 'pass', `Navigated to registration page: http://localhost:3000/sign-up`);

    // STEP 2: Fill form with unique email
    logResult('STEP 2', 'pass', `Filling form with email: ${testEmail}`);

    await page.waitForSelector('input[name="email"]', { timeout: 5000 });

    await page.fill('input[name="name"]', testName);
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    await sleep(500);

    const nameValue = await page.inputValue('input[name="name"]');
    const emailValue = await page.inputValue('input[name="email"]');
    const passwordValue = await page.inputValue('input[name="password"]');

    if (nameValue === testName && emailValue === testEmail && passwordValue === testPassword) {
      logResult('STEP 2', 'pass', 'Form filled successfully with unique email');
    } else {
      logResult('STEP 2', 'fail', 'Form filling failed');
      throw new Error('Failed to fill form');
    }

    // STEP 3: Rapidly double-click submit button
    logResult('STEP 3', 'pass', 'Executing rapid double-click on submit button');

    const submitButton = await page.locator('button[type="submit"]').first();

    // Check button state before clicks
    const isDisabledBefore = await submitButton.isDisabled();
    logResult('STEP 3', 'pass', `Button disabled before click: ${isDisabledBefore}`);

    // Take screenshot before clicking
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-149-regression-before-click.png`
    });

    // Rapidly click twice in quick succession (simulating double-click)
    console.log('  → Executing double-click...');

    // Click twice rapidly (simulating user double-click)
    await page.evaluate(() => {
      const button = document.querySelector('button[type="submit"]') as HTMLButtonElement;
      if (button) {
        button.click();
        setTimeout(() => button.click(), 50); // Second click after 50ms
      }
    });

    await sleep(100);

    // Check button state after clicks (should be disabled)
    const isDisabledAfter = await submitButton.isDisabled();
    logResult('STEP 3', 'pass', `Button disabled after click: ${isDisabledAfter}`);

    // Take screenshot after clicking
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-149-regression-after-click.png`
    });

    // Wait for navigation/processing
    await sleep(2000);

    // STEP 4: Check how many API calls were made
    logResult('STEP 4', 'pass', `Sign-up API calls made: ${apiRequests.filter(r => r.includes('sign-up')).length}`);

    const signUpCalls = apiRequests.filter(r => r.includes('sign-up'));
    if (signUpCalls.length === 1) {
      logResult('STEP 4', 'pass', 'Only ONE sign-up API call made (prevention working)');
    } else if (signUpCalls.length === 0) {
      logResult('STEP 4', 'fail', 'No sign-up API calls made');
    } else {
      logResult('STEP 4', 'fail', `MULTIPLE sign-up API calls made: ${signUpCalls.length} (DOUBLE-CLICK NOT PREVENTED!)`);
    }

    // Wait for redirect to dashboard
    await page.waitForURL('**/dashboard**', { timeout: 5000 }).catch(() => {
      logResult('STEP 4', 'warn', 'Did not redirect to dashboard (may have errors)');
    });

    // Take screenshot of result
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-149-regression-result.png`
    });

    const currentUrl = page.url();
    logResult('STEP 4', 'pass', `Current URL after submission: ${currentUrl}`);

    // STEP 5: Check database for duplicate users
    logResult('STEP 5', 'pass', 'Checking database for user records...');

    await sleep(2000); // Give database time to persist

    const userCount = await checkUserCountByEmail(testEmail);

    if (userCount === -1) {
      logResult('STEP 5', 'fail', 'Database query failed');
    } else if (userCount === 1) {
      logResult('STEP 5', 'pass', '✅ EXACTLY ONE user record created (double-click prevention works!)');
    } else if (userCount === 0) {
      logResult('STEP 5', 'fail', 'No user records created (registration failed)');
    } else {
      logResult('STEP 5', 'fail', `❌ MULTIPLE user records created: ${userCount} (DOUBLE-CLICK NOT PREVENTED!)`);
    }

    // STEP 6: Verify console for errors
    logResult('STEP 6', 'pass', 'Checking console for errors...');

    const errors = consoleMessages.filter(msg =>
      msg.toLowerCase().includes('error') ||
      msg.toLowerCase().includes('failed')
    );

    if (errors.length === 0) {
      logResult('STEP 6', 'pass', 'No console errors detected');
    } else {
      logResult('STEP 6', 'warn', `Console errors found: ${errors.length}`);
      errors.forEach(err => console.log(`  - ${err}`));
    }

    // FINAL VERDICT
    console.log('');
    console.log('='.repeat(60));
    console.log('REGRESSION TEST VERDICT:');
    console.log('='.repeat(60));

    const apiCallsCorrect = signUpCalls.length === 1;
    const singleUserRecord = userCount === 1;

    if (apiCallsCorrect && singleUserRecord) {
      console.log('✅ FEATURE #149: PASSING - No regression detected');
      console.log('');
      console.log('Verification Summary:');
      console.log('  • API calls: 1 (correct)');
      console.log('  • Database records: 1 (correct)');
      console.log('  • Double-click prevention: WORKING ✅');
      console.log('');
      console.log('The form properly prevents duplicate submissions even when');
      console.log('the submit button is clicked rapidly multiple times.');
    } else {
      console.log('❌ FEATURE #149: FAILING - REGRESSION DETECTED!');
      console.log('');
      console.log('Issues Found:');
      if (!apiCallsCorrect) {
        console.log(`  • Multiple API calls: ${signUpCalls.length} (should be 1)`);
      }
      if (!singleUserRecord) {
        console.log(`  • Multiple database records: ${userCount} (should be 1)`);
      }
      console.log('');
      console.log('The double-click prevention mechanism is NOT working!');
    }

    console.log('='.repeat(60));

    // Output detailed results
    console.log('');
    console.log('DETAILED RESULTS:');
    results.forEach(r => {
      console.log(`  [${r.status.toUpperCase()}] ${r.step}: ${r.details}`);
    });

  } catch (error) {
    logResult('ERROR', 'fail', `Test execution failed: ${error}`);
    console.error(error);
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }
}

main();
