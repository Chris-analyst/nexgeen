import { chromium } from 'playwright';

/**
 * Regression Test Script for Feature #209
 * Touch targets adequate size on mobile
 */

async function testTouchTargets() {
  console.log('=== Feature #209 Regression Test: Touch Targets ===\n');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500
  });

  const context = await browser.newContext({
    viewport: { width: 375, height: 667 } // Mobile viewport
  });

  const page = await context.newPage();

  try {
    // Test 1: Navigate to home page
    console.log('Step 1: Navigate to home page...');
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'FEATURE_209_step1_home.png' });
    console.log('✅ Home page loaded\n');

    // Test 2: Check button sizes on home page
    console.log('Step 2: Measure button heights on home page...');

    const homeButtons = await page.locator('button, a[href]').all();
    console.log(`Found ${homeButtons.length} clickable elements`);

    const smallButtons: any[] = [];
    let buttonsChecked = 0;

    for (const btn of homeButtons.slice(0, 20)) { // Check first 20 buttons
      try {
        const box = await btn.boundingBox();
        if (box) {
          buttonsChecked++;
          const height = Math.round(box.height);
          const text = await btn.textContent();

          if (height < 44) {
            smallButtons.push({
              text: text?.trim().substring(0, 30),
              height
            });
            console.log(`⚠️ Button "${text?.trim().substring(0, 30)}" height: ${height}px (BELOW 44px)`);
          } else {
            console.log(`✅ Button "${text?.trim().substring(0, 30)}" height: ${height}px`);
          }
        }
      } catch (e) {
        // Skip elements that can't be measured
      }
    }

    console.log(`\nChecked ${buttonsChecked} buttons on home page`);
    if (smallButtons.length > 0) {
      console.log(`\n❌ FOUND ${smallButtons.length} buttons below 44px threshold`);
    } else {
      console.log('\n✅ All checked buttons meet 44px minimum');
    }

    // Test 3: Navigate to candidates page (more interactive elements)
    console.log('\nStep 3: Navigate to candidates page...');
    await page.goto('http://localhost:3000/candidates');
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'FEATURE_209_step3_candidates.png' });
    console.log('✅ Candidates page loaded\n');

    // Test 4: Check button sizes on candidates page
    console.log('Step 4: Measure button heights on candidates page...');

    const candidateButtons = await page.locator('button, a[href]').all();
    console.log(`Found ${candidateButtons.length} clickable elements`);

    const smallCandidateButtons: any[] = [];
    let candidateButtonsChecked = 0;

    for (const btn of candidateButtons.slice(0, 20)) {
      try {
        const box = await btn.boundingBox();
        if (box) {
          candidateButtonsChecked++;
          const height = Math.round(box.height);
          const text = await btn.textContent();

          if (height < 44) {
            smallCandidateButtons.push({
              text: text?.trim().substring(0, 30),
              height
            });
            console.log(`⚠️ Button "${text?.trim().substring(0, 30)}" height: ${height}px (BELOW 44px)`);
          } else {
            console.log(`✅ Button "${text?.trim().substring(0, 30)}" height: ${height}px`);
          }
        }
      } catch (e) {
        // Skip elements that can't be measured
      }
    }

    console.log(`\nChecked ${candidateButtonsChecked} buttons on candidates page`);
    if (smallCandidateButtons.length > 0) {
      console.log(`\n❌ FOUND ${smallCandidateButtons.length} buttons below 44px threshold`);
    } else {
      console.log('\n✅ All checked buttons meet 44px minimum');
    }

    // Test 5: Check spacing between clickable elements
    console.log('\nStep 5: Check spacing between clickable elements...');

    const buttonsWithSpacing = await page.locator('button').all();
    let spacingIssues = 0;

    for (let i = 0; i < Math.min(buttonsWithSpacing.length - 1, 10); i++) {
      try {
        const box1 = await buttonsWithSpacing[i].boundingBox();
        const box2 = await buttonsWithSpacing[i + 1].boundingBox();

        if (box1 && box2) {
          const verticalDistance = Math.round(box2.y - (box1.y + box1.height));

          if (verticalDistance < 8) {
            const text1 = await buttonsWithSpacing[i].textContent();
            const text2 = await buttonsWithSpacing[i + 1].textContent();
            console.log(`⚠️ Insufficient spacing between "${text1?.trim().substring(0, 20)}" and "${text2?.trim().substring(0, 20)}": ${verticalDistance}px`);
            spacingIssues++;
          }
        }
      } catch (e) {
        // Skip
      }
    }

    if (spacingIssues === 0) {
      console.log('✅ Adequate spacing between checked buttons');
    } else {
      console.log(`❌ Found ${spacingIssues} spacing issues`);
    }

    // Summary
    console.log('\n=== TEST SUMMARY ===');
    const totalSmallButtons = smallButtons.length + smallCandidateButtons.length;

    if (totalSmallButtons === 0 && spacingIssues === 0) {
      console.log('✅ ALL TESTS PASSED');
      console.log('✅ All buttons meet 44px minimum height');
      console.log('✅ Adequate spacing between clickable elements');
      console.log('\nFeature #209 Status: ✅ PASSING');
    } else {
      console.log('❌ TESTS FAILED');
      console.log(`❌ Found ${totalSmallButtons} buttons below 44px threshold`);
      console.log(`❌ Found ${spacingIssues} spacing issues`);
      console.log('\nFeature #209 Status: ❌ FAILING - Regression detected');
    }

  } catch (error) {
    console.error('Error during testing:', error);
    await page.screenshot({ path: 'FEATURE_209_error.png' });
  } finally {
    await browser.close();
  }
}

testTouchTargets().catch(console.error);
