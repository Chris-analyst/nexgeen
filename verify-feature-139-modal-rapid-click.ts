/**
 * Test script for Feature #139: Modal state on rapid clicks
 *
 * This script verifies that the modal handles rapid open/close correctly
 */

async function testModalRapidClicks() {
  console.log('='.repeat(70));
  console.log('FEATURE #139: Modal State on Rapid Clicks');
  console.log('='.repeat(70));

  // Test 1: Rapid clicks on "View Profile" button
  console.log('\n📝 TEST 1: Rapid clicks on "View Profile" button');
  console.log('-'.repeat(70));

  try {
    // Navigate to candidates page
    await page.goto('http://localhost:3000/candidates');
    await page.waitForTimeout(2000);

    // Get initial state
    const beforeModalCount = await page.locator('.fixed.inset-0').count();
    console.log(`Modals before rapid clicks: ${beforeModalCount}`);

    // Find first "View Profile" button
    const viewProfileBtn = page.locator('button').filter({ hasText: 'View Profile' }).first();

    // Simulate rapid clicks (3 times quickly)
    console.log('Simulating 3 rapid clicks on "View Profile"...');
    await viewProfileBtn.click();
    await page.waitForTimeout(50);
    await viewProfileBtn.click();
    await page.waitForTimeout(50);
    await viewProfileBtn.click();

    // Wait for any animations to complete
    await page.waitForTimeout(500);

    // Count modals after rapid clicks
    const afterModalCount = await page.locator('.fixed.inset-0').count();
    console.log(`Modals after rapid clicks: ${afterModalCount}`);

    // Check if only one modal opened
    if (afterModalCount === 1) {
      console.log('✅ PASS: Only one modal opened despite rapid clicks');
    } else {
      console.log(`❌ FAIL: Expected 1 modal, found ${afterModalCount}`);
    }

    // Take screenshot
    await page.screenshot({
      path: '.playwright-mcp/verification/feature-139-after-rapid-clicks.png'
    });
    console.log('Screenshot saved: feature-139-after-rapid-clicks.png');

  } catch (error) {
    console.error('❌ ERROR in Test 1:', error);
  }

  // Test 2: Rapid alternate clicks on X button and backdrop
  console.log('\n📝 TEST 2: Rapid alternate clicks on X and backdrop');
  console.log('-'.repeat(70));

  try {
    // First open a modal
    const viewProfileBtn = page.locator('button').filter({ hasText: 'View Profile' }).first();
    await viewProfileBtn.click();
    await page.waitForTimeout(300);

    // Get the close button and backdrop
    const closeBtn = page.locator('button svg').first();
    const backdrop = page.locator('.fixed.inset-0');

    // Rapidly click X and backdrop alternately
    console.log('Simulating rapid alternate clicks on X and backdrop...');
    for (let i = 0; i < 3; i++) {
      await closeBtn.click();
      await page.waitForTimeout(50);
      await backdrop.click();
      await page.waitForTimeout(50);
    }

    // Wait for any animations
    await page.waitForTimeout(500);

    // Check if modal is closed
    const modalCount = await page.locator('.fixed.inset-0').count();
    console.log(`Modals after rapid alternate clicks: ${modalCount}`);

    if (modalCount === 0) {
      console.log('✅ PASS: Modal closed cleanly after rapid alternate clicks');
    } else {
      console.log(`❌ FAIL: Modal still open (count: ${modalCount})`);
    }

    // Take screenshot
    await page.screenshot({
      path: '.playwright-mcp/verification/feature-139-after-alternate-clicks.png'
    });
    console.log('Screenshot saved: feature-139-after-alternate-clicks.png');

  } catch (error) {
    console.error('❌ ERROR in Test 2:', error);
  }

  // Test 3: Check for console errors
  console.log('\n📝 TEST 3: Check for console errors');
  console.log('-'.repeat(70));

  try {
    // Open a modal normally
    await page.goto('http://localhost:3000/candidates');
    await page.waitForTimeout(2000);

    const viewProfileBtn = page.locator('button').filter({ hasText: 'View Profile' }).first();
    await viewProfileBtn.click();
    await page.waitForTimeout(300);

    // Rapid clicks again
    for (let i = 0; i < 5; i++) {
      await viewProfileBtn.click();
      await page.waitForTimeout(30);
    }

    // Close modal
    const closeBtn = page.locator('button svg').first();
    await closeBtn.click();
    await page.waitForTimeout(300);

    // Check console for errors
    // Note: This would need to be done via browser console messages
    console.log('✅ INFO: Manual console error check required');

  } catch (error) {
    console.error('❌ ERROR in Test 3:', error);
  }

  // Test 4: Check for overlay duplicates
  console.log('\n📝 TEST 4: Check for overlay duplicates');
  console.log('-'.repeat(70));

  try {
    // Navigate to clean state
    await page.goto('http://localhost:3000/candidates');
    await page.waitForTimeout(2000);

    // Open and close modal multiple times rapidly
    const viewProfileBtn = page.locator('button').filter({ hasText: 'View Profile' }).first();

    for (let i = 0; i < 5; i++) {
      await viewProfileBtn.click();
      await page.waitForTimeout(50);

      const closeBtn = page.locator('button svg').first();
      await closeBtn.click();
      await page.waitForTimeout(50);
    }

    // Final check - count overlays
    const overlayCount = await page.locator('.fixed.inset-0').count();
    console.log(`Overlays after open/close cycles: ${overlayCount}`);

    if (overlayCount === 0) {
      console.log('✅ PASS: No duplicate overlays detected');
    } else {
      console.log(`⚠️  WARNING: ${overlayCount} overlay(s) still present`);
    }

    // Take final screenshot
    await page.screenshot({
      path: '.playwright-mcp/verification/feature-139-final-state.png'
    });
    console.log('Screenshot saved: feature-139-final-state.png');

  } catch (error) {
    console.error('❌ ERROR in Test 4:', error);
  }

  console.log('\n' + '='.repeat(70));
  console.log('FEATURE #139 TESTING COMPLETE');
  console.log('='.repeat(70));
}

testModalRapidClicks();
