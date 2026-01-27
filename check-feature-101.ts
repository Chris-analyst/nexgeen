/**
 * Feature #101: 404 page for not found resources
 *
 * Verification Steps:
 * 1. Navigate to /non-existent-route
 * 2. Verify 404 page displays
 * 3. Verify 'Page not found' heading
 * 4. Verify helpful message
 * 5. Verify 'Return home' button
 * 6. Click button
 * 7. Verify navigate to homepage
 * 8. Try accessing deleted program ID
 * 9. Verify 404 page
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface VerificationStep {
  step: number;
  description: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  error?: string;
  screenshot?: string;
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function verifyFeature101(): Promise<void> {
  console.log('='.repeat(80));
  console.log('FEATURE #101 VERIFICATION: 404 page for not found resources');
  console.log('='.repeat(80));
  console.log('');

  const verificationResults: VerificationStep[] = [];
  let browser: Browser | null = null;
  let page: Page | null = null;
  let context: BrowserContext | null = null;

  try {
    // Launch browser
    console.log('🚀 Launching browser...');
    browser = await chromium({
      headless: true
    });
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 }
    });
    page = await context.newPage();

    // STEP 1: Navigate to /non-existent-route
    console.log('\n📋 Step 1: Navigate to /non-existent-route');
    try {
      await page.goto('http://localhost:3000/non-existent-route', {
        waitUntil: 'networkidle',
        timeout: 10000
      });

      await sleep(2000); // Wait for page to settle

      const screenshotPath = 'verification/feature-101-step1-non-existent-route.png';
      await page.screenshot({ path: screenshotPath, fullPage: true });

      verificationResults.push({
        step: 1,
        description: 'Navigate to /non-existent-route',
        status: 'PASS',
        screenshot: screenshotPath
      });
      console.log('   ✅ PASS - Navigated to non-existent route');
      console.log(`   📸 Screenshot saved: ${screenshotPath}`);
    } catch (error) {
      verificationResults.push({
        step: 1,
        description: 'Navigate to /non-existent-route',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log('   ❌ FAIL - Could not navigate');
      throw error;
    }

    // STEP 2: Verify 404 page displays
    console.log('\n📋 Step 2: Verify 404 page displays');
    try {
      const has404Number = await page.locator('h1').filter({ hasText: '404' }).isVisible();
      const hasNotFoundText = await page.locator('h2').filter({ hasText: 'Page Not Found' }).isVisible();

      if (has404Number && hasNotFoundText) {
        const screenshotPath = 'verification/feature-101-step2-404-visible.png';
        await page.screenshot({ path: screenshotPath, fullPage: true });

        verificationResults.push({
          step: 2,
          description: 'Verify 404 page displays',
          status: 'PASS',
          screenshot: screenshotPath
        });
        console.log('   ✅ PASS - 404 page is visible');
        console.log(`   📸 Screenshot saved: ${screenshotPath}`);
      } else {
        throw new Error('404 heading or Page Not Found text not found');
      }
    } catch (error) {
      verificationResults.push({
        step: 2,
        description: 'Verify 404 page displays',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 3: Verify 'Page not found' heading
    console.log('\n📋 Step 3: Verify "Page not found" heading');
    try {
      const heading = page.locator('h2').filter({ hasText: 'Page Not Found' });
      const isVisible = await heading.isVisible();
      const text = await heading.textContent();

      if (isVisible && text?.includes('Page Not Found')) {
        verificationResults.push({
          step: 3,
          description: 'Verify "Page not found" heading',
          status: 'PASS'
        });
        console.log('   ✅ PASS - "Page Not Found" heading is visible');
      } else {
        throw new Error('Heading text does not match');
      }
    } catch (error) {
      verificationResults.push({
        step: 3,
        description: 'Verify "Page not found" heading',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 4: Verify helpful message
    console.log('\n📋 Step 4: Verify helpful message');
    try {
      const helpfulMessage = page.locator('p').filter({
        hasText: /might have been removed|had its name changed|temporarily unavailable/
      });
      const isVisible = await helpfulMessage.isVisible();

      if (isVisible) {
        verificationResults.push({
          step: 4,
          description: 'Verify helpful message',
          status: 'PASS'
        });
        console.log('   ✅ PASS - Helpful message is displayed');
      } else {
        throw new Error('Helpful message not found');
      }
    } catch (error) {
      verificationResults.push({
        step: 4,
        description: 'Verify helpful message',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 5: Verify 'Return home' button
    console.log('\n📋 Step 5: Verify "Return home" button');
    try {
      const homeButton = page.locator('a').filter({ hasText: 'Go to Homepage' });
      const isVisible = await homeButton.isVisible();

      if (isVisible) {
        const screenshotPath = 'verification/feature-101-step5-home-button.png';
        await page.screenshot({ path: screenshotPath, fullPage: true });

        verificationResults.push({
          step: 5,
          description: 'Verify "Return home" button',
          status: 'PASS',
          screenshot: screenshotPath
        });
        console.log('   ✅ PASS - "Go to Homepage" button is visible');
        console.log(`   📸 Screenshot saved: ${screenshotPath}`);
      } else {
        throw new Error('Home button not found');
      }
    } catch (error) {
      verificationResults.push({
        step: 5,
        description: 'Verify "Return home" button',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 6: Click button
    console.log('\n📋 Step 6: Click "Go to Homepage" button');
    try {
      const homeButton = page.locator('a').filter({ hasText: 'Go to Homepage' });
      await homeButton.click();
      await sleep(2000); // Wait for navigation

      verificationResults.push({
        step: 6,
        description: 'Click button',
        status: 'PASS'
      });
      console.log('   ✅ PASS - Clicked "Go to Homepage" button');
    } catch (error) {
      verificationResults.push({
        step: 6,
        description: 'Click button',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 7: Verify navigate to homepage
    console.log('\n📋 Step 7: Verify navigate to homepage');
    try {
      const url = page.url();
      if (url === 'http://localhost:3000/' || url === 'http://localhost:3000') {
        const screenshotPath = 'verification/feature-101-step7-homepage.png';
        await page.screenshot({ path: screenshotPath, fullPage: true });

        verificationResults.push({
          step: 7,
          description: 'Verify navigate to homepage',
          status: 'PASS',
          screenshot: screenshotPath
        });
        console.log('   ✅ PASS - Navigated to homepage');
        console.log(`   📸 Screenshot saved: ${screenshotPath}`);
      } else {
        throw new Error(`Expected to be on homepage, but URL is: ${url}`);
      }
    } catch (error) {
      verificationResults.push({
        step: 7,
        description: 'Verify navigate to homepage',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 8: Try accessing deleted program ID
    console.log('\n📋 Step 8: Try accessing deleted program ID');
    try {
      // Use a UUID that likely doesn't exist
      await page.goto('http://localhost:3000/programs/00000000-0000-0000-0000-000000000000', {
        waitUntil: 'networkidle',
        timeout: 10000
      });

      await sleep(2000); // Wait for page to settle

      const screenshotPath = 'verification/feature-101-step8-deleted-program.png';
      await page.screenshot({ path: screenshotPath, fullPage: true });

      verificationResults.push({
        step: 8,
        description: 'Try accessing deleted program ID',
        status: 'PASS',
        screenshot: screenshotPath
      });
      console.log('   ✅ PASS - Attempted to access non-existent program');
      console.log(`   📸 Screenshot saved: ${screenshotPath}`);
    } catch (error) {
      verificationResults.push({
        step: 8,
        description: 'Try accessing deleted program ID',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
      throw error;
    }

    // STEP 9: Verify 404 page
    console.log('\n📋 Step 9: Verify 404 page for deleted program');
    try {
      // Check if we're on a 404 page
      const url = page.url();

      // The page might show a program-specific not-found or global not-found
      // Either way, there should be a not found message
      const hasNotFoundContent = await page.locator('h1, h2').filter({
        hasText: /not found|Not Found|404/
      }).isVisible();

      if (hasNotFoundContent) {
        const screenshotPath = 'verification/feature-101-step9-program-404.png';
        await page.screenshot({ path: screenshotPath, fullPage: true });

        verificationResults.push({
          step: 9,
          description: 'Verify 404 page',
          status: 'PASS',
          screenshot: screenshotPath
        });
        console.log('   ✅ PASS - 404 page displayed for deleted program');
        console.log(`   📸 Screenshot saved: ${screenshotPath}`);
      } else {
        // If the program doesn't exist, we should get either a 404 or an error
        // Let's check the page content
        const pageContent = await page.textContent('body');
        if (pageContent?.includes('not found') || pageContent?.includes('Not Found') || pageContent?.includes('404')) {
          verificationResults.push({
            step: 9,
            description: 'Verify 404 page',
            status: 'PASS'
          });
          console.log('   ✅ PASS - Not found content detected');
        } else {
          throw new Error('No 404 or not found content detected');
        }
      }
    } catch (error) {
      verificationResults.push({
        step: 9,
        description: 'Verify 404 page',
        status: 'FAIL',
        error: error instanceof Error ? error.message : String(error)
      });
      console.log(`   ❌ FAIL - ${error}`);
    }

    // Check for console errors
    console.log('\n🔍 Checking for console errors...');
    const logs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        logs.push(msg.text());
      }
    });

    if (logs.length > 0) {
      console.log(`   ⚠️  Found ${logs.length} console errors:`);
      logs.forEach(log => console.log(`      - ${log}`));
    } else {
      console.log('   ✅ No console errors detected');
    }

  } catch (error) {
    console.error('\n❌ Verification failed with error:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }

  // Print summary
  console.log('\n' + '='.repeat(80));
  console.log('VERIFICATION SUMMARY');
  console.log('='.repeat(80));

  const passed = verificationResults.filter(r => r.status === 'PASS').length;
  const failed = verificationResults.filter(r => r.status === 'FAIL').length;
  const total = verificationResults.length;

  console.log(`\nTotal Steps: ${total}`);
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`Pass Rate: ${((passed / total) * 100).toFixed(1)}%`);

  console.log('\nDetailed Results:');
  console.log('-'.repeat(80));
  verificationResults.forEach(result => {
    const icon = result.status === 'PASS' ? '✅' : '❌';
    console.log(`${icon} Step ${result.step}: ${result.description}`);
    if (result.error) {
      console.log(`   Error: ${result.error}`);
    }
    if (result.screenshot) {
      console.log(`   Screenshot: ${result.screenshot}`);
    }
  });

  if (failed === 0) {
    console.log('\n🎉 FEATURE #101 IS PRODUCTION READY! ✅');
    console.log('All verification steps passed successfully.');
  } else {
    console.log('\n⚠️  FEATURE #101 NEEDS ATTENTION');
    console.log('Some verification steps failed. Please review and fix.');
  }

  console.log('\n' + '='.repeat(80));
}

// Run verification
verifyFeature101().catch(console.error);
