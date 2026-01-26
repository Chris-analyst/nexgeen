/**
 * Feature #206: Tablet Layout (640-1024px) Verification
 *
 * This script verifies that the app displays correctly on tablet screens.
 *
 * Verification Steps:
 * 1. Resize browser to 768px width (standard tablet)
 * 2. Verify layout adjusts appropriately
 * 3. Verify grid columns reduce (4 to 2 or 3)
 * 4. Verify navigation remains accessible
 * 5. Verify text and images scale appropriately
 */

import { chromium } from 'playwright';

async function verifyTabletLayout() {
  console.log('🔍 Starting Feature #206: Tablet Layout Verification\n');

  const browser = await chromium.launch({ headless: false });
  const results = {
    passed: [],
    failed: [],
  };

  // Test multiple tablet sizes
  const tabletSizes = [
    { name: 'Small Tablet (640px)', width: 640, height: 800 },
    { name: 'Standard Tablet (768px)', width: 768, height: 1024 },
    { name: 'Large Tablet (1024px)', width: 1024, height: 768 },
  ];

  try {
    for (const tabletSize of tabletSizes) {
      console.log(`\n📱 Testing: ${tabletSize.name} (${tabletSize.width}x${tabletSize.height})`);

      const context = await browser.newContext({
        viewport: { width: tabletSize.width, height: tabletSize.height },
      });
      const page = await context.newPage();

      // Test 1: Home page layout
      console.log(`  📄 Test 1: Home page layout`);
      await page.goto('http://localhost:3000');
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: `verification/feature-206-${tabletSize.name.replace(/\s+/g, '-').toLowerCase()}-home.png` });

      // Check for horizontal overflow
      const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
      const clientWidth = await page.evaluate(() => document.body.clientWidth);
      const hasHorizontalOverflow = scrollWidth > clientWidth;

      if (!hasHorizontalOverflow) {
        results.passed.push(`${tabletSize.name}: Home page fits horizontally`);
        console.log(`    ✅ PASS: No horizontal overflow`);
      } else {
        results.failed.push(`${tabletSize.name}: Home page has horizontal overflow`);
        console.log(`    ❌ FAIL: Horizontal overflow detected (scroll: ${scrollWidth}px, client: ${clientWidth}px)`);
      }

      // Check heading sizes are readable
      const headingSize = await page.locator('h1').first().evaluate(el => {
        const styles = window.getComputedStyle(el);
        return parseInt(styles.fontSize);
      });

      if (headingSize >= 36) {
        results.passed.push(`${tabletSize.name}: Heading is readable (${headingSize}px)`);
        console.log(`    ✅ PASS: Heading size is ${headingSize}px`);
      } else {
        results.failed.push(`${tabletSize.name}: Heading too small (${headingSize}px)`);
        console.log(`    ❌ FAIL: Heading size is ${headingSize}px (too small)`);
      }

      // Test 2: Features grid layout
      console.log(`  📊 Test 2: Features grid layout`);

      const featureGrid = page.locator('section:has(h2:text-is("Why Choose NexGeen?")) .grid');
      const firstCard = page.locator('section:has(h2:text-is("Why Choose NexGeen?")) .grid > div').first();
      const secondCard = page.locator('section:has(h2:text-is("Why Choose NexGeen?")) .grid > div').nth(1);
      const thirdCard = page.locator('section:has(h2:text-is("Why Choose NexGeen?")) .grid > div').nth(2);

      const firstBox = await firstCard.boundingBox();
      const secondBox = await secondCard.boundingBox();
      const thirdBox = await thirdCard.boundingBox();

      if (firstBox && secondBox && thirdBox) {
        // Check if cards are in same row (second is to the right of first)
        const inSameRow = Math.abs(firstBox.y - secondBox.y) < 50;
        const thirdInSameRow = Math.abs(secondBox.y - thirdBox.y) < 50;

        if (tabletSize.width < 768) {
          // Small tablet - expect 1 column
          const stackedVertically = secondBox.y > firstBox.y + firstBox.height;
          if (stackedVertically) {
            results.passed.push(`${tabletSize.name}: Features stack in 1 column`);
            console.log(`    ✅ PASS: 1 column layout (stacked vertically)`);
          } else {
            results.failed.push(`${tabletSize.name}: Features not in 1 column`);
            console.log(`    ❌ FAIL: Expected 1 column layout`);
          }
        } else if (tabletSize.width >= 768 && tabletSize.width < 1024) {
          // Standard tablet - expect 2 or 3 columns
          if (inSameRow && thirdInSameRow) {
            results.passed.push(`${tabletSize.name}: Features in 3 columns`);
            console.log(`    ✅ PASS: 3 column layout`);
          } else if (inSameRow && !thirdInSameRow) {
            results.passed.push(`${tabletSize.name}: Features in 2 columns`);
            console.log(`    ✅ PASS: 2 column layout`);
          } else {
            results.failed.push(`${tabletSize.name}: Features not in expected grid`);
            console.log(`    ❌ FAIL: Grid layout incorrect`);
          }
        } else {
          // Large tablet - expect 3 columns
          if (inSameRow && thirdInSameRow) {
            results.passed.push(`${tabletSize.name}: Features in 3 columns`);
            console.log(`    ✅ PASS: 3 column layout`);
          } else {
            results.failed.push(`${tabletSize.name}: Features not in 3 columns`);
            console.log(`    ❌ FAIL: Expected 3 column layout`);
          }
        }
      }

      // Test 3: Navigation accessibility
      console.log(`  🧭 Test 3: Navigation accessibility`);

      // Check if desktop nav is visible
      const desktopNav = page.locator('.hidden.md\\:flex');
      const isDesktopNavVisible = await desktopNav.isVisible();

      if (tabletSize.width >= 768) {
        if (isDesktopNavVisible) {
          results.passed.push(`${tabletSize.name}: Desktop navigation visible`);
          console.log(`    ✅ PASS: Desktop nav visible`);
        } else {
          results.failed.push(`${tabletSize.name}: Desktop navigation not visible`);
          console.log(`    ❌ FAIL: Desktop nav should be visible`);
        }

        // Check that mobile menu button is hidden
        const mobileMenuButton = page.locator('button[aria-label="Toggle menu"]');
        const isMobileButtonVisible = await mobileMenuButton.isVisible();

        if (!isMobileButtonVisible) {
          results.passed.push(`${tabletSize.name}: Mobile menu button hidden`);
          console.log(`    ✅ PASS: Mobile menu button hidden`);
        } else {
          results.failed.push(`${tabletSize.name}: Mobile menu button should be hidden`);
          console.log(`    ❌ FAIL: Mobile menu button should not be visible`);
        }
      } else {
        if (!isDesktopNavVisible) {
          results.passed.push(`${tabletSize.name}: Desktop navigation hidden`);
          console.log(`    ✅ PASS: Desktop nav hidden`);
        } else {
          results.failed.push(`${tabletSize.name}: Desktop navigation should be hidden`);
          console.log(`    ❌ FAIL: Desktop nav should not be visible`);
        }

        // Check that mobile menu button is visible
        const mobileMenuButton = page.locator('button[aria-label="Toggle menu"]');
        const isMobileButtonVisible = await mobileMenuButton.isVisible();

        if (isMobileButtonVisible) {
          results.passed.push(`${tabletSize.name}: Mobile menu button visible`);
          console.log(`    ✅ PASS: Mobile menu button visible`);
        } else {
          results.failed.push(`${tabletSize.name}: Mobile menu button should be visible`);
          console.log(`    ❌ FAIL: Mobile menu button not visible`);
        }
      }

      // Test 4: Programs page layout
      console.log(`  📚 Test 4: Programs page layout`);
      await page.goto('http://localhost:3000/programs');
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: `verification/feature-206-${tabletSize.name.replace(/\s+/g, '-').toLowerCase()}-programs.png` });

      const programsGrid = page.locator('.grid');
      const programCards = page.locator('.grid > div');
      const cardCount = await programCards.count();

      if (cardCount > 0) {
        const firstCard = await programCards.nth(0).boundingBox();
        const secondCard = await programCards.nth(1).boundingBox();

        if (firstCard && secondCard) {
          const inSameRow = Math.abs(firstCard.y - secondCard.y) < 50;

          if (tabletSize.width < 768) {
            // Small tablet - expect 1 column
            const stacked = secondCard.y > firstCard.y + firstCard.height;
            if (stacked) {
              results.passed.push(`${tabletSize.name}: Programs in 1 column`);
              console.log(`    ✅ PASS: 1 column layout`);
            } else {
              results.failed.push(`${tabletSize.name}: Programs not in 1 column`);
              console.log(`    ❌ FAIL: Expected 1 column`);
            }
          } else if (tabletSize.width >= 768 && tabletSize.width < 1024) {
            // Standard tablet - expect 2 columns
            if (inSameRow) {
              results.passed.push(`${tabletSize.name}: Programs in 2 columns`);
              console.log(`    ✅ PASS: 2 column layout`);
            } else {
              results.failed.push(`${tabletSize.name}: Programs not in 2 columns`);
              console.log(`    ❌ FAIL: Expected 2 columns`);
            }
          } else {
            // Large tablet - expect 3 columns
            const thirdCard = await programCards.nth(2).boundingBox();
            if (thirdCard && Math.abs(secondCard.y - thirdCard.y) < 50) {
              results.passed.push(`${tabletSize.name}: Programs in 3 columns`);
              console.log(`    ✅ PASS: 3 column layout`);
            } else {
              results.failed.push(`${tabletSize.name}: Programs not in 3 columns`);
              console.log(`    ❌ FAIL: Expected 3 columns`);
            }
          }
        }
      }

      // Test 5: Sign-in page layout
      console.log(`  🔐 Test 5: Sign-in page layout`);
      await page.goto('http://localhost:3000/sign-in');
      await page.waitForLoadState('networkidle');
      await page.screenshot({ path: `verification/feature-206-${tabletSize.name.replace(/\s+/g, '-').toLowerCase()}-signin.png` });

      // Check form inputs are appropriate width
      const emailInput = page.locator('input[type="email"]');
      const inputWidth = await emailInput.evaluate(el => {
        const styles = window.getComputedStyle(el);
        return parseInt(styles.width);
      });

      if (inputWidth >= 300) {
        results.passed.push(`${tabletSize.name}: Form inputs are appropriate width`);
        console.log(`    ✅ PASS: Form input width is ${inputWidth}px`);
      } else {
        results.failed.push(`${tabletSize.name}: Form inputs too narrow`);
        console.log(`    ❌ FAIL: Form input width is only ${inputWidth}px`);
      }

      await context.close();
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
      console.log('🎉 ALL TESTS PASSED! Feature #206 is working correctly.');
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

verifyTabletLayout();
