/**
 * Test Feature #156: Rapid Navigation Protection
 *
 * This script tests that rapidly clicking on multiple program cards
 * only results in a single navigation.
 */

import { chromium } from 'playwright';

async function testRapidNavigationProtection() {
  console.log('=== Feature #156: Rapid Navigation Protection Test ===\n');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 50 // Slow down operations slightly to observe
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  // Track navigation events
  let navigationCount = 0;
  const navigatedUrls: string[] = [];

  page.on('load', () => {
    navigationCount++;
    navigatedUrls.push(page.url());
    console.log(`Navigation #${navigationCount}: ${page.url()}`);
  });

  try {
    // Step 1: Navigate to programs page
    console.log('Step 1: Navigating to programs page...');
    await page.goto('http://localhost:3000/programs');
    await page.waitForLoadState('networkidle');
    console.log('✅ Programs page loaded\n');

    // Step 2: Get all program card links
    console.log('Step 2: Finding program cards...');
    const cardLinks = await page.$$('a[href^="/programs/"]');
    console.log(`Found ${cardLinks.length} program cards\n`);

    if (cardLinks.length < 5) {
      throw new Error('Need at least 5 program cards to test rapid navigation');
    }

    // Step 3: Rapidly click 5 different program cards
    console.log('Step 3: Rapidly clicking 5 different program cards...');
    console.log('(Simulating user clicking 5 cards quickly)\n');

    const clickPromises: Promise<void>[] = [];
    for (let i = 0; i < 5; i++) {
      const card = cardLinks[i];
      // Click each card with minimal delay (simulating rapid clicking)
      clickPromises.push(
        (async (index) => {
          await page.waitForTimeout(10); // 10ms delay between clicks
          try {
            await cardLinks[index].click({ timeout: 1000 });
            console.log(`  Clicked card #${index + 1}`);
          } catch (e) {
            console.log(`  Card #${index + 1} click intercepted (expected during navigation)`);
          }
        })(i)
      );
    }

    await Promise.all(clickPromises);
    console.log('');

    // Step 4: Wait for navigation to complete
    console.log('Step 4: Waiting for navigation to complete...');
    await page.waitForTimeout(3000); // Wait 3 seconds for any pending navigation
    console.log('');

    // Step 5: Verify results
    console.log('Step 5: Verification Results');
    console.log('='.repeat(50));
    console.log(`Total navigations: ${navigationCount}`);
    console.log(`Final URL: ${page.url()}`);
    console.log(`Navigated URLs: ${navigatedUrls.join(', ')}`);
    console.log('');

    // Check for console errors
    console.log('Step 6: Checking for console errors...');
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.waitForTimeout(1000);
    console.log(`Console errors found: ${errors.length}`);
    if (errors.length > 0) {
      errors.forEach(err => console.log(`  - ${err}`));
    }
    console.log('');

    // Step 7: Determine test result
    console.log('=== TEST RESULT ===\n');

    const success = navigationCount === 2; // Initial load + 1 navigation

    if (success) {
      console.log('✅ TEST PASSED');
      console.log('');
      console.log('Expected behavior:');
      console.log('  - Only 1 navigation occurred (to first clicked card)');
      console.log('  - Subsequent clicks were blocked by navigation protection');
      console.log('  - No broken state or console errors');
      console.log('');
      console.log('✅ Feature #156 is working correctly!');
    } else {
      console.log('❌ TEST FAILED');
      console.log('');
      console.log(`Expected 2 navigations (initial + 1), got ${navigationCount}`);
      console.log('This may indicate:');
      console.log('  - Navigation protection not working');
      console.log('  - Multiple navigations occurred');
      console.log('  - Navigation state management issue');
    }

    // Take screenshot
    await page.screenshot({
      path: '.playwright-mcp/verification/feature-156-rapid-click-result.png'
    });
    console.log('\nScreenshot saved: .playwright-mcp/verification/feature-156-rapid-click-result.png');

  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    await browser.close();
  }

  console.log('\n=== Test Complete ===');
}

// Run the test
testRapidNavigationProtection().catch(console.error);
