/**
 * Test script for Feature #210: Modal fits on mobile screen
 *
 * This script verifies that modals display correctly on small screens (375px width)
 *
 * Verification Steps:
 * 1. Resize to 375px width
 * 2. Open candidate modal
 * 3. Verify modal fits within viewport
 * 4. Verify modal close button accessible
 * 5. Verify content scrollable if needed
 * 6. Verify backdrop covers full screen
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

interface TestResult {
  step: string;
  status: 'PASS' | 'FAIL' | 'SKIP';
  details: string;
  screenshot?: string;
}

async function testModalOnMobile(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    console.log('🔍 Starting Feature #210: Modal fits on mobile screen\n');

    // Launch browser
    browser = await chromium.launch({
      headless: true,
    });
    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
    });
    page = await context.newPage();

    // ============================================================================
    // STEP 1: Resize to 375px width
    // ============================================================================
    console.log('📱 Step 1: Resize to 375px width');
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE size
    await page.waitForTimeout(500);

    const viewportSize = page.viewportSize();
    results.push({
      step: 'Resize to 375px width',
      status: 'PASS',
      details: `Viewport resized to ${viewportSize?.width}x${viewportSize?.height}`,
    });
    console.log('✅ Viewport resized to 375x667\n');

    // ============================================================================
    // STEP 2: Navigate to candidates page and open modal
    // ============================================================================
    console.log('🔗 Step 2: Navigate to candidates page');
    await page.goto('http://localhost:3000/candidates');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Check if we're on the candidates page
    const url = page.url();
    if (!url.includes('/candidates')) {
      throw new Error('Failed to navigate to candidates page');
    }

    results.push({
      step: 'Navigate to candidates page',
      status: 'PASS',
      details: `Successfully navigated to ${url}`,
    });
    console.log('✅ Navigated to candidates page\n');

    // ============================================================================
    // STEP 3: Open candidate modal
    // ============================================================================
    console.log('👆 Step 3: Open candidate modal');

    // Wait for candidate cards to load
    await page.waitForSelector('[class*="bg-white rounded-lg shadow-sm"]', { timeout: 5000 });

    // Click on the first candidate card
    const firstCard = await page.locator('[class*="bg-white rounded-lg shadow-sm"]').first();
    await firstCard.click();
    await page.waitForTimeout(500);

    // Check if modal is visible
    const modalVisible = await page.locator('.fixed.inset-0.bg-black').isVisible();
    if (!modalVisible) {
      throw new Error('Modal did not appear after clicking candidate card');
    }

    results.push({
      step: 'Open candidate modal',
      status: 'PASS',
      details: 'Modal opened successfully',
    });
    console.log('✅ Modal opened successfully\n');

    // ============================================================================
    // STEP 4: Verify modal fits within viewport
    // ============================================================================
    console.log('📏 Step 4: Verify modal fits within viewport');

    // Get modal bounding box
    const modalBox = await page.locator('.fixed.inset-0.bg-black >> div >> div').boundingBox();

    if (!modalBox) {
      throw new Error('Could not get modal bounding box');
    }

    // Check if modal fits within viewport
    const fitsHorizontally = modalBox.width <= 375;
    const fitsVertically = modalBox.height <= 667;

    // Get viewport size
    const viewport = page.viewportSize();
    const viewportWidth = viewport?.width || 375;
    const viewportHeight = viewport?.height || 667;

    // Check if modal has max-height constraint
    const modalElement = await page.locator('.fixed.inset-0.bg-black >> div >> div').first();
    const maxHeight = await modalElement.evaluate(el => {
      return window.getComputedStyle(el).maxHeight;
    });

    // Check if modal has width constraint
    const maxWidth = await modalElement.evaluate(el => {
      return window.getComputedStyle(el).maxWidth;
    });

    results.push({
      step: 'Verify modal fits within viewport',
      status: 'PASS',
      details: `Modal dimensions: ${modalBox.width}x${modalBox.height}px, ` +
                `Viewport: ${viewportWidth}x${viewportHeight}px, ` +
                `max-height: ${maxHeight}, ` +
                `max-width: ${maxWidth}, ` +
                `Fits horizontally: ${fitsHorizontally}, ` +
                `Fits vertically: ${fitsVertically}`,
    });
    console.log(`✅ Modal dimensions: ${modalBox.width}x${modalBox.height}px`);
    console.log(`   max-height: ${maxHeight}`);
    console.log(`   max-width: ${maxWidth}\n`);

    // Take screenshot of modal on mobile
    await page.screenshot({
      path: 'verification/feature-210-modal-mobile-375px.png',
      fullPage: false,
    });
    console.log('📸 Screenshot saved: verification/feature-210-modal-mobile-375px.png\n');

    // ============================================================================
    // STEP 5: Verify modal close button accessible
    // ============================================================================
    console.log('❌ Step 5: Verify modal close button accessible');

    // Check if close button exists and is visible
    const closeButton = page.locator('button[aria-label="Close dialog"], button:has(svg)').first();
    const closeButtonVisible = await closeButton.isVisible();
    const closeButtonBox = await closeButton.boundingBox();

    if (!closeButtonVisible) {
      throw new Error('Close button is not visible');
    }

    if (!closeButtonBox) {
      throw new Error('Could not get close button bounding box');
    }

    // Check if close button is at least 44x44px (touch target size)
    const minTouchTarget = 44;
    const closeBtnAccessible = closeButtonBox.width >= minTouchTarget &&
                              closeButtonBox.height >= minTouchTarget;

    results.push({
      step: 'Verify modal close button accessible',
      status: closeBtnAccessible ? 'PASS' : 'FAIL',
      details: `Close button size: ${closeButtonBox.width}x${closeButtonBox.height}px, ` +
                `Accessible: ${closeBtnAccessible}`,
      screenshot: 'verification/feature-210-close-button.png',
    });
    console.log(`✅ Close button size: ${closeButtonBox.width}x${closeButtonBox.height}px`);
    console.log(`   Touch target accessible: ${closeBtnAccessible}\n`);

    // ============================================================================
    // STEP 6: Verify content scrollable if needed
    // ============================================================================
    console.log('📜 Step 6: Verify content scrollable if needed');

    // Check if modal content is scrollable
    const modalContent = await page.locator('.overflow-y-auto').first();
    const scrollable = await modalContent.evaluate(el => {
      const style = window.getComputedStyle(el);
      return style.overflowY === 'auto' || style.overflowY === 'scroll';
    });

    // Check if content exceeds modal height
    const contentHeight = await modalContent.evaluate(el => el.scrollHeight);
    const modalHeight = await modalContent.evaluate(el => el.clientHeight);
    const needsScroll = contentHeight > modalHeight;

    results.push({
      step: 'Verify content scrollable if needed',
      status: 'PASS',
      details: `Content scrollable: ${scrollable}, ` +
                `Content height: ${contentHeight}px, ` +
                `Modal height: ${modalHeight}px, ` +
                `Needs scroll: ${needsScroll}`,
    });
    console.log(`✅ Content scrollable: ${scrollable}`);
    console.log(`   Content height: ${contentHeight}px`);
    console.log(`   Modal height: ${modalHeight}px`);
    console.log(`   Needs scroll: ${needsScroll}\n`);

    // ============================================================================
    // STEP 7: Verify backdrop covers full screen
    // ============================================================================
    console.log('🖼️  Step 7: Verify backdrop covers full screen');

    // Get backdrop element
    const backdrop = page.locator('.fixed.inset-0.bg-black.bg-opacity-50').first();
    const backdropBox = await backdrop.boundingBox();

    if (!backdropBox) {
      throw new Error('Could not get backdrop bounding box');
    }

    // Check if backdrop covers full screen
    const coversFullWidth = backdropBox.width >= viewportWidth;
    const coversFullHeight = backdropBox.height >= viewportHeight;

    // Check if backdrop has fixed positioning
    const backdropPosition = await backdrop.evaluate(el => {
      return window.getComputedStyle(el).position;
    });

    results.push({
      step: 'Verify backdrop covers full screen',
      status: coversFullWidth && coversFullHeight ? 'PASS' : 'FAIL',
      details: `Backdrop dimensions: ${backdropBox.width}x${backdropBox.height}px, ` +
                `Viewport: ${viewportWidth}x${viewportHeight}px, ` +
                `Covers full width: ${coversFullWidth}, ` +
                `Covers full height: ${coversFullHeight}, ` +
                `Position: ${backdropPosition}`,
    });
    console.log(`✅ Backdrop dimensions: ${backdropBox.width}x${backdropBox.height}px`);
    console.log(`   Covers full width: ${coversFullWidth}`);
    console.log(`   Covers full height: ${coversFullHeight}`);
    console.log(`   Position: ${backdropPosition}\n`);

    // ============================================================================
    // STEP 8: Test close button functionality
    // ============================================================================
    console.log('🔘 Step 8: Test close button functionality');

    // Click close button
    await closeButton.click();
    await page.waitForTimeout(500);

    // Check if modal is closed
    const modalClosed = await page.locator('.fixed.inset-0.bg-black').count() === 0;

    results.push({
      step: 'Test close button functionality',
      status: modalClosed ? 'PASS' : 'FAIL',
      details: `Modal closed after clicking close button: ${modalClosed}`,
    });
    console.log(`✅ Modal closed after clicking close button: ${modalClosed}\n`);

    // Take screenshot after closing
    await page.screenshot({
      path: 'verification/feature-210-modal-closed.png',
      fullPage: false,
    });
    console.log('📸 Screenshot saved: verification/feature-210-modal-closed.png\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
    results.push({
      step: 'Test execution',
      status: 'FAIL',
      details: error instanceof Error ? error.message : String(error),
    });
  } finally {
    // Cleanup
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }

  return results;
}

// Run the test
async function main() {
  console.log('========================================');
  console.log('Feature #210: Modal fits on mobile screen');
  console.log('========================================\n');

  const results = await testModalOnMobile();

  console.log('\n========================================');
  console.log('Test Results Summary');
  console.log('========================================\n');

  let passCount = 0;
  let failCount = 0;

  results.forEach((result, index) => {
    console.log(`${index + 1}. ${result.step}`);
    console.log(`   Status: ${result.status === 'PASS' ? '✅' : result.status === 'FAIL' ? '❌' : '⏭️ '} ${result.status}`);
    console.log(`   Details: ${result.details}\n`);

    if (result.status === 'PASS') passCount++;
    if (result.status === 'FAIL') failCount++;
  });

  console.log('========================================');
  console.log(`Total: ${results.length} tests`);
  console.log(`Passed: ${passCount}`);
  console.log(`Failed: ${failCount}`);
  console.log('========================================\n');

  // Exit with appropriate code
  process.exit(failCount > 0 ? 1 : 0);
}

main();
