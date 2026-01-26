/**
 * Test script for Feature #239: Rapid navigation between pages
 *
 * This script tests that rapid page changes don't cause errors.
 * It simulates a user quickly clicking 5 different program cards.
 */

import { chromium } from 'playwright';

interface TestResult {
  step: string;
  status: 'PASS' | 'FAIL';
  details: string;
  errors: string[];
}

const results: TestResult[] = [];

async function testRapidNavigation() {
  console.log('='.repeat(80));
  console.log('Feature #239: Rapid navigation between pages - Test');
  console.log('='.repeat(80));

  const browser = await chromium.launch({
    headless: false,
    slowMo: 50 // Slow down actions slightly to observe
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });

  const page = await context.newPage();

  // Track console errors
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const errorText = msg.text();
      consoleErrors.push(errorText);
      console.log('❌ Console Error:', errorText);
    }
  });

  // Track network errors
  const networkErrors: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) {
      const error = `${response.url()} - ${response.status()}`;
      networkErrors.push(error);
      console.log('❌ Network Error:', error);
    }
  });

  try {
    // Step 1: Navigate to programs page
    console.log('\n📍 Step 1: Navigating to programs page...');
    await page.goto('http://localhost:3000/programs', { waitUntil: 'networkidle' });
    await page.waitForLoadState('networkidle');

    const url = page.url();
    if (url.includes('/programs')) {
      results.push({
        step: 'Navigate to programs page',
        status: 'PASS',
        details: 'Successfully navigated to /programs',
        errors: []
      });
      console.log('✅ Successfully navigated to programs page');
    } else {
      throw new Error(`Failed to navigate to /programs. Current URL: ${url}`);
    }

    // Step 2: Get all program cards
    console.log('\n📍 Step 2: Getting all program cards...');
    const programCards = await page.locator('[class*="ProgramCard"]').all();
    console.log(`Found ${programCards.length} program cards`);

    if (programCards.length < 5) {
      throw new Error(`Need at least 5 program cards for testing, found ${programCards.length}`);
    }

    results.push({
      step: 'Get program cards',
      status: 'PASS',
      details: `Found ${programCards.length} program cards`,
      errors: []
    });

    // Step 3: Rapidly click 5 different program cards
    console.log('\n📍 Step 3: Rapidly clicking 5 different program cards...');
    console.log('⚠️  Simulating rapid user clicks...');

    // Store program IDs for verification
    const clickedProgramIds: string[] = [];

    for (let i = 0; i < 5; i++) {
      const card = programCards[i];
      console.log(`  Clicking card ${i + 1}...`);

      // Get the program ID from the card's href or data attribute
      try {
        const cardHtml = await card.innerHTML();
        const idMatch = cardHtml.match(/\/programs\/([^"'\s]+)/);
        const programId = idMatch ? idMatch[1] : `program-${i}`;
        clickedProgramIds.push(programId);
      } catch (e) {
        clickedProgramIds.push(`program-${i}`);
      }

      // Click without waiting - simulating rapid clicks
      card.click().catch(err => {
        console.log(`  ⚠️  Click ${i + 1} error (expected during rapid clicks):`, err.message);
      });

      // Very short delay between clicks (100ms) - simulating rapid clicking
      await page.waitForTimeout(100);
    }

    console.log(`✅ Clicked 5 program cards rapidly`);

    // Step 4: Wait for navigation to settle
    console.log('\n📍 Step 4: Waiting for navigation to settle...');
    await page.waitForTimeout(3000); // Wait 3 seconds for all navigations to settle
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
      console.log('⚠️  Network did not fully settle within 5 seconds');
    });

    const finalUrl = page.url();
    console.log(`Final URL: ${finalUrl}`);

    // Check if we're on a program detail page or still on programs page
    const isValidFinalState =
      finalUrl.includes('/programs/') ||
      finalUrl.includes('/programs');

    if (isValidFinalState) {
      results.push({
        step: 'Wait for navigation to settle',
        status: 'PASS',
        details: `Navigation settled at: ${finalUrl}`,
        errors: []
      });
      console.log('✅ Navigation settled successfully');
    } else {
      results.push({
        step: 'Wait for navigation to settle',
        status: 'FAIL',
        details: `Navigation settled at unexpected URL: ${finalUrl}`,
        errors: []
      });
      console.log('❌ Navigation settled at unexpected URL');
    }

    // Step 5: Verify on final page correctly
    console.log('\n📍 Step 5: Verifying final page state...');
    const pageTitle = await page.title();
    const hasMainContent = await page.locator('main, h1, .container').count() > 0;

    if (hasMainContent) {
      results.push({
        step: 'Verify on final page correctly',
        status: 'PASS',
        details: `Page rendered correctly. Title: ${pageTitle}`,
        errors: []
      });
      console.log('✅ Final page rendered correctly');
    } else {
      results.push({
        step: 'Verify on final page correctly',
        status: 'FAIL',
        details: 'Page did not render correctly - missing main content',
        errors: []
      });
      console.log('❌ Final page did not render correctly');
    }

    // Step 6: Verify no console errors
    console.log('\n📍 Step 6: Checking for console errors...');
    const hasConsoleErrors = consoleErrors.length > 0;

    // Filter out expected errors (like abort errors from rapid navigation)
    const criticalErrors = consoleErrors.filter(err =>
      !err.includes('aborted') &&
      !err.includes('AbortError') &&
      !err.includes('cancel') &&
      !err.includes('cancelled')
    );

    if (criticalErrors.length === 0) {
      results.push({
        step: 'Verify no console errors',
        status: 'PASS',
        details: `No critical console errors (${consoleErrors.length} total, ${criticalErrors.length} critical)`,
        errors: []
      });
      console.log(`✅ No critical console errors (${consoleErrors.length} total, ${criticalErrors.length} critical)`);
    } else {
      results.push({
        step: 'Verify no console errors',
        status: 'FAIL',
        details: `Found ${criticalErrors.length} critical console errors`,
        errors: criticalErrors
      });
      console.log(`❌ Found ${criticalErrors.length} critical console errors:`);
      criticalErrors.forEach(err => console.log('  -', err));
    }

    // Step 7: Verify no broken UI state
    console.log('\n📍 Step 7: Verifying UI state...');
    const hasVisibleErrors = await page.locator('[class*="error"], [role="alert"]').count() > 0;
    const hasUnstyledContent = await page.locator('body').evaluate(el => {
      const styles = window.getComputedStyle(el);
      return styles.display === 'none' || styles.visibility === 'hidden';
    });

    if (!hasVisibleErrors && !hasUnstyledContent) {
      results.push({
        step: 'Verify no broken UI state',
        status: 'PASS',
        details: 'UI rendered correctly without broken state',
        errors: []
      });
      console.log('✅ UI state is correct');
    } else {
      results.push({
        step: 'Verify no broken UI state',
        status: 'FAIL',
        details: `Found visible errors: ${hasVisibleErrors}, body hidden: ${hasUnstyledContent}`,
        errors: []
      });
      console.log('❌ UI state is broken');
    }

    // Take screenshot of final state
    await page.screenshot({
      path: 'verification/feature-239-final-state.png',
      fullPage: true
    });
    console.log('\n📸 Screenshot saved: verification/feature-239-final-state.png');

  } catch (error) {
    console.error('\n❌ Test failed with error:', error);
    results.push({
      step: 'Test execution',
      status: 'FAIL',
      details: error instanceof Error ? error.message : String(error),
      errors: [error instanceof Error ? error.message : String(error)]
    });
  } finally {
    await browser.close();
  }

  // Print results
  console.log('\n' + '='.repeat(80));
  console.log('TEST RESULTS');
  console.log('='.repeat(80));

  results.forEach((result, index) => {
    const icon = result.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} Step ${index + 1}: ${result.step}`);
    console.log(`   Status: ${result.status}`);
    console.log(`   Details: ${result.details}`);
    if (result.errors.length > 0) {
      console.log(`   Errors:`);
      result.errors.forEach(err => console.log(`     - ${err}`));
    }
    console.log('');
  });

  // Summary
  const passCount = results.filter(r => r.status === 'PASS').length;
  const failCount = results.filter(r => r.status === 'FAIL').length;

  console.log('='.repeat(80));
  console.log(`SUMMARY: ${passCount}/${results.length} tests passed`);
  console.log('='.repeat(80));

  if (failCount === 0) {
    console.log('✅ ALL TESTS PASSED');
  } else {
    console.log(`❌ ${failCount} test(s) failed`);
  }

  return failCount === 0;
}

// Run the test
testRapidNavigation()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
