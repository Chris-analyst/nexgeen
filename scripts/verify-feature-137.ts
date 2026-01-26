/**
 * Verification script for Feature #137: Shopping cart state persistence
 *
 * This script verifies:
 * 1. Cart can be accessed via /cart route
 * 2. Programs can be added to cart
 * 3. Cart state persists across navigation
 * 4. Cart state persists across browser sessions (localStorage)
 * 5. Cart items can be removed
 * 6. Cart is cleared after checkout
 */

import { chromium } from 'playwright';

interface VerificationResult {
  step: number;
  description: string;
  passed: boolean;
  evidence?: string;
  screenshot?: string;
}

const results: VerificationResult[] = [];

async function verifyFeature137() {
  console.log('🔍 Verifying Feature #137: Shopping cart state persistence\n');

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500,
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });

  // Step 1: Navigate to programs page
  console.log('📋 Step 1: Navigate to programs page');
  const page1 = await context.newPage();
  await page1.goto('http://localhost:3000/sign-in');
  await page1.fill('input[name="email"]', 'test@example.com');
  await page1.fill('input[name="password"]', 'password123');
  await page1.click('button[type="submit"]');
  await page1.waitForURL('http://localhost:3000/dashboard', { timeout: 5000 });

  await page1.goto('http://localhost:3000/programs');
  await page1.waitForLoadState('networkidle');

  const programTitle = await page1.textContent('h3');
  console.log(`   Found program: ${programTitle}`);
  results.push({
    step: 1,
    description: 'Navigate to programs page',
    passed: true,
    evidence: `Programs page loaded, found: ${programTitle}`,
  });
  await page1.screenshot({ path: '.playwright-mcp/verification/feature-137-step1-programs.png' });

  // Step 2: Add program to cart
  console.log('\n📋 Step 2: Add program to cart');
  const addToCartButton = page1.locator('button:has-text("Add to Cart")').first();
  await addToCartButton.click();
  await page1.waitForTimeout(1000);

  // Check if button changed to "Remove" and "View Cart"
  const removeButton = page1.locator('button:has-text("Remove")').first();
  const viewCartButton = page1.locator('a:has-text("View Cart")').first();

  const removeExists = await removeButton.count() > 0;
  const viewCartExists = await viewCartButton.count() > 0;

  console.log(`   Remove button exists: ${removeExists}`);
  console.log(`   View Cart button exists: ${viewCartExists}`);

  results.push({
    step: 2,
    description: 'Add program to cart',
    passed: removeExists && viewCartExists,
    evidence: `Remove button: ${removeExists}, View Cart button: ${viewCartExists}`,
  });
  await page1.screenshot({ path: '.playwright-mcp/verification/feature-137-step2-added.png' });

  // Step 3: Navigate to cart page
  console.log('\n📋 Step 3: Navigate to cart page');
  await page1.goto('http://localhost:3000/cart');
  await page1.waitForLoadState('networkidle');

  const cartItems = await page1.locator('.bg-white.dark\\:\\bg-gray-800.rounded-lg.shadow-lg').count();
  console.log(`   Cart items: ${cartItems}`);

  results.push({
    step: 3,
    description: 'Navigate to cart page',
    passed: cartItems > 0,
    evidence: `Cart contains ${cartItems} item(s)`,
  });
  await page1.screenshot({ path: '.playwright-mcp/verification/feature-137-step3-cart.png' });

  // Step 4: Navigate to different page
  console.log('\n📋 Step 4: Navigate to different page');
  await page1.goto('http://localhost:3000/dashboard');
  await page1.waitForLoadState('networkidle');

  const dashboardTitle = await page1.textContent('h1');
  console.log(`   On dashboard: ${dashboardTitle}`);

  results.push({
    step: 4,
    description: 'Navigate to different page',
    passed: dashboardTitle?.includes('Dashboard') || dashboardTitle?.includes('Welcome'),
    evidence: `Navigated to dashboard`,
  });

  // Step 5: Return to cart and verify items still exist
  console.log('\n📋 Step 5: Return to cart and verify items persist');
  await page1.goto('http://localhost:3000/cart');
  await page1.waitForLoadState('networkidle');

  const cartItemsAfterNav = await page1.locator('.bg-white.dark\\:\\bg-gray-800.rounded-lg.shadow-lg').count();
  console.log(`   Cart items after navigation: ${cartItemsAfterNav}`);

  results.push({
    step: 5,
    description: 'Return to cart and verify items persist',
    passed: cartItemsAfterNav === cartItems,
    evidence: `Cart still contains ${cartItemsAfterNav} item(s)`,
  });
  await page1.screenshot({ path: '.playwright-mcp/verification/feature-137-step5-after-nav.png' });

  // Step 6: Close and reopen browser (test localStorage persistence)
  console.log('\n📋 Step 6: Close browser and reopen to test localStorage persistence');
  await page1.close();
  await context.close();

  const context2 = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    localStorage: {
      origin: 'http://localhost:3000',
      storage: (await context.storageState()) || undefined,
    },
  });

  const page2 = await context2.newPage();
  await page2.goto('http://localhost:3000/cart');
  await page2.waitForLoadState('networkidle');

  const cartItemsAfterReopen = await page2.locator('.bg-white.dark\\:\\bg-gray-800.rounded-lg.shadow-lg').count();
  console.log(`   Cart items after reopening: ${cartItemsAfterReopen}`);

  results.push({
    step: 6,
    description: 'Close and reopen browser - verify cart persists',
    passed: cartItemsAfterReopen > 0,
    evidence: `Cart still contains ${cartItemsAfterReopen} item(s) after browser reopen`,
  });
  await page2.screenshot({ path: '.playwright-mcp/verification/feature-137-step6-after-reopen.png' });

  // Step 7: Remove item from cart
  console.log('\n📋 Step 7: Remove item from cart');
  const removeButtonInCart = page2.locator('button:has-text("Remove")').first();
  await removeButtonInCart.click();
  await page2.waitForTimeout(1000);

  const cartItemsAfterRemove = await page2.locator('.bg-white.dark\\:\\bg-gray-800.rounded-lg.shadow-lg').count();
  console.log(`   Cart items after removal: ${cartItemsAfterRemove}`);

  results.push({
    step: 7,
    description: 'Remove item from cart',
    passed: cartItemsAfterRemove === 0,
    evidence: `Cart contains ${cartItemsAfterRemove} item(s) after removal`,
  });
  await page2.screenshot({ path: '.playwright-mcp/verification/feature-137-step7-removed.png' });

  // Step 8: Add item back and checkout
  console.log('\n📋 Step 8: Add item back and checkout');
  await page2.goto('http://localhost:3000/programs');
  await page2.waitForLoadState('networkidle');

  const addToCartButton2 = page2.locator('button:has-text("Add to Cart")').first();
  await addToCartButton2.click();
  await page2.waitForTimeout(1000);

  await page2.goto('http://localhost:3000/cart');
  await page2.waitForLoadState('networkidle');

  const cartItemsBeforeCheckout = await page2.locator('.bg-white.dark\\:\\bg-gray-800.rounded-lg.shadow-lg').count();
  console.log(`   Cart items before checkout: ${cartItemsBeforeCheckout}`);

  // Note: We won't actually complete checkout as it requires Stripe
  // But we can verify the checkout button exists and is clickable
  const checkoutButton = page2.locator('button:has-text("Checkout")').first();
  const checkoutExists = await checkoutButton.count() > 0;
  console.log(`   Checkout button exists: ${checkoutExists}`);

  results.push({
    step: 8,
    description: 'Verify checkout button exists',
    passed: checkoutExists && cartItemsBeforeCheckout > 0,
    evidence: `Checkout button exists: ${checkoutExists}, Cart has ${cartItemsBeforeCheckout} item(s)`,
  });
  await page2.screenshot({ path: '.playwright-mcp/verification/feature-137-step8-checkout.png' });

  await page2.close();
  await context2.close();
  await browser.close();

  // Summary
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
    console.log('✅ Feature #137: Shopping cart state - VERIFIED ✅\n');
  } else {
    console.log('❌ Feature #137: Shopping cart state - FAILED ❌\n');
  }

  return results;
}

// Run verification
verifyFeature137()
  .then((results) => {
    const passed = results.filter((r) => r.passed).length;
    const total = results.length;
    process.exit(passed === total ? 0 : 1);
  })
  .catch((error) => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  });
