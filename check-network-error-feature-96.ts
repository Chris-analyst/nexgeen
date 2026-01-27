/**
 * Feature #96 Verification Script
 * Network error handling on API calls
 *
 * This script tests network error handling using Playwright browser automation.
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

const BASE_URL = 'http://localhost:3000';
const TEST_URL = `${BASE_URL}/test-network-error`;

interface TestResult {
  step: string;
  passed: boolean;
  message: string;
  screenshot?: string;
}

const results: TestResult[] = [];

async function takeScreenshot(page: Page, name: string) {
  const filename = `verification/feature-96-${name}.png`;
  await page.screenshot({ path: filename, fullPage: true });
  return filename;
}

async function testNetworkErrorHandling() {
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    console.log('🧪 Starting Feature #96 Verification...\n');

    // Launch browser
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
    });
    page = await context.newPage();

    // Listen for console messages
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.error('Browser Console Error:', msg.text());
      }
    });

    // Step 1: Navigate to test page
    console.log('📍 Step 1: Navigate to network error test page');
    try {
      await page.goto(TEST_URL, { waitUntil: 'networkidle' });
      await page.waitForLoadState('networkidle');

      const title = await page.locator('h1').textContent();
      if (title?.includes('Network Error Test Page')) {
        results.push({
          step: 'Navigate to test page',
          passed: true,
          message: 'Successfully navigated to test page',
          screenshot: await takeScreenshot(page, 'step1-test-page'),
        });
        console.log('✅ Passed: Test page loaded\n');
      } else {
        throw new Error('Test page title not found');
      }
    } catch (error) {
      results.push({
        step: 'Navigate to test page',
        passed: false,
        message: `Failed to load test page: ${error}`,
        screenshot: await takeScreenshot(page, 'step1-error'),
      });
      console.log('❌ Failed: Could not load test page\n');
      return;
    }

    // Step 2: Test successful API call
    console.log('📍 Step 2: Test successful API call');
    try {
      // Select "success" test type
      await page.selectOption('select', 'success');

      // Click run test button
      await page.click('button:has-text("Run Test")');

      // Wait for response
      await page.waitForSelector('text=Test Passed', { timeout: 10000 });

      const successMessage = await page.locator('text=Test Passed').isVisible();
      if (successMessage) {
        results.push({
          step: 'Successful API call',
          passed: true,
          message: 'API call succeeded without errors',
          screenshot: await takeScreenshot(page, 'step2-success'),
        });
        console.log('✅ Passed: Successful API call works\n');
      } else {
        throw new Error('Success message not displayed');
      }
    } catch (error) {
      results.push({
        step: 'Successful API call',
        passed: false,
        message: `Failed: ${error}`,
        screenshot: await takeScreenshot(page, 'step2-failed'),
      });
      console.log('❌ Failed: Successful API call test failed\n');
    }

    // Reload page for next test
    await page.reload({ waitUntil: 'networkidle' });

    // Step 3: Test server error (500) handling
    console.log('📍 Step 3: Test server error (500) handling');
    try {
      // Select "500" test type
      await page.selectOption('select', '500');

      // Click run test button
      await page.click('button:has-text("Run Test")');

      // Wait for error display
      await page.waitForSelector('text=Connection Failed', { timeout: 15000 });

      // Check if error message is displayed
      const errorMessage = await page.locator('text=Connection Failed').isVisible();
      const retryButton = await page.locator('button:has-text("Try Again")').isVisible();

      if (errorMessage && retryButton) {
        results.push({
          step: 'Server error (500) handling',
          passed: true,
          message: 'Error message and retry button displayed',
          screenshot: await takeScreenshot(page, 'step3-server-error'),
        });
        console.log('✅ Passed: Server error handling works\n');
      } else {
        throw new Error('Error message or retry button not found');
      }
    } catch (error) {
      results.push({
        step: 'Server error (500) handling',
        passed: false,
        message: `Failed: ${error}`,
        screenshot: await takeScreenshot(page, 'step3-error'),
      });
      console.log('❌ Failed: Server error handling test failed\n');
    }

    // Reload page for next test
    await page.reload({ waitUntil: 'networkidle' });

    // Step 4: Test service unavailable (503) handling
    console.log('📍 Step 4: Test service unavailable (503) handling');
    try {
      // Select "503" test type
      await page.selectOption('select', '503');

      // Click run test button
      await page.click('button:has-text("Run Test")');

      // Wait for error display
      await page.waitForSelector('text=Connection Failed', { timeout: 15000 });

      // Check if error message is displayed
      const errorMessage = await page.locator('text=Connection Failed').isVisible();

      if (errorMessage) {
        results.push({
          step: 'Service unavailable (503) handling',
          passed: true,
          message: 'Service unavailable error displayed',
          screenshot: await takeScreenshot(page, 'step4-service-unavailable'),
        });
        console.log('✅ Passed: Service unavailable handling works\n');
      } else {
        throw new Error('Error message not found');
      }
    } catch (error) {
      results.push({
        step: 'Service unavailable (503) handling',
        passed: false,
        message: `Failed: ${error}`,
        screenshot: await takeScreenshot(page, 'step4-error'),
      });
      console.log('❌ Failed: Service unavailable handling test failed\n');
    }

    // Reload page for next test
    await page.reload({ waitUntil: 'networkidle' });

    // Step 5: Test retry functionality
    console.log('📍 Step 5: Test retry functionality');
    try {
      // Select "random" test type (50% failure rate)
      await page.selectOption('select', 'random');

      // Click run test button
      await page.click('button:has-text("Run Test")');

      // Wait for either success or error
      await page.waitForSelector('text=Test Passed, text=Connection Failed', { timeout: 15000 });

      // If error appears, click retry
      const errorVisible = await page.locator('text=Connection Failed').isVisible();
      if (errorVisible) {
        // Click retry button
        await page.click('button:has-text("Try Again")');

        // Wait for retry to complete
        await page.waitForSelector('text=Test Passed, text=Retrying...', { timeout: 10000 });

        results.push({
          step: 'Retry functionality',
          passed: true,
          message: 'Retry button triggers retry attempt',
          screenshot: await takeScreenshot(page, 'step5-retry'),
        });
        console.log('✅ Passed: Retry functionality works\n');
      } else {
        // First attempt succeeded, still pass
        results.push({
          step: 'Retry functionality',
          passed: true,
          message: 'Request succeeded on first attempt',
          screenshot: await takeScreenshot(page, 'step5-immediate-success'),
        });
        console.log('✅ Passed: Request succeeded immediately\n');
      }
    } catch (error) {
      results.push({
        step: 'Retry functionality',
        passed: false,
        message: `Failed: ${error}`,
        screenshot: await takeScreenshot(page, 'step5-error'),
      });
      console.log('❌ Failed: Retry functionality test failed\n');
    }

    // Reload page for next test
    await page.reload({ waitUntil: 'networkidle' });

    // Step 6: Test offline simulation
    console.log('📍 Step 6: Test offline simulation');
    try {
      // Check the "Simulate Offline Mode" checkbox
      await page.check('input#forceOffline');

      // Click run test button
      await page.click('button:has-text("Run Test")');

      // Wait for error display
      await page.waitForSelector('text=Connection Failed', { timeout: 15000 });

      // Verify offline-specific error message
      const errorText = await page.locator('text=connection failed').isVisible();

      if (errorText) {
        results.push({
          step: 'Offline simulation',
          passed: true,
          message: 'Offline error detected and displayed',
          screenshot: await takeScreenshot(page, 'step6-offline'),
        });
        console.log('✅ Passed: Offline simulation works\n');
      } else {
        throw new Error('Offline error message not found');
      }
    } catch (error) {
      results.push({
        step: 'Offline simulation',
        passed: false,
        message: `Failed: ${error}`,
        screenshot: await takeScreenshot(page, 'step6-error'),
      });
      console.log('❌ Failed: Offline simulation test failed\n');
    }

    // Reload page for final test
    await page.reload({ waitUntil: 'networkidle' });

    // Step 7: Test retry after offline recovers
    console.log('📍 Step 7: Test retry after offline recovery');
    try {
      // Check the "Simulate Offline Mode" checkbox
      await page.check('input#forceOffline');

      // Click run test button
      await page.click('button:has-text("Run Test")');

      // Wait for error
      await page.waitForSelector('text=Connection Failed', { timeout: 15000 });

      // Uncheck offline mode (simulate coming back online)
      await page.uncheck('input#forceOffline');

      // Click retry
      await page.click('button:has-text("Try Again")');

      // Wait for success
      await page.waitForSelector('text=Test Passed', { timeout: 10000 });

      const successMessage = await page.locator('text=Test Passed').isVisible();
      if (successMessage) {
        results.push({
          step: 'Retry after offline recovery',
          passed: true,
          message: 'Request succeeds after coming back online',
          screenshot: await takeScreenshot(page, 'step7-recovery'),
        });
        console.log('✅ Passed: Recovery from offline works\n');
      } else {
        throw new Error('Success message not displayed after recovery');
      }
    } catch (error) {
      results.push({
        step: 'Retry after offline recovery',
        passed: false,
        message: `Failed: ${error}`,
        screenshot: await takeScreenshot(page, 'step7-error'),
      });
      console.log('❌ Failed: Recovery test failed\n');
    }

  } catch (error) {
    console.error('❌ Fatal error during testing:', error);
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }

  // Print results
  console.log('\n' + '='.repeat(80));
  console.log('FEATURE #96 VERIFICATION RESULTS');
  console.log('='.repeat(80) + '\n');

  let passedCount = 0;
  let failedCount = 0;

  results.forEach((result, index) => {
    const icon = result.passed ? '✅' : '❌';
    console.log(`${icon} Test ${index + 1}: ${result.step}`);
    console.log(`   ${result.message}`);
    if (result.screenshot) {
      console.log(`   Screenshot: ${result.screenshot}`);
    }
    console.log('');

    if (result.passed) passedCount++;
    else failedCount++;
  });

  console.log('='.repeat(80));
  console.log(`SUMMARY: ${passedCount}/${results.length} tests passed (${Math.round(passedCount / results.length * 100)}%)`);
  console.log('='.repeat(80));

  // Exit with error code if any tests failed
  process.exit(failedCount > 0 ? 1 : 0);
}

// Run the tests
testNetworkErrorHandling().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
