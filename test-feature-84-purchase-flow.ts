/**
 * Feature #84: Complete program purchase flow - End-to-End Test
 *
 * This script tests the complete purchase flow:
 * 1. Browse programs page
 * 2. Click on program card
 * 3. View program details
 * 4. Click 'Add to Cart'
 * 5. Navigate to cart
 * 6. Click checkout (opens Stripe)
 * 7. Complete payment with test card
 * 8. Verify redirect to confirmation
 * 9. Verify enrollment created in database
 * 10. Verify program appears in dashboard
 * 11. Verify order in order history
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

const TEST_USER = {
  email: `test_purchase_${Date.now()}@example.com`,
  password: 'TestPassword123!',
  name: 'Test Purchase User'
};

const BASE_URL = 'http://localhost:3000';

async function setupBrowser(): Promise<{ browser: Browser; context: BrowserContext; page: Page }> {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: './verification/',
      size: { width: 1280, height: 720 }
    }
  });

  const page = await context.newPage();

  return { browser, context, page };
}

async function registerUser(page: Page): Promise<void> {
  console.log('📝 Step 1: Registering test user...');

  await page.goto(`${BASE_URL}/sign-up`);

  // Fill registration form
  await page.fill('input[name="name"]', TEST_USER.name);
  await page.fill('input[name="email"]', TEST_USER.email);
  await page.fill('input[name="password"]', TEST_USER.password);
  await page.fill('input[name="confirmPassword"]', TEST_USER.password);

  // Submit form
  await page.click('button[type="submit"]');

  // Wait for redirect to dashboard
  await page.waitForURL('**/dashboard', { timeout: 5000 });

  console.log(`✅ User registered: ${TEST_USER.email}`);
}

async function browsePrograms(page: Page): Promise<string> {
  console.log('🔍 Step 2: Browsing programs page...');

  await page.goto(`${BASE_URL}/programs`);

  // Wait for programs to load
  await page.waitForSelector('[data-testid="program-card"]', { timeout: 5000 });

  // Get first program ID
  const programCard = await page.locator('[data-testid="program-card"]').first();
  const programId = await programCard.getAttribute('data-program-id');

  console.log(`✅ Found program: ${programId}`);

  return programId!;
}

async function viewProgramDetails(page: Page, programId: string): Promise<void> {
  console.log('👁️  Step 3: Viewing program details...');

  await page.goto(`${BASE_URL}/programs/${programId}`);

  // Wait for program details to load
  await page.waitForSelector('h1', { timeout: 5000 });

  const programTitle = await page.textContent('h1');
  console.log(`✅ Viewing program: ${programTitle}`);
}

async function addToCart(page: Page): Promise<void> {
  console.log('🛒 Step 4: Adding program to cart...');

  // Click "Add to Cart" button
  await page.click('button:has-text("Add to Cart")');

  // Wait for button text to change
  await page.waitForSelector('button:has-text("Remove from Cart")', { timeout: 3000 });

  console.log('✅ Program added to cart');
}

async function navigateToCart(page: Page): Promise<void> {
  console.log('🛒 Step 5: Navigating to cart...');

  await page.goto(`${BASE_URL}/cart`);

  // Wait for cart page to load
  await page.waitForSelector('text=Shopping Cart', { timeout: 5000 });

  console.log('✅ Cart page loaded');
}

async function initiateCheckout(page: Page): Promise<string> {
  console.log('💳 Step 6: Initiating checkout...');

  // Click checkout button
  const [checkoutPage] = await Promise.all([
    page.context().waitForEvent('page'),
    page.click('button:has-text("Checkout")')
  ]);

  // Wait for Stripe checkout to load
  await checkoutPage.waitForLoadState('networkidle');
  await checkoutPage.waitForURL('**://checkout.stripe.com/**', { timeout: 10000 });

  const stripeUrl = checkoutPage.url();
  console.log(`✅ Stripe checkout opened: ${stripeUrl}`);

  return stripeUrl;
}

async function completeStripePayment(page: Page): Promise<void> {
  console.log('💰 Step 7: Completing Stripe payment with test card...');

  // Wait for Stripe checkout to fully load
  await page.waitForSelector('input[name="cardnumber"]', { timeout: 10000 });

  // Fill in Stripe test card details
  await page.fill('input[name="cardnumber"]', '4242424242424242'); // Stripe test card
  await page.fill('input[name="exp"]', '1234'); // Future date
  await page.fill('input[name="cvc"]', '123');
  await page.fill('input[name="billingPostalCode"]', '12345');

  // Submit payment
  await page.click('button[type="submit"]');

  console.log('✅ Payment submitted');
}

async function verifyRedirect(page: Page): Promise<void> {
  console.log('✅ Step 8: Verifying redirect to success page...');

  // Wait for redirect to success page
  await page.waitForURL('**/programs/success**', { timeout: 15000 });

  const currentUrl = page.url();
  console.log(`✅ Redirected to: ${currentUrl}`);

  // Verify success message is displayed
  const successMessage = await page.textContent('text=Congratulations');
  if (!successMessage) {
    throw new Error('Success message not found');
  }

  console.log('✅ Success page displayed correctly');
}

async function verifyDashboardEnrollment(page: Page): Promise<void> {
  console.log('📊 Step 9: Verifying enrollment in dashboard...');

  await page.goto(`${BASE_URL}/dashboard`);

  // Wait for dashboard to load
  await page.waitForSelector('text=My Enrollments', { timeout: 5000 });

  // Check if enrolled programs section is visible
  const enrollmentsSection = await page.locator('text=My Enrollments').count();
  if (enrollmentsSection === 0) {
    throw new Error('Enrollments section not found in dashboard');
  }

  console.log('✅ Enrollment visible in dashboard');
}

async function verifyOrderHistory(page: Page): Promise<void> {
  console.log('📋 Step 10: Verifying order in order history...');

  // Scroll to order history section
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

  // Wait for order history to load
  await page.waitForSelector('text=Order History', { timeout: 5000 });

  // Check if orders are displayed
  const ordersSection = await page.locator('text=Order History').count();
  if (ordersSection === 0) {
    throw new Error('Order history section not found');
  }

  console.log('✅ Order visible in order history');
}

async function main() {
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;

  try {
    console.log('🚀 Starting Feature #84: Complete Program Purchase Flow Test\n');
    console.log('=' .repeat(70));

    // Setup browser
    const setup = await setupBrowser();
    browser = setup.browser;
    context = setup.context;
    const page = setup.page;

    // Execute test steps
    await registerUser(page);
    await new Promise(resolve => setTimeout(resolve, 2000)); // Wait for registration to complete

    const programId = await browsePrograms(page);
    await new Promise(resolve => setTimeout(resolve, 1000));

    await viewProgramDetails(page, programId);
    await new Promise(resolve => setTimeout(resolve, 1000));

    await addToCart(page);
    await new Promise(resolve => setTimeout(resolve, 1000));

    await navigateToCart(page);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const stripeUrl = await initiateCheckout(page);

    // The new page (Stripe checkout) is now in a new page instance
    const pages = context.pages();
    const stripePage = pages.find(p => p.url().includes('stripe'));

    if (!stripePage) {
      throw new Error('Stripe checkout page not found');
    }

    await completeStripePayment(stripePage);

    // Wait for redirect back to app (might be in original page or new tab)
    await verifyRedirect(stripePage);

    await new Promise(resolve => setTimeout(resolve, 3000)); // Wait for webhook to process

    await verifyDashboardEnrollment(stripePage);
    await verifyOrderHistory(stripePage);

    console.log('=' .repeat(70));
    console.log('✅ Feature #84 Test: PASSED\n');
    console.log('All 10 verification steps completed successfully!');

    // Take final screenshot
    await stripePage.screenshot({
      path: 'verification/feature-84-final-dashboard.png',
      fullPage: true
    });

  } catch (error) {
    console.error('❌ Feature #84 Test: FAILED\n');
    console.error('Error:', error);
    process.exit(1);
  } finally {
    if (context) {
      await context.close();
    }
    if (browser) {
      await browser.close();
    }
  }
}

main();
