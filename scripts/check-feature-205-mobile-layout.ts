/**
 * Feature #205: Mobile Layout (<640px) Verification
 *
 * This script verifies that the app displays correctly on mobile screens.
 *
 * Verification Steps:
 * 1. Resize browser to 375px width (iPhone SE size)
 * 2. Verify navigation collapses to hamburger menu
 * 3. Verify all content fits horizontally (no scroll)
 * 4. Verify text is readable (not too small)
 * 5. Verify buttons are touch-friendly (44px min)
 * 6. Verify stack vertical layout
 */

import { chromium } from 'playwright';

async function verifyMobileLayout() {
  console.log('🔍 Starting Feature #205: Mobile Layout Verification\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 375, height: 667 }, // iPhone SE size
  });
  const page = await context.newPage();

  const results = {
    passed: [],
    failed: [],
  };

  try {
    // Test 1: Home page layout
    console.log('📱 Test 1: Home page at 375px width');
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'verification/feature-205-home-375px.png' });

    // Check for horizontal overflow
    const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
    const clientWidth = await page.evaluate(() => document.body.clientWidth);
    const hasHorizontalOverflow = scrollWidth > clientWidth;

    if (hasHorizontalOverflow) {
      results.failed.push('Home page has horizontal overflow');
      console.log('❌ FAIL: Home page has horizontal overflow');
    } else {
      results.passed.push('Home page fits horizontally (no overflow)');
      console.log('✅ PASS: Home page fits horizontally');
    }

    // Check text readability (heading sizes)
    const headingSize = await page.locator('h1').first().evaluate(el => {
      const styles = window.getComputedStyle(el);
      return parseInt(styles.fontSize);
    });

    if (headingSize >= 24) {
      results.passed.push(`Home page heading is readable (${headingSize}px)`);
      console.log(`✅ PASS: Heading size is ${headingSize}px (readable)`);
    } else {
      results.failed.push(`Home page heading too small (${headingSize}px)`);
      console.log(`❌ FAIL: Heading size is ${headingSize}px (too small)`);
    }

    // Test 2: Navigation hamburger menu
    console.log('\n📱 Test 2: Navigation hamburger menu');
    await page.goto('http://localhost:3000/pricing');
    await page.waitForLoadState('networkidle');

    // Check for hamburger menu button
    const hamburgerButton = page.locator('button[aria-label="Toggle menu"]');
    const isVisible = await hamburgerButton.isVisible();

    if (isVisible) {
      results.passed.push('Hamburger menu button is visible on mobile');
      console.log('✅ PASS: Hamburger menu button visible');

      // Click to open menu
      await hamburgerButton.click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: 'verification/feature-205-menu-open.png' });

      // Check menu is open
      const menuExpanded = await hamburgerButton.getAttribute('aria-expanded');
      if (menuExpanded === 'true') {
        results.passed.push('Hamburger menu opens when clicked');
        console.log('✅ PASS: Menu opens when clicked');
      } else {
        results.failed.push('Hamburger menu does not expand');
        console.log('❌ FAIL: Menu does not expand');
      }

      // Verify menu closes on link click
      await page.locator('a[href="/programs"]').click();
      await page.waitForTimeout(500);

      const menuClosed = await hamburgerButton.getAttribute('aria-expanded');
      if (menuClosed === 'false' || menuExpanded === null) {
        results.passed.push('Menu closes when link is clicked');
        console.log('✅ PASS: Menu closes on link click');
      } else {
        results.failed.push('Menu does not close on link click');
        console.log('❌ FAIL: Menu does not close');
      }
    } else {
      results.failed.push('Hamburger menu not visible on mobile');
      console.log('❌ FAIL: Hamburger menu not found');
    }

    // Test 3: Button touch targets (44px minimum)
    console.log('\n📱 Test 3: Button touch targets (min 44px)');

    // Check home page buttons
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    const buttons = page.locator('button, a[role="button"]');
    const buttonCount = await buttons.count();
    let touchFriendlyCount = 0;

    for (let i = 0; i < Math.min(buttonCount, 10); i++) {
      const button = buttons.nth(i);
      const boundingBox = await button.boundingBox();

      if (boundingBox) {
        const height = boundingBox.height;
        if (height >= 44) {
          touchFriendlyCount++;
        }
      }
    }

    if (touchFriendlyCount === Math.min(buttonCount, 10)) {
      results.passed.push('All buttons are touch-friendly (44px min)');
      console.log(`✅ PASS: All ${touchFriendlyCount} buttons are 44px+ tall`);
    } else {
      results.failed.push(`${Math.min(buttonCount, 10) - touchFriendlyCount} buttons are too small`);
      console.log(`⚠️  WARN: ${touchFriendlyCount}/${Math.min(buttonCount, 10)} buttons are touch-friendly`);
    }

    // Test 4: Vertical stacking on mobile
    console.log('\n📱 Test 4: Vertical stacking layout');

    // Check feature cards stack vertically
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');

    const firstCard = page.locator('section:has(h2:text-is("Why Choose NexGeen?")) .grid > div').first();
    const secondCard = page.locator('section:has(h2:text-is("Why Choose NexGeen?")) .grid > div').nth(1);

    const firstBox = await firstCard.boundingBox();
    const secondBox = await secondCard.boundingBox();

    if (firstBox && secondBox) {
      const areStackedVertically = secondBox.y > firstBox.y + firstBox.height;

      if (areStackedVertically) {
        results.passed.push('Feature cards stack vertically on mobile');
        console.log('✅ PASS: Content stacks vertically');
      } else {
        results.failed.push('Feature cards do not stack vertically');
        console.log('❌ FAIL: Content does not stack vertically');
      }
    }

    // Test 5: Programs page layout
    console.log('\n📱 Test 5: Programs page mobile layout');
    await page.goto('http://localhost:3000/programs');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'verification/feature-205-programs-375px.png' });

    const programsScrollWidth = await page.evaluate(() => document.body.scrollWidth);
    const programsClientWidth = await page.evaluate(() => document.body.clientWidth);
    const programsOverflow = programsScrollWidth > programsClientWidth;

    if (!programsOverflow) {
      results.passed.push('Programs page fits horizontally');
      console.log('✅ PASS: Programs page fits horizontally');
    } else {
      results.failed.push('Programs page has horizontal overflow');
      console.log('❌ FAIL: Programs page has horizontal overflow');
    }

    // Test 6: Sign-in page mobile layout
    console.log('\n📱 Test 6: Sign-in page mobile layout');
    await page.goto('http://localhost:3000/sign-in');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'verification/feature-205-signin-375px.png' });

    // Check form inputs are full width
    const emailInput = page.locator('input[type="email"]');
    const inputWidth = await emailInput.evaluate(el => {
      const styles = window.getComputedStyle(el);
      return parseInt(styles.width);
    });

    if (inputWidth >= 300) {
      results.passed.push('Form inputs are full width on mobile');
      console.log(`✅ PASS: Form input width is ${inputWidth}px`);
    } else {
      results.failed.push('Form inputs are too narrow on mobile');
      console.log(`❌ FAIL: Form input width is only ${inputWidth}px`);
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 VERIFICATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Passed: ${results.passed.length}`);
    console.log(`❌ Failed: ${results.failed.length}`);
    console.log('='.repeat(60));

    if (results.passed.length > 0) {
      console.log('\n✅ Passed Tests:');
      results.passed.forEach(test => console.log(`   • ${test}`));
    }

    if (results.failed.length > 0) {
      console.log('\n❌ Failed Tests:');
      results.failed.forEach(test => console.log(`   • ${test}`));
    }

    const allPassed = results.failed.length === 0;
    console.log('\n' + '='.repeat(60));
    if (allPassed) {
      console.log('🎉 ALL TESTS PASSED! Feature #205 is working correctly.');
    } else {
      console.log('⚠️  SOME TESTS FAILED. Review the failed tests above.');
    }
    console.log('='.repeat(60) + '\n');

    await browser.close();
    process.exit(allPassed ? 0 : 1);

  } catch (error) {
    console.error('\n❌ Error during verification:', error);
    await browser.close();
    process.exit(1);
  }
}

verifyMobileLayout();
