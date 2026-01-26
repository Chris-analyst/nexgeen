import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: string;
  status: 'PASS' | 'FAIL';
  details: string;
  timestamp: string;
}

const results: TestResult[] = [];

function logResult(step: string, status: 'PASS' | 'FAIL', details: string) {
  const result = {
    step,
    status,
    details,
    timestamp: new Date().toISOString(),
  };
  results.push(result);
  console.log(`[${status}] ${step}: ${details}`);
}

async function setupBrowser(): Promise<{ browser: Browser; context: BrowserContext; page: Page }> {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: './verification/',
      size: { width: 1280, height: 720 },
    },
  });

  const page = await context.newPage();

  // Listen for console messages
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('Browser Console Error:', msg.text());
    }
  });

  return { browser, context, page };
}

async function cleanupTestUser(page: Page, email: string) {
  try {
    // Navigate to dashboard
    await page.goto('http://localhost:3000/dashboard');

    // Check if we're logged in
    const currentUrl = page.url();
    if (!currentUrl.includes('/dashboard')) {
      console.log('Not logged in, skipping cleanup');
      return;
    }

    // Go to security settings to delete account
    await page.goto('http://localhost:3000/dashboard/security');

    // Fill in password for deletion
    const testPassword = 'TestPass123!';
    await page.fill('input[name="currentPassword"]', testPassword);

    // Click delete button
    const deleteButton = page.locator('button:has-text("Delete Account")');
    await deleteButton.click();

    // Wait for redirect to home
    await page.waitForURL('http://localhost:3000/', { timeout: 5000 });

    console.log(`Test user ${email} cleaned up successfully`);
  } catch (error) {
    console.log(`Cleanup failed or user not found: ${error}`);
  }
}

async function main() {
  console.log('=== Feature #196: Success Message After Registration ===\n');
  console.log('Starting verification at:', new Date().toISOString());

  const { browser, context, page } = await setupBrowser();

  try {
    // Generate unique test email
    const timestamp = Date.now();
    const testEmail = `feature-196-test-${timestamp}@example.com`;
    const testName = `Feature196Test ${timestamp}`;
    const testPassword = 'TestPass123!';

    // Step 1: Navigate to registration page
    console.log('\n--- Step 1: Navigate to registration ---');
    await page.goto('http://localhost:3000/sign-up');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'verification/feature-196-01-signup-page.png' });
    logResult('Navigate to registration', 'PASS', 'Successfully navigated to sign-up page');

    // Step 2: Fill in registration form with valid data
    console.log('\n--- Step 2: Fill registration form ---');
    await page.fill('input[name="name"]', testName);
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.screenshot({ path: 'verification/feature-196-02-form-filled.png' });
    logResult('Fill registration form', 'PASS', `Form filled with: ${testEmail}`);

    // Step 3: Submit form
    console.log('\n--- Step 3: Submit registration form ---');
    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();
    logResult('Submit registration form', 'PASS', 'Form submitted successfully');

    // Step 4: Wait for redirect to dashboard
    console.log('\n--- Step 4: Wait for redirect to dashboard ---');
    await page.waitForURL('http://localhost:3000/dashboard?registration=success', { timeout: 5000 });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'verification/feature-196-03-redirected-to-dashboard.png' });
    logResult('Redirect to dashboard', 'PASS', 'Successfully redirected to dashboard with registration=success parameter');

    // Step 5: Verify success message displays
    console.log('\n--- Step 5: Verify success message displays ---');
    await page.waitForTimeout(1000); // Wait for toast to appear

    // Check for toast notification
    const toastVisible = await page.isVisible('text=Welcome to NexGeen! Your account has been created successfully.');
    await page.screenshot({ path: 'verification/feature-196-04-success-message-displayed.png' });

    if (toastVisible) {
      logResult('Success message displays', 'PASS', 'Success message is visible on page');
    } else {
      logResult('Success message displays', 'FAIL', 'Success message not found');
    }

    // Step 6: Verify message is positive/encouraging
    console.log('\n--- Step 6: Verify message is positive/encouraging ---');
    const toastElement = page.locator('text=Welcome to NexGeen!');
    const messageText = await toastElement.textContent();
    const isPositive = messageText?.includes('Welcome') && messageText?.includes('successfully');

    if (isPositive) {
      logResult('Message is positive/encouraging', 'PASS', `Message: "${messageText}"`);
    } else {
      logResult('Message is positive/encouraging', 'FAIL', `Message: "${messageText}"`);
    }

    // Step 7: Verify message style (green/success color)
    console.log('\n--- Step 7: Verify message style ---');
    const toastContainer = page.locator('.border-green-500').first();
    const hasGreenBorder = await toastContainer.isVisible();

    if (hasGreenBorder) {
      logResult('Message has green/success color', 'PASS', 'Toast has green border indicating success');
    } else {
      logResult('Message has green/success color', 'FAIL', 'Green border not found');
    }

    // Check for success icon
    const successIcon = page.locator('svg.text-green-500').first();
    const hasSuccessIcon = await successIcon.isVisible();
    await page.screenshot({ path: 'verification/feature-196-05-message-style.png' });

    if (hasSuccessIcon) {
      logResult('Success icon displayed', 'PASS', 'Green success checkmark icon is visible');
    } else {
      logResult('Success icon displayed', 'FAIL', 'Success icon not found');
    }

    // Step 8: Verify auto-dismiss after 5 seconds
    console.log('\n--- Step 8: Verify auto-dismiss after 5 seconds ---');
    console.log('Waiting for toast to auto-dismiss (5 seconds)...');

    // Toast should be visible initially
    const visibleBefore = await page.isVisible('text=Welcome to NexGeen!');
    console.log(`Toast visible before 5s: ${visibleBefore}`);

    // Wait for auto-dismiss (5 seconds + 300ms fade-out)
    await page.waitForTimeout(5500);

    // Toast should be gone now
    const visibleAfter = await page.isVisible('text=Welcome to NexGeen!');
    await page.screenshot({ path: 'verification/feature-196-06-after-auto-dismiss.png' });
    console.log(`Toast visible after 5s: ${visibleAfter}`);

    if (visibleBefore && !visibleAfter) {
      logResult('Auto-dismiss after 5 seconds', 'PASS', 'Toast automatically dismissed after 5 seconds');
    } else if (!visibleBefore) {
      logResult('Auto-dismiss after 5 seconds', 'FAIL', 'Toast was not visible initially');
    } else {
      logResult('Auto-dismiss after 5 seconds', 'FAIL', 'Toast did not auto-dismiss');
    }

    // Step 9: Verify close button works
    console.log('\n--- Step 9: Verify close button functionality ---');

    // Reload the page to trigger the toast again
    await page.goto('http://localhost:3000/dashboard?registration=success');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(500);

    const closeButton = page.locator('button[aria-label="Close notification"]').first();
    const closeButtonVisible = await closeButton.isVisible();

    if (closeButtonVisible) {
      await closeButton.click();
      await page.waitForTimeout(500);
      const toastGone = !(await page.isVisible('text=Welcome to NexGeen!'));
      await page.screenshot({ path: 'verification/feature-196-07-after-close-click.png' });

      if (toastGone) {
        logResult('Close button works', 'PASS', 'Toast dismissed when close button clicked');
      } else {
        logResult('Close button works', 'FAIL', 'Toast still visible after close button clicked');
      }
    } else {
      logResult('Close button works', 'FAIL', 'Close button not found');
    }

    // Cleanup
    console.log('\n--- Cleanup ---');
    await cleanupTestUser(page, testEmail);
    await page.screenshot({ path: 'verification/feature-196-08-after-cleanup.png' });

  } catch (error) {
    console.error('\n!!! TEST FAILED WITH ERROR !!!');
    console.error(error);
    logResult('Test execution', 'FAIL', `Error: ${error}`);
    await page.screenshot({ path: 'verification/feature-196-error.png' });
  } finally {
    await context.close();
    await browser.close();
  }

  // Print summary
  console.log('\n=== TEST SUMMARY ===');
  console.log('Feature #196: Success Message After Registration\n');

  const passCount = results.filter((r) => r.status === 'PASS').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;

  results.forEach((result) => {
    console.log(`[${result.status}] ${result.step}`);
    console.log(`    ${result.details}`);
    console.log(`    Time: ${result.timestamp}\n`);
  });

  console.log(`\nTotal: ${results.length} tests`);
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);
  console.log(`\nSuccess Rate: ${((passCount / results.length) * 100).toFixed(1)}%`);

  if (failCount === 0) {
    console.log('\n✅ ALL TESTS PASSED - Feature #196 is WORKING!');
  } else {
    console.log('\n❌ SOME TESTS FAILED - Feature #196 needs fixes');
  }

  console.log('\nScreenshots saved to: verification/feature-196-*.png');
}

main().catch(console.error);
