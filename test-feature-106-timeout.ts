/**
 * Feature #106: API timeout handling
 *
 * Verification script for timeout functionality
 *
 * Steps to verify:
 * 1. Navigate to network error test page
 * 2. Set client timeout to 5 seconds
 * 3. Select "Timeout Short" test (15 second server delay)
 * 4. Run test and verify timeout occurs
 * 5. Verify timeout error message displays
 * 6. Verify application doesn't hang
 * 7. Verify Retry option is available
 * 8. Test retry functionality works
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: number;
  description: string;
  passed: boolean;
  details: string;
  timestamp: string;
}

const results: TestResult[] = [];

function logResult(step: number, description: string, passed: boolean, details: string) {
  const result: TestResult = {
    step,
    description,
    passed,
    details,
    timestamp: new Date().toISOString(),
  };
  results.push(result);
  console.log(`\n${passed ? '✅' : '❌'} Step ${step}: ${description}`);
  console.log(`   ${details}`);
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testTimeoutHandling() {
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    console.log('\n=== Feature #106: API Timeout Handling ===\n');
    console.log('Starting browser automation test...\n');

    // Launch browser
    browser = await chromium.launch({
      headless: false, // Run in visible mode for verification
      slowMo: 500, // Slow down actions for visibility
    });

    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });

    page = await context.newPage();

    // Step 1: Navigate to network error test page
    console.log('\n📍 Step 1: Navigate to network error test page');
    await page.goto('http://localhost:3000/test-network-error', {
      waitUntil: 'networkidle',
    });

    const pageTitle = await page.title();
    if (pageTitle.includes('Network Error Test Page')) {
      logResult(
        1,
        'Navigate to network error test page',
        true,
        `Page loaded successfully: ${pageTitle}`
      );
    } else {
      logResult(
        1,
        'Navigate to network error test page',
        false,
        `Page title incorrect: ${pageTitle}`
      );
      return;
    }

    // Wait for page to fully load
    await sleep(1000);

    // Step 2: Set client timeout to 5 seconds
    console.log('\n📍 Step 2: Set client timeout to 5 seconds');
    const timeoutSlider = page.locator('input[type="range"]').nth(1); // Second slider is for timeout

    // Get initial value
    const initialValue = await timeoutSlider.inputValue();
    console.log(`   Initial timeout value: ${initialValue}ms`);

    // Set timeout to 5000ms (5 seconds)
    await timeoutSlider.evaluate((el: any) => {
      el.value = 5000;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await sleep(500);

    // Verify timeout was set
    const timeoutLabel = await page.locator('text=/Client Timeout:/').textContent();
    if (timeoutLabel?.includes('5.0s')) {
      logResult(
        2,
        'Set client timeout to 5 seconds',
        true,
        `Timeout set to: ${timeoutLabel?.trim()}`
      );
    } else {
      logResult(
        2,
        'Set client timeout to 5 seconds',
        false,
        `Timeout label: ${timeoutLabel}`
      );
      return;
    }

    // Step 3: Select "Timeout Short" test
    console.log('\n📍 Step 3: Select "Timeout Short" test');
    const testSelector = page.locator('select');
    await testSelector.selectOption('timeout-short');

    await sleep(500);

    const selectedOption = await testSelector.inputValue();
    if (selectedOption === 'timeout-short') {
      logResult(
        3,
        'Select "Timeout Short" test',
        true,
        'Test scenario selected: timeout-short (15s server delay)'
      );
    } else {
      logResult(
        3,
        'Select "Timeout Short" test',
        false,
        `Selected value: ${selectedOption}`
      );
      return;
    }

    // Step 4: Run test and verify timeout occurs
    console.log('\n📍 Step 4: Run test and verify timeout occurs');
    const runButton = page.locator('button:has-text("Run Test")');

    // Record start time
    const startTime = Date.now();

    // Click run button
    await runButton.click();

    // Wait for loading state
    await page.waitForSelector('text=Loading...', { timeout: 2000 });

    console.log('   ⏱️ Waiting for timeout (should occur within 6 seconds)...');

    // Wait for timeout error (should appear within 6 seconds due to 5 second timeout)
    try {
      await page.waitForSelector('text=Request timed out', { timeout: 8000 });

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Verify timeout occurred within expected time (5-7 seconds)
      if (duration >= 4000 && duration <= 8000) {
        logResult(
          4,
          'Run test and verify timeout occurs',
          true,
          `Timeout occurred after ${duration}ms (expected: 5000ms ± 2s)`
        );
      } else {
        logResult(
          4,
          'Run test and verify timeout occurs',
          false,
          `Timeout duration ${duration}ms outside expected range (4000-8000ms)`
        );
        return;
      }
    } catch (e) {
      logResult(
        4,
        'Run test and verify timeout occurs',
        false,
        `Timeout did not occur within expected time: ${e}`
      );
      return;
    }

    // Step 5: Verify timeout error message displays
    console.log('\n📍 Step 5: Verify timeout error message displays');
    const errorMessage = await page.locator('text=Request timed out').textContent();
    const fullMessage = await page.locator('.text-red-800, .text-gray-900').first().textContent();

    if (errorMessage?.includes('timed out') || fullMessage?.includes('timed out')) {
      logResult(
        5,
        'Verify timeout error message displays',
        true,
        `Error message: "${errorMessage?.trim() || fullMessage?.trim()}"`
      );
    } else {
      logResult(
        5,
        'Verify timeout error message displays',
        false,
        `Expected timeout message not found. Got: ${fullMessage}`
      );
      return;
    }

    // Step 6: Verify application doesn't hang
    console.log('\n📍 Step 6: Verify application doesn\'t hang');

    // Check that page is responsive
    try {
      // Try to interact with the page
      const isClickable = await page.locator('button:has-text("Try Again")').isVisible({ timeout: 2000 });

      if (isClickable) {
        logResult(
          6,
          'Verify application doesn\'t hang',
          true,
          'Page is responsive - Retry button is visible and clickable'
        );
      } else {
        logResult(
          6,
          'Verify application doesn\'t hang',
          false,
          'Page appears to be unresponsive'
        );
        return;
      }
    } catch (e) {
      logResult(
        6,
        'Verify application doesn\'t hang',
        false,
        `Error checking page responsiveness: ${e}`
      );
      return;
    }

    // Step 7: Verify Retry option is available
    console.log('\n📍 Step 7: Verify Retry option is available');

    const retryButton = page.locator('button:has-text("Try Again"), button:has-text("Retry")');
    const isRetryVisible = await retryButton.isVisible();

    if (isRetryVisible) {
      const retryText = await retryButton.textContent();
      logResult(
        7,
        'Verify Retry option is available',
        true,
        `Retry button visible with text: "${retryText?.trim()}"`
      );
    } else {
      logResult(
        7,
        'Verify Retry option is available',
        false,
        'Retry button not found'
      );
      return;
    }

    // Step 8: Test retry functionality
    console.log('\n📍 Step 8: Test retry functionality');

    // Change test to success scenario first
    await testSelector.selectOption('success');
    await sleep(500);

    // Click retry button
    await retryButton.click();

    // Wait for success response
    try {
      await page.waitForSelector('text=Test Passed', { timeout: 6000 });

      const successMessage = await page.locator('text=Test Passed').isVisible();

      if (successMessage) {
        logResult(
          8,
          'Test retry functionality works',
          true,
          'Retry successful - Request completed after clicking retry'
        );
      } else {
        logResult(
          8,
          'Test retry functionality works',
          false,
          'Success message not found after retry'
        );
      }
    } catch (e) {
      logResult(
        8,
        'Test retry functionality works',
        false,
        `Retry did not succeed: ${e}`
      );
      return;
    }

    // Final summary
    console.log('\n=== Test Summary ===\n');
    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    const percentage = Math.round((passed / total) * 100);

    results.forEach(result => {
      console.log(`${result.passed ? '✅' : '❌'} Step ${result.step}: ${result.description}`);
    });

    console.log(`\n📊 Results: ${passed}/${total} steps passed (${percentage}%)\n`);

    if (passed === total) {
      console.log('🎉 Feature #106 is WORKING correctly!\n');
      console.log('✅ API timeout handling is fully functional');
      console.log('✅ Timeout occurs within expected time');
      console.log('✅ Error messages display correctly');
      console.log('✅ Application remains responsive');
      console.log('✅ Retry functionality works\n');
    } else {
      console.log('⚠️  Feature #106 has issues that need to be addressed.\n');
    }

    // Take final screenshot
    await page.screenshot({
      path: 'verification/feature-106-final.png',
      fullPage: true,
    });
    console.log('📸 Screenshot saved: verification/feature-106-final.png\n');

  } catch (error) {
    console.error('\n❌ Test failed with error:', error);
    logResult(
      0,
      'Test execution',
      false,
      `Fatal error: ${error}`
    );
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }
}

// Run the test
testTimeoutHandling().catch(console.error);
