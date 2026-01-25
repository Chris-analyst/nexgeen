/**
 * Verification script for Feature #140: Direct URL access to program details
 *
 * This script verifies:
 * 1. Program can be accessed via direct URL (e.g., /programs/{id})
 * 2. Program details page loads correctly
 * 3. All content is visible (title, description, pricing, courses, lessons)
 * 4. No authentication required for public programs
 * 5. Works for logged-out users
 * 6. Works for logged-in users
 * 7. Invalid program ID shows 404
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface VerificationResult {
  step: number;
  description: string;
  passed: boolean;
  evidence?: string;
  screenshot?: string;
}

const results: VerificationResult[] = [];

async function verifyFeature140() {
  console.log('🔍 Verifying Feature #140: Direct URL access to program details\n');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
  });

  // Test Program ID (from Feature #138)
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';
  const programUrl = `http://localhost:3000/programs/${programId}`;

  // ========================================
  // TEST 1: Logged-out user access
  // ========================================
  console.log('📋 Step 1: Test direct URL access while logged out');

  const context1 = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });

  const page1 = await context1.newPage();

  // Navigate directly to program URL (no authentication)
  await page1.goto(programUrl);
  await page1.waitForLoadState('networkidle');
  await page1.waitForTimeout(1000);

  // Check if page loaded successfully
  const url = page1.url();
  const isCorrectUrl = url.includes(programId);

  console.log(`   Current URL: ${url}`);
  console.log(`   Expected URL to contain: ${programId}`);
  console.log(`   URL matches: ${isCorrectUrl}`);

  // Check for program title
  const titleElement = page1.locator('h1').first();
  const titleExists = await titleElement.count() > 0;
  const programTitle = titleExists ? await titleElement.textContent() : 'N/A';

  console.log(`   Program title found: ${programTitle}`);

  // Check for program description
  const descriptionElement = page1.locator('p.text-lg').first();
  const descriptionExists = await descriptionElement.count() > 0;
  const programDescription = descriptionExists ? await descriptionElement.textContent() : 'N/A';

  console.log(`   Program description exists: ${descriptionExists}`);

  results.push({
    step: 1,
    description: 'Logged-out user can access program via direct URL',
    passed: isCorrectUrl && titleExists && descriptionExists,
    evidence: `URL: ${url}, Title: ${programTitle}`,
  });

  await page1.screenshot({ path: '.playwright-mcp/verification/feature-140-step1-logged-out.png' });

  // ========================================
  // TEST 2: Verify all content is visible
  // ========================================
  console.log('\n📋 Step 2: Verify all content is visible on program page');

  // Check for "What's Included" section
  const whatsIncludedSection = page1.locator('h3:has-text("What\'s Included")').first();
  const whatsIncludedExists = await whatsIncludedSection.count() > 0;
  console.log(`   What's Included section exists: ${whatsIncludedExists}`);

  // Check for pricing
  const priceElements = page1.locator('.text-3xl.font-bold');
  const priceCount = await priceElements.count();
  console.log(`   Price elements found: ${priceCount}`);

  // Check for courses count
  const statsElement = page1.locator('text=/\\d+\\s*Courses/');
  const coursesStatExists = await statsElement.count() > 0;
  console.log(`   Courses stat exists: ${coursesStatExists}`);

  // Check for lessons count
  const lessonsStat = page1.locator('text=/\\d+\\s*Lessons/');
  const lessonsStatExists = await lessonsStat.count() > 0;
  console.log(`   Lessons stat exists: ${lessonsStatExists}`);

  results.push({
    step: 2,
    description: 'All program content is visible',
    passed: whatsIncludedExists && priceCount > 0 && coursesStatExists && lessonsStatExists,
    evidence: `What's Included: ${whatsIncludedExists}, Prices: ${priceCount}, Stats: ${coursesStatExists && lessonsStatExists}`,
  });

  await page1.screenshot({ path: '.playwright-mcp/verification/feature-140-step2-content-visible.png' });

  // ========================================
  // TEST 3: Verify curriculum section
  // ========================================
  console.log('\n📋 Step 3: Verify curriculum section with courses and lessons');

  const curriculumHeading = page1.locator('h2:has-text("Curriculum")').first();
  const curriculumExists = await curriculumHeading.count() > 0;
  console.log(`   Curriculum section exists: ${curriculumExists}`);

  // Check for course accordions
  const courseElements = page1.locator('button[class*="flex"][class*="w-full"]').or(
    page1.locator('div[class*="border"]').or(page1.locator('div[class*="accordion"]'))
  );
  const courseCount = await courseElements.count();

  console.log(`   Course/accordion elements found: ${courseCount}`);

  results.push({
    step: 3,
    description: 'Curriculum section with courses exists',
    passed: curriculumExists && courseCount > 0,
    evidence: `Curriculum section: ${curriculumExists}, Course elements: ${courseCount}`,
  });

  await page1.screenshot({ path: '.playwright-mcp/verification/feature-140-step3-curriculum.png' });

  // ========================================
  // TEST 4: Test with logged-in user
  // ========================================
  console.log('\n📋 Step 4: Test direct URL access while logged in');

  // Close previous context
  await page1.close();
  await context1.close();

  // Create new context and login
  const context2 = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });

  const page2 = await context2.newPage();

  // Login first
  console.log('   Logging in...');
  await page2.goto('http://localhost:3000/sign-in');
  await page2.fill('input[name="email"]', 'test@example.com');
  await page2.fill('input[name="password"]', 'password123');
  await page2.click('button[type="submit"]');

  try {
    await page2.waitForURL('http://localhost:3000/dashboard', { timeout: 5000 });
    console.log('   ✅ Login successful');
  } catch (error) {
    console.log('   ⚠️  Login redirect did not occur, but continuing...');
  }

  // Now navigate directly to program URL
  await page2.goto(programUrl);
  await page2.waitForLoadState('networkidle');
  await page2.waitForTimeout(1000);

  const loggedInUrl = page2.url();
  const isCorrectUrlLoggedIn = loggedInUrl.includes(programId);

  console.log(`   Current URL (logged in): ${loggedInUrl}`);

  // Check if content is still visible
  const loggedInTitle = await page2.locator('h1').first().textContent();
  const loggedInTitleExists = loggedInTitle !== null && loggedInTitle.length > 0;

  console.log(`   Program title (logged in): ${loggedInTitle}`);

  results.push({
    step: 4,
    description: 'Logged-in user can access program via direct URL',
    passed: isCorrectUrlLoggedIn && loggedInTitleExists,
    evidence: `URL: ${loggedInUrl}, Title: ${loggedInTitle}`,
  });

  await page2.screenshot({ path: '.playwright-mcp/verification/feature-140-step4-logged-in.png' });

  // ========================================
  // TEST 5: Test invalid program ID
  // ========================================
  console.log('\n📋 Step 5: Test invalid program ID shows 404');

  const invalidId = '00000000-0000-0000-0000-000000000000';
  const invalidUrl = `http://localhost:3000/programs/${invalidId}`;

  await page2.goto(invalidUrl);
  await page2.waitForLoadState('networkidle');
  await page2.waitForTimeout(1000);

  const invalidUrlCurrent = page2.url();
  const isInvalidUrl = invalidUrlCurrent.includes(invalidId);

  console.log(`   Current URL: ${invalidUrlCurrent}`);

  // Check for error message or 404 indication
  const pageContent = await page2.textContent('body');
  const hasError = pageContent?.toLowerCase().includes('not found') ||
                   pageContent?.toLowerCase().includes('error') ||
                   pageContent?.toLowerCase().includes('404');

  console.log(`   Page contains error/404 message: ${hasError}`);

  results.push({
    step: 5,
    description: 'Invalid program ID shows appropriate error',
    passed: isInvalidUrl && hasError,
    evidence: `URL: ${invalidUrlCurrent}, Has error message: ${hasError}`,
  });

  await page2.screenshot({ path: '.playwright-mcp/verification/feature-140-step5-invalid-id.png' });

  // ========================================
  // TEST 6: Test program from program list page
  // ========================================
  console.log('\n📋 Step 6: Test clicking program card from programs list');

  await page2.goto('http://localhost:3000/programs');
  await page2.waitForLoadState('networkidle');
  await page2.waitForTimeout(1000);

  // Find program cards (using various selectors)
  const programCard = page2.locator('a[href*="/programs/"]').first();
  const cardExists = await programCard.count() > 0;

  if (cardExists) {
    console.log('   Program card found on list page');

    // Get the href attribute
    const cardHref = await programCard.getAttribute('href');
    console.log(`   Card links to: ${cardHref}`);

    // Click the card
    await programCard.click();
    await page2.waitForLoadState('networkidle');
    await page2.waitForTimeout(1000);

    const clickedUrl = page2.url();
    const isProgramDetailsPage = clickedUrl.includes('/programs/') && clickedUrl !== 'http://localhost:3000/programs';

    console.log(`   Navigated to: ${clickedUrl}`);
    console.log(`   Is program details page: ${isProgramDetailsPage}`);

    results.push({
      step: 6,
      description: 'Can navigate to program from list page',
      passed: isProgramDetailsPage,
      evidence: `Navigated from list to: ${clickedUrl}`,
    });

    await page2.screenshot({ path: '.playwright-mcp/verification/feature-140-step6-from-list.png' });
  } else {
    console.log('   ⚠️  No program card found on list page');
    results.push({
      step: 6,
      description: 'Can navigate to program from list page',
      passed: false,
      evidence: 'No program cards found on list page',
    });
  }

  // Cleanup
  await page2.close();
  await context2.close();
  await browser.close();

  // ========================================
  // SUMMARY
  // ========================================
  console.log('\n' + '='.repeat(70));
  console.log('📊 VERIFICATION SUMMARY');
  console.log('='.repeat(70));

  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  const percentage = Math.round((passed / total) * 100);

  results.forEach((result) => {
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - Step ${result.step}: ${result.description}`);
    if (result.evidence) {
      console.log(`       Evidence: ${result.evidence}`);
    }
  });

  console.log('='.repeat(70));
  console.log(`\nResult: ${passed}/${total} steps passed (${percentage}%)\n`);

  if (passed === total) {
    console.log('✅ Feature #140: Direct URL access to program details - VERIFIED ✅\n');
  } else {
    console.log('❌ Feature #140: Direct URL access to program details - FAILED ❌\n');
  }

  return results;
}

// Run verification
verifyFeature140()
  .then((results) => {
    const passed = results.filter((r) => r.passed).length;
    const total = results.length;
    process.exit(passed === total ? 0 : 1);
  })
  .catch((error) => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  });
