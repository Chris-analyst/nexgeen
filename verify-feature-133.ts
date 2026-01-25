/**
 * Verification script for Feature #133: Multi-tab session sync
 *
 * This script verifies that logout in one tab affects all tabs
 */

import chromium from '@playwright/test';

(async () => {
  console.log('='.repeat(80));
  console.log('Feature #133 Verification: Multi-tab Session Sync');
  console.log('='.repeat(80));

  const browser = await chromium.launch({
    headless: false,
    slowMo: 500
  });

  try {
    // Create two browser contexts (simulating two tabs)
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const tab1 = await context1.newPage();
    const tab2 = await context2.newPage();

    console.log('\n📋 Step 1: Open app in Tab A');
    await tab1.goto('http://localhost:3000');
    await tab1.waitForLoadState('networkidle');
    console.log('✓ Tab A loaded');

    console.log('\n📋 Step 2: Login as user in Tab A');
    await tab1.click('text=Sign In');
    await tab1.waitForURL('**/sign-in');

    // Fill login form
    await tab1.fill('input[name="email"]', 'feature133@example.com');
    await tab1.fill('input[name="password"]', 'password123');
    await tab1.click('button[type="submit"]');

    // Wait for redirect to dashboard
    await tab1.waitForURL('**/dashboard', { timeout: 5000 });
    console.log('✓ User logged in successfully in Tab A');

    // Take screenshot
    await tab1.screenshot({ path: 'feature-133-tab1-logged-in.png' });
    console.log('📸 Screenshot saved: feature-133-tab1-logged-in.png');

    console.log('\n📋 Step 3: Open app in Tab B');
    await tab2.goto('http://localhost:3000');
    await tab2.waitForLoadState('networkidle');
    console.log('✓ Tab B loaded');

    console.log('\n📋 Step 4: Verify session active in Tab B');
    await tab2.goto('http://localhost:3000/dashboard');
    await tab2.waitForLoadState('networkidle');

    // Check if we're on dashboard (authenticated)
    const tab2Url = tab2.url();
    if (tab2Url.includes('/dashboard')) {
      console.log('✓ Session active in Tab B (on dashboard)');
    } else {
      console.log('✗ FAILED: Tab B not authenticated');
      throw new Error('Tab B should be authenticated');
    }

    // Take screenshot
    await tab2.screenshot({ path: 'feature-133-tab2-logged-in.png' });
    console.log('📸 Screenshot saved: feature-133-tab2-logged-in.png');

    console.log('\n📋 Step 5: Logout in Tab A');
    // Click on user menu
    await tab1.click('button[aria-label="User menu"], .cursor-pointer img');
    await tab1.waitForTimeout(500);

    // Click sign out button
    await tab1.click('text=Sign out');
    await tab1.waitForTimeout(1000);
    console.log('✓ Logout action triggered in Tab A');

    // Take screenshot of Tab A after logout
    await tab1.screenshot({ path: 'feature-133-tab1-logged-out.png' });
    console.log('📸 Screenshot saved: feature-133-tab1-logged-out.png');

    console.log('\n📋 Step 6: Switch to Tab B and navigate to protected route');
    // Wait a bit for the broadcast to propagate
    await tab2.waitForTimeout(2000);

    // Try to navigate to a protected route
    await tab2.goto('http://localhost:3000/dashboard');
    await tab2.waitForLoadState('networkidle');
    await tab2.waitForTimeout(2000); // Extra wait for redirect

    // Take screenshot of Tab B
    await tab2.screenshot({ path: 'feature-133-tab2-after-logout.png' });
    console.log('📸 Screenshot saved: feature-133-tab2-after-logout.png');

    console.log('\n📋 Step 7: Verify redirect to login in Tab B');
    const tab2FinalUrl = tab2.url();
    console.log('Tab B final URL:', tab2FinalUrl);

    if (tab2FinalUrl.includes('/sign-in') || tab2FinalUrl === 'http://localhost:3000/') {
      console.log('✓ Tab B redirected to login/home (SUCCESS)');
    } else {
      console.log('⚠ WARNING: Tab B still on dashboard or unexpected URL');
      console.log('   This might be expected if BroadcastChannel has a delay');

      // Try one more check after additional wait
      await tab2.waitForTimeout(3000);
      await tab2.reload();
      await tab2.waitForLoadState('networkidle');

      const tab2AfterReload = tab2.url();
      if (tab2AfterReload.includes('/sign-in') || tab2AfterReload === 'http://localhost:3000/') {
        console.log('✓ Tab B redirected after reload (SUCCESS)');
      } else {
        console.log('✗ FAILED: Tab B still authenticated after Tab A logout');
        throw new Error('Multi-tab sync not working');
      }
    }

    console.log('\n📋 Step 8: Verify session cleared in all tabs');
    // Check that Tab A is also logged out
    await tab1.goto('http://localhost:3000/dashboard');
    await tab1.waitForLoadState('networkidle');
    await tab1.waitForTimeout(2000);

    const tab1FinalUrl = tab1.url();
    if (tab1FinalUrl.includes('/sign-in') || tab1FinalUrl === 'http://localhost:3000/') {
      console.log('✓ Tab A session cleared (verified)');
    } else {
      console.log('✗ FAILED: Tab A still has active session');
      throw new Error('Tab A should be logged out');
    }

    console.log('\n' + '='.repeat(80));
    console.log('✅ FEATURE #133 VERIFICATION PASSED');
    console.log('='.repeat(80));
    console.log('\nSummary:');
    console.log('  ✓ Tab A login successful');
    console.log('  ✓ Tab B session active');
    console.log('  ✓ Logout in Tab A triggered');
    console.log('  ✓ Tab B redirected to login/home');
    console.log('  ✓ Session cleared in all tabs');
    console.log('\nMulti-tab session sync is working correctly!');

  } catch (error) {
    console.error('\n' + '='.repeat(80));
    console.error('❌ FEATURE #133 VERIFICATION FAILED');
    console.error('='.repeat(80));
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
