/**
 * Feature #129: Test script for modal rapid click behavior
 *
 * This script simulates rapid clicking on the modal to verify:
 * 1. Only one modal opens even with rapid clicks
 * 2. Modal closes cleanly with rapid X and backdrop clicks
 * 3. No overlay duplicates occur
 * 4. No console errors appear
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

async function testRapidClicks() {
  console.log('🧪 Starting Feature #129 Test: Modal Rapid Click Handling\n');

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Launch browser
    browser = await chromium.launch({ headless: false });
    context = await browser.newContext();
    page = await context.newPage();

    // Listen for console messages
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    // Navigate to candidates page
    console.log('📍 Step 1: Navigating to candidates page...');
    await page.goto('http://localhost:3000/candidates');
    await page.waitForLoadState('networkidle');

    // Wait for candidates to load
    console.log('⏳ Waiting for candidates to load...');
    await page.waitForSelector('button:has-text("View Profile")', { timeout: 10000 });
    await page.waitForTimeout(1000);

    // Test 1: Rapid clicks on "View Profile" button
    console.log('\n🔁 Test 1: Rapidly clicking "View Profile" 3 times...');
    const viewProfileButton = page.locator('button:has-text("View Profile")').first();

    for (let i = 1; i <= 3; i++) {
      console.log(`  Click ${i}...`);
      await viewProfileButton.click();
      await page.waitForTimeout(50); // 50ms between clicks
    }

    // Wait for animations to complete
    await page.waitForTimeout(500);

    // Check if only one modal is open
    const modalCount = await page.locator('div[role="dialog"]').count();
    console.log(`  Modal count after rapid clicks: ${modalCount}`);

    if (modalCount === 1) {
      console.log('  ✅ PASS: Only one modal opened');
    } else {
      console.log(`  ❌ FAIL: Expected 1 modal, found ${modalCount}`);
    }

    // Take screenshot
    await page.screenshot({ path: 'verification/feature-129-test1-rapid-open.png' });
    console.log('  📸 Screenshot saved: verification/feature-129-test1-rapid-open.png');

    // Test 2: Rapid closing with X button
    console.log('\n🔁 Test 2: Rapidly clicking X button 3 times...');
    const closeButton = page.locator('button[aria-label="Close modal"]');

    for (let i = 1; i <= 3; i++) {
      console.log(`  Click ${i}...`);
      try {
        await closeButton.click({ timeout: 100 });
        await page.waitForTimeout(50);
      } catch (e) {
        // Button might disappear after first click
        console.log(`  (Button disappeared after click ${i - 1})`);
        break;
      }
    }

    // Wait for animations
    await page.waitForTimeout(500);

    // Check if modal is closed
    const modalCountAfterClose = await page.locator('div[role="dialog"]').count();
    console.log(`  Modal count after rapid close: ${modalCountAfterClose}`);

    if (modalCountAfterClose === 0) {
      console.log('  ✅ PASS: Modal closed cleanly');
    } else {
      console.log(`  ❌ FAIL: Expected 0 modals, found ${modalCountAfterClose}`);
    }

    // Test 3: Open again and test backdrop clicks
    console.log('\n🔁 Test 3: Opening modal and rapidly clicking backdrop...');
    await viewProfileButton.click();
    await page.waitForTimeout(300);

    const backdrop = page.locator('div.fixed.inset-0.bg-black').first();
    for (let i = 1; i <= 3; i++) {
      console.log(`  Backdrop click ${i}...`);
      try {
        await backdrop.click({ timeout: 100 });
        await page.waitForTimeout(50);
      } catch (e) {
        console.log(`  (Backdrop disappeared after click ${i - 1})`);
        break;
      }
    }

    await page.waitForTimeout(500);

    const modalCountAfterBackdrop = await page.locator('div[role="dialog"]').count();
    console.log(`  Modal count after backdrop clicks: ${modalCountAfterBackdrop}`);

    if (modalCountAfterBackdrop === 0) {
      console.log('  ✅ PASS: Modal closed cleanly from backdrop clicks');
    } else {
      console.log(`  ❌ FAIL: Expected 0 modals, found ${modalCountAfterBackdrop}`);
    }

    // Test 4: Alternating X and backdrop clicks
    console.log('\n🔁 Test 4: Opening modal and alternating X/backdrop clicks...');
    await viewProfileButton.click();
    await page.waitForTimeout(300);

    // Try X
    try {
      await closeButton.click({ timeout: 100 });
      console.log('  X button clicked');
      await page.waitForTimeout(50);
    } catch (e) {
      console.log('  X button not found');
    }

    // Try backdrop
    try {
      await backdrop.click({ timeout: 100 });
      console.log('  Backdrop clicked');
      await page.waitForTimeout(50);
    } catch (e) {
      console.log('  Backdrop not found');
    }

    await page.waitForTimeout(500);

    const modalCountAfterAlternating = await page.locator('div[role="dialog"]').count();
    console.log(`  Modal count after alternating clicks: ${modalCountAfterAlternating}`);

    if (modalCountAfterAlternating === 0) {
      console.log('  ✅ PASS: Modal handled alternating clicks cleanly');
    } else {
      console.log(`  ❌ FAIL: Expected 0 modals, found ${modalCountAfterAlternating}`);
    }

    // Test 5: Check for console errors
    console.log('\n🔍 Test 5: Checking for console errors...');
    if (errors.length === 0) {
      console.log('  ✅ PASS: No console errors detected');
    } else {
      console.log(`  ❌ FAIL: Found ${errors.length} console errors:`);
      errors.forEach((err, idx) => console.log(`    ${idx + 1}. ${err}`));
    }

    // Test 6: Check for overlay duplicates
    console.log('\n🔍 Test 6: Checking for overlay duplicates...');
    const overlayCount = await page.locator('div.fixed.inset-0.bg-black').count();
    console.log(`  Overlay count: ${overlayCount}`);

    if (overlayCount <= 1) {
      console.log('  ✅ PASS: No overlay duplicates');
    } else {
      console.log(`  ❌ FAIL: Found ${overlayCount} overlays (expected 0 or 1)`);
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('TEST SUMMARY');
    console.log('='.repeat(60));

    const allPassed =
      modalCount === 1 &&
      modalCountAfterClose === 0 &&
      modalCountAfterBackdrop === 0 &&
      modalCountAfterAlternating === 0 &&
      errors.length === 0 &&
      overlayCount <= 1;

    if (allPassed) {
      console.log('✅ ALL TESTS PASSED - Feature #129 is working correctly!');
    } else {
      console.log('❌ SOME TESTS FAILED - Please review the results above');
    }

    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Test error:', error);
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }
}

// Run the test
testRapidClicks();
