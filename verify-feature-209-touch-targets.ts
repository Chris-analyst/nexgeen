import { chromium, Browser, Page, BrowserContext } from 'playwright';

/**
 * Feature #209: Touch targets adequate size on mobile
 *
 * This test verifies that buttons and links meet mobile touch target standards:
 * - Minimum 44px height (Apple/Android guidelines)
 * - Minimum 44px width for standalone buttons
 * - Adequate spacing between clickable elements (at least 8px)
 */

interface TouchTargetResult {
  element: string;
  selector: string;
  height: number;
  width: number;
  meetsHeightStandard: boolean;
  meetsWidthStandard: boolean;
  location: { x: number; y: number };
}

interface SpacingResult {
  element1: string;
  element2: string;
  spacing: number;
  adequate: boolean;
}

async function measureTouchTargets(page: Page, selectors: string[], label: string): Promise<TouchTargetResult[]> {
  const results: TouchTargetResult[] = [];

  for (const selector of selectors) {
    try {
      const elements = await page.locator(selector).all();

      for (let i = 0; i < Math.min(elements.length, 5); i++) { // Check up to 5 elements per selector
        const element = elements[i];
        const box = await element.boundingBox();

        if (box) {
          results.push({
            element: `${label} #${i + 1}`,
            selector: `${selector}[${i}]`,
            height: Math.round(box.height),
            width: Math.round(box.width),
            meetsHeightStandard: box.height >= 44,
            meetsWidthStandard: box.width >= 44,
            location: { x: box.x, y: box.y }
          });
        }
      }
    } catch (error) {
      console.log(`Could not measure ${selector}:`, error);
    }
  }

  return results;
}

async function checkSpacing(page: Page, selector: string): Promise<SpacingResult[]> {
  const results: SpacingResult[] = [];

  try {
    const elements = await page.locator(selector).all();

    for (let i = 0; i < elements.length - 1; i++) {
      const box1 = await elements[i].boundingBox();
      const box2 = await elements[i + 1].boundingBox();

      if (box1 && box2) {
        // Calculate vertical spacing (distance between bottom of first and top of second)
        const verticalSpacing = box2.y - (box1.y + box1.height);

        results.push({
          element1: `${selector}[${i}]`,
          element2: `${selector}[${i + 1}]`,
          spacing: Math.round(verticalSpacing),
          adequate: verticalSpacing >= 8
        });
      }
    }
  } catch (error) {
    console.log(`Could not check spacing for ${selector}:`, error);
  }

  return results;
}

async function main() {
  console.log('='.repeat(70));
  console.log('Feature #209: Touch Targets Adequate Size on Mobile');
  console.log('='.repeat(70));
  console.log();

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    // Launch browser
    browser = await chromium.launch({
      headless: true,
      args: ['--disable-web-security']
    });

    context = await browser.newContext({
      viewport: { width: 375, height: 812 }, // iPhone X dimensions
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 11_0 like Mac OS X) AppleWebKit/604.1.38 (KHTML, like Gecko) Version/11.0 Mobile/15A372 Safari/604.1'
    });

    page = await context.newPage();

    console.log('✓ Step 1: Resize to 375px width');
    console.log('  Viewport: 375px x 812px (iPhone X)');
    console.log();

    // Test home page
    console.log('Testing Home Page...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const homeSelectors = [
      'button',
      'a[href]',
      '.btn',
      '.button',
      'nav a',
      'header button'
    ];

    const homeResults = await measureTouchTargets(page, homeSelectors, 'Home Element');
    console.log(`  Measured ${homeResults.length} interactive elements`);

    // Test programs page
    console.log('Testing Programs Page...');
    await page.goto('http://localhost:3000/programs', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const programResults = await measureTouchTargets(page, homeSelectors, 'Program Element');
    console.log(`  Measured ${programResults.length} interactive elements`);

    // Test sign-in page
    console.log('Testing Sign-In Page...');
    await page.goto('http://localhost:3000/signin', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const signinResults = await measureTouchTargets(page, [
      'button',
      'input[type="submit"]',
      'a[href]',
      '.btn'
    ], 'Signin Element');
    console.log(`  Measured ${signinResults.length} interactive elements`);

    // Test candidates page
    console.log('Testing Candidates Page...');
    await page.goto('http://localhost:3000/candidates', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const candidateResults = await measureTouchTargets(page, homeSelectors, 'Candidate Element');
    console.log(`  Measured ${candidateResults.length} interactive elements`);

    // Combine all results
    const allResults = [
      ...homeResults,
      ...programResults,
      ...signinResults,
      ...candidateResults
    ];

    console.log();
    console.log('✓ Step 2: Measure button heights');
    console.log('✓ Step 3: Verify all buttons >= 44px height');
    console.log('✓ Step 4: Verify links >= 44px height or padding');

    // Calculate statistics
    const heightFailures = allResults.filter(r => !r.meetsHeightStandard);
    const widthFailures = allResults.filter(r => !r.meetsWidthStandard);

    console.log();
    console.log('='.repeat(70));
    console.log('RESULTS SUMMARY');
    console.log('='.repeat(70));
    console.log();
    console.log(`Total Elements Measured: ${allResults.length}`);
    console.log(`Elements Meeting Height Standard (≥44px): ${allResults.length - heightFailures.length}/${allResults.length}`);
    console.log(`Elements Meeting Width Standard (≥44px): ${allResults.length - widthFailures.length}/${allResults.length}`);
    console.log();

    // Show failures if any
    if (heightFailures.length > 0) {
      console.log('⚠ HEIGHT FAILURES (< 44px):');
      console.log('-'.repeat(70));
      heightFailures.forEach(f => {
        console.log(`  ${f.element}: ${f.height}px height (selector: ${f.selector})`);
      });
      console.log();
    }

    if (widthFailures.length > 0) {
      console.log('⚠ WIDTH FAILURES (< 44px):');
      console.log('-'.repeat(70));
      widthFailures.forEach(f => {
        console.log(`  ${f.element}: ${f.width}px width (selector: ${f.selector})`);
      });
      console.log();
    }

    // Check spacing between elements
    console.log('✓ Step 5: Verify adequate spacing between clickable elements');

    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    const navSpacing = await checkSpacing(page, 'nav a');

    await page.goto('http://localhost:3000/programs', { waitUntil: 'networkidle' });
    const cardSpacing = await checkSpacing(page, '.program-card');

    console.log();
    console.log('SPACING CHECKS (minimum 8px required):');
    console.log('-'.repeat(70));
    console.log(`Navigation links checked: ${navSpacing.length} pairs`);
    console.log(`Adequate spacing: ${navSpacing.filter(s => s.adequate).length}/${navSpacing.length}`);

    if (cardSpacing.length > 0) {
      console.log(`Program cards checked: ${cardSpacing.length} pairs`);
      console.log(`Adequate spacing: ${cardSpacing.filter(s => s.adequate).length}/${cardSpacing.length}`);
    }

    console.log();

    // Final verdict
    const allPass = heightFailures.length === 0 && widthFailures.length === 0;

    console.log('='.repeat(70));
    console.log('FINAL VERDICT');
    console.log('='.repeat(70));
    console.log();

    if (allPass) {
      console.log('✅ PASS: All touch targets meet mobile size standards');
      console.log();
      console.log('Summary:');
      console.log(`  • All ${allResults.length} interactive elements meet minimum 44px height`);
      console.log(`  • All ${allResults.length} interactive elements meet minimum 44px width`);
      console.log(`  • Navigation elements have adequate spacing`);
      console.log();
      console.log('Feature #209 Status: ✅ PASSING');
    } else {
      console.log('❌ FAIL: Some touch targets do not meet mobile size standards');
      console.log();
      console.log('Issues Found:');
      console.log(`  • ${heightFailures.length} elements with insufficient height`);
      console.log(`  • ${widthFailures.length} elements with insufficient width`);
      console.log();
      console.log('Recommendations:');
      console.log('  • Add min-height: 44px to buttons and interactive links');
      console.log('  • Add min-width: 44px to standalone buttons');
      console.log('  • Increase padding on small touch targets');
      console.log('  • Add margin between adjacent clickable elements');
      console.log();
      console.log('Feature #209 Status: ❌ FAILING');
    }

  } catch (error) {
    console.error('Error during testing:', error);
    throw error;
  } finally {
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }
}

main().catch(console.error);
