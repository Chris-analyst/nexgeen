/**
 * Feature #191: URL Field Validation
 *
 * This script tests URL validation in candidate profile form.
 *
 * Test Steps:
 * 1. Navigate to profile edit page
 * 2. Enter invalid URL ('invalid-url') in portfolio field
 * 3. Submit form
 * 4. Verify 'Invalid URL format' error is displayed
 * 5. Enter valid URL ('https://valid.com')
 * 6. Verify error clears and form submits successfully
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: string;
  status: 'pass' | 'fail';
  details: string;
  screenshot?: string;
}

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testFeature191(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    console.log('=== Feature #191: URL Field Validation Test ===\n');

    // Step 1: Launch browser and navigate
    console.log('Step 1: Launching browser...');
    browser = await chromium.launch({
      headless: false,
      slowMo: 500,
    });
    context = await browser.newContext();
    page = await context.newPage();

    // Navigate to profile edit page
    await page.goto('http://localhost:3000/profile/edit');
    await sleep(2000);

    results.push({
      step: 'Navigate to profile edit page',
      status: 'pass',
      details: 'Successfully navigated to profile edit form',
    });
    console.log('✅ Step 1: Navigated to profile edit page\n');

    // Step 2: Fill form with invalid URL
    console.log('Step 2: Entering invalid URL in portfolio field...');
    await page.fill('input#portfolioUrl', 'invalid-url');
    await sleep(500);

    results.push({
      step: 'Enter invalid URL',
      status: 'pass',
      details: 'Entered "invalid-url" in portfolio field',
    });
    console.log('✅ Step 2: Entered invalid URL\n');

    // Step 3: Submit form
    console.log('Step 3: Submitting form with invalid URL...');
    await page.click('button[type="submit"]');
    await sleep(2000);

    results.push({
      step: 'Submit form with invalid URL',
      status: 'pass',
      details: 'Form submitted with invalid URL',
    });
    console.log('✅ Step 3: Form submitted\n');

    // Step 4: Verify error message
    console.log('Step 4: Verifying error message...');
    const errorVisible = await page.isVisible('text=Invalid URL format');

    if (errorVisible) {
      await page.screenshot({ path: 'verification/feature-191-invalid-url-error.png' });
      results.push({
        step: 'Verify "Invalid URL format" error',
        status: 'pass',
        details: 'Error message displayed correctly',
        screenshot: 'verification/feature-191-invalid-url-error.png',
      });
      console.log('✅ Step 4: Error message "Invalid URL format" is displayed\n');
      console.log('   📸 Screenshot saved: verification/feature-191-invalid-url-error.png\n');
    } else {
      await page.screenshot({ path: 'verification/feature-191-error-missing.png' });
      results.push({
        step: 'Verify "Invalid URL format" error',
        status: 'fail',
        details: 'Error message NOT displayed',
        screenshot: 'verification/feature-191-error-missing.png',
      });
      console.log('❌ Step 4: Error message NOT displayed\n');
    }

    // Step 5: Correct the URL to valid format
    console.log('Step 5: Correcting URL to valid format...');
    await page.fill('input#portfolioUrl', 'https://valid.com');
    await sleep(500);

    results.push({
      step: 'Enter valid URL',
      status: 'pass',
      details: 'Entered "https://valid.com" in portfolio field',
    });
    console.log('✅ Step 5: Entered valid URL\n');

    // Step 6: Submit form again
    console.log('Step 6: Submitting form with valid URL...');
    await page.click('button[type="submit"]');
    await sleep(3000);

    // Check if we're redirected to dashboard (success) or still on form (error)
    const currentUrl = page.url();
    const redirectedToDashboard = currentUrl.includes('/dashboard');

    if (redirectedToDashboard) {
      await page.screenshot({ path: 'verification/feature-191-success-redirect.png' });
      results.push({
        step: 'Verify form submits successfully',
        status: 'pass',
        details: 'Form submitted successfully and redirected to dashboard',
        screenshot: 'verification/feature-191-success-redirect.png',
      });
      console.log('✅ Step 6: Form submitted successfully\n');
      console.log('   📸 Screenshot saved: verification/feature-191-success-redirect.png\n');
    } else {
      // Check if error is still present
      const errorStillVisible = await page.isVisible('text=Invalid URL format');

      if (!errorStillVisible) {
        await page.screenshot({ path: 'verification/feature-191-error-cleared.png' });
        results.push({
          step: 'Verify error clears',
          status: 'pass',
          details: 'Error message cleared after correction',
          screenshot: 'verification/feature-191-error-cleared.png',
        });
        console.log('✅ Step 6: Error message cleared\n');
        console.log('   📸 Screenshot saved: verification/feature-191-error-cleared.png\n');
      } else {
        await page.screenshot({ path: 'verification/feature-191-error-persistent.png' });
        results.push({
          step: 'Verify error clears',
          status: 'fail',
          details: 'Error message did NOT clear after correction',
          screenshot: 'verification/feature-191-error-persistent.png',
        });
        console.log('❌ Step 6: Error message did NOT clear\n');
      }
    }

  } catch (error) {
    console.error('Test error:', error);
    results.push({
      step: 'Test execution',
      status: 'fail',
      details: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }

  return results;
}

// Run the test
testFeature191().then(results => {
  console.log('\n=== Test Results Summary ===\n');

  const passed = results.filter(r => r.status === 'pass').length;
  const failed = results.filter(r => r.status === 'fail').length;

  results.forEach(result => {
    const icon = result.status === 'pass' ? '✅' : '❌';
    console.log(`${icon} ${result.step}: ${result.details}`);
    if (result.screenshot) {
      console.log(`   📸 ${result.screenshot}`);
    }
  });

  console.log(`\nTotal: ${results.length} tests`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);

  if (failed === 0) {
    console.log('\n🎉 All tests passed!');
    process.exit(0);
  } else {
    console.log('\n❌ Some tests failed');
    process.exit(1);
  }
});
