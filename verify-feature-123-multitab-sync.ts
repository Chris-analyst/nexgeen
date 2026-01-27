/**
 * Feature #123: Multi-tab session sync verification script
 *
 * This script verifies that logout in one tab affects all tabs
 */

import chromium from 'playwright-chromium';
import { Browser, Page, BrowserContext } from 'playwright';

const BASE_URL = 'http://localhost:3000';

interface TestResult {
  step: number;
  description: string;
  passed: boolean;
  details: string;
  screenshot?: string;
}

const results: TestResult[] = [];

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function logStep(step: number, description: string, passed: boolean, details: string, screenshot?: string) {
  const status = passed ? '✅ PASS' : '❌ FAIL';
  console.log(`${status} Step ${step}: ${description}`);
  if (details) {
    console.log(`   Details: ${details}`);
  }
  results.push({ step, description, passed, details, screenshot });
}

async function main() {
  console.log('='.repeat(80));
  console.log('FEATURE #123: Multi-tab session sync verification');
  console.log('='.repeat(80));
  console.log('');

  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let tabA: Page | null = null;
  let tabB: Page | null = null;

  try {
    // Launch browser
    console.log('🚀 Launching browser...');
    browser = await chromium.launch({
      headless: false,
      slowMo: 100,
    });

    context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });

    // ========================================================================
    // Step 1: Open app in tab A
    // ========================================================================
    console.log('\n📌 Step 1: Open app in tab A');
    tabA = await context.newPage();
    await tabA.goto(BASE_URL);
    await sleep(1000);

    const tabATitle = await tabA.title();
    logStep(1, 'Open app in tab A', true, `Tab A loaded: ${tabATitle}`);
    await tabA.screenshot({ path: 'verification/feature-123-step1-tab-a.png' });

    // ========================================================================
    // Step 2: Login as user
    // ========================================================================
    console.log('\n📌 Step 2: Login as user in tab A');
    await tabA.click('a[href="/sign-in"]');
    await sleep(500);

    // Fill login form
    await tabA.fill('input[name="email"]', 'test@example.com');
    await tabA.fill('input[name="password"]', 'password123');

    // Submit login
    await tabA.click('button[type="submit"]');
    await sleep(2000);

    // Check if redirected to dashboard or still on login page
    const currentUrl = tabA.url();
    const isLoggedIn = currentUrl.includes('/dashboard') || currentUrl.includes('programs');

    if (isLoggedIn) {
      logStep(2, 'Login as user', true, `User logged in, redirected to: ${currentUrl}`);
    } else {
      // Check for error messages
      const errorText = await tabA.textContent('body') || '';
      logStep(2, 'Login as user', false, `Login failed. URL: ${currentUrl}. Error: ${errorText.substring(0, 200)}`);
      throw new Error('Login failed - cannot proceed with test');
    }

    await tabA.screenshot({ path: 'verification/feature-123-step2-logged-in.png' });

    // ========================================================================
    // Step 3: Open app in tab B
    // ========================================================================
    console.log('\n📌 Step 3: Open app in tab B');
    tabB = await context.newPage();
    await tabB.goto(BASE_URL);
    await sleep(1000);

    const tabBTitle = await tabB.title();
    logStep(3, 'Open app in tab B', true, `Tab B loaded: ${tabBTitle}`);
    await tabB.screenshot({ path: 'verification/feature-123-step3-tab-b.png' });

    // ========================================================================
    // Step 4: Verify session active in tab B
    // ========================================================================
    console.log('\n📌 Step 4: Verify session active in tab B');
    await sleep(1000); // Wait for any potential session sync

    // Check if tab B is also logged in (cookies are shared across tabs in same context)
    const tabBUrl = tabB.url();
    const tabBHasSession = tabBUrl.includes('/dashboard') ||
                          tabBUrl.includes('programs') ||
                          await tabB.locator('a[href="/dashboard"]').isVisible();

    if (tabBHasSession) {
      logStep(4, 'Verify session active in tab B', true, `Tab B has active session: ${tabBUrl}`);
    } else {
      logStep(4, 'Verify session active in tab B', false, `Tab B does not have session: ${tabBUrl}`);
    }

    await tabB.screenshot({ path: 'verification/feature-123-step4-tab-b-session.png' });

    // ========================================================================
    // Step 5: Logout in tab A
    // ========================================================================
    console.log('\n📌 Step 5: Logout in tab A');

    // Find and click logout button in tab A
    try {
      // Try to find avatar/user menu
      const avatarVisible = await tabA.locator('.avatar, [data-testid="user-menu"]').isVisible().catch(() => false);

      if (avatarVisible) {
        await tabA.click('.avatar, [data-testid="user-menu"]');
        await sleep(300);

        // Click logout button
        const logoutButton = tabA.locator('button:has-text("Sign out"), button:has-text("Logout"), a:has-text("Sign out")');
        await logoutButton.click();
      } else {
        // Try direct navigation to logout if visible
        const logoutLink = tabA.locator('a:has-text("Sign out"), button:has-text("Sign out")');
        await logoutLink.first().click();
      }

      await sleep(2000);
      const tabAUrl = tabA.url();
      const loggedOut = tabAUrl === '/' || tabAUrl.includes('/sign-in');

      logStep(5, 'Logout in tab A', loggedOut, `Tab A logged out, redirected to: ${tabAUrl}`);
    } catch (error) {
      logStep(5, 'Logout in tab A', false, `Error during logout: ${(error as Error).message}`);
    }

    await tabA.screenshot({ path: 'verification/feature-123-step5-tab-a-logout.png' });

    // ========================================================================
    // Step 6: Switch to tab B
    // ========================================================================
    console.log('\n📌 Step 6: Switch to tab B');
    await tabB.bringToFront();
    await sleep(1000);
    logStep(6, 'Switch to tab B', true, 'Brought tab B to front');
    await tabB.screenshot({ path: 'verification/feature-123-step6-switch-tab-b.png' });

    // ========================================================================
    // Step 7: Navigate to protected route in tab B
    // ========================================================================
    console.log('\n📌 Step 7: Navigate to protected route in tab B');
    await tabB.goto(`${BASE_URL}/dashboard`);
    await sleep(2000);

    const tabBDashboardUrl = tabB.url();
    const wasRedirected = tabBDashboardUrl.includes('/sign-in') || tabBDashboardUrl === '/';

    logStep(7, 'Navigate to protected route', wasRedirected,
      `Tab B attempted to access /dashboard, redirected to: ${tabBDashboardUrl}`);
    await tabB.screenshot({ path: 'verification/feature-123-step7-tab-b-protected.png' });

    // ========================================================================
    // Step 8: Verify redirect to login
    // ========================================================================
    console.log('\n📌 Step 8: Verify redirect to login in tab B');
    const onLoginPage = tabBDashboardUrl.includes('/sign-in') ||
                       tabBDashboardUrl === '/' ||
                       await tabB.locator('input[name="email"]').isVisible();

    if (onLoginPage) {
      logStep(8, 'Verify redirect to login', true,
        `Tab B was redirected to login page: ${tabBDashboardUrl}`);
    } else {
      logStep(8, 'Verify redirect to login', false,
        `Tab B was NOT redirected to login: ${tabBDashboardUrl}`);
    }

    await tabB.screenshot({ path: 'verification/feature-123-step8-tab-b-login.png' });

    // ========================================================================
    // Step 9: Verify session cleared in all tabs
    // ========================================================================
    console.log('\n📌 Step 9: Verify session cleared in all tabs');

    // Check tab A
    await tabA.bringToFront();
    await sleep(500);
    const tabAOnLogin = tabA.url().includes('/sign-in') ||
                       await tabA.locator('input[name="email"]').isVisible();

    // Check tab B
    await tabB.bringToFront();
    await sleep(500);
    const tabBOnLogin = tabB.url().includes('/sign-in') ||
                       await tabB.locator('input[name="email"]').isVisible();

    const bothCleared = tabAOnLogin && tabBOnLogin;

    logStep(9, 'Verify session cleared in all tabs', bothCleared,
      `Tab A on login: ${tabAOnLogin}, Tab B on login: ${tabBOnLogin}`);

    await tabA.screenshot({ path: 'verification/feature-123-step9-tab-a-final.png' });
    await tabB.screenshot({ path: 'verification/feature-123-step9-tab-b-final.png' });

  } catch (error) {
    console.error('\n❌ Test execution error:', error);
    throw error;
  } finally {
    // Cleanup
    console.log('\n🧹 Cleaning up...');
    if (tabB) await tabB.close().catch(() => {});
    if (tabA) await tabA.close().catch(() => {});
    if (context) await context.close().catch(() => {});
    if (browser) await browser.close().catch(() => {});
  }

  // ========================================================================
  // Summary
  // ========================================================================
  console.log('\n' + '='.repeat(80));
  console.log('TEST SUMMARY');
  console.log('='.repeat(80));

  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  const percentage = Math.round((passed / total) * 100);

  results.forEach(result => {
    const status = result.passed ? '✅' : '❌';
    console.log(`${status} Step ${result.step}: ${result.description}`);
    if (!result.passed && result.details) {
      console.log(`   ${result.details}`);
    }
  });

  console.log('\n' + '-'.repeat(80));
  console.log(`Results: ${passed}/${total} steps passed (${percentage}%)`);
  console.log('-'.repeat(80));

  if (passed === total) {
    console.log('\n🎉 Feature #123 is PRODUCTION READY ✅');
    console.log('All multi-tab session sync tests passed!\n');
    process.exit(0);
  } else {
    console.log('\n⚠️  Feature #123 needs attention');
    console.log('Some tests failed. Please review the results above.\n');
    process.exit(1);
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
