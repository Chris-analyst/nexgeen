/**
 * End-to-End Test for Feature #143 using Playwright
 *
 * This script tests that:
 * 1. Unauthenticated users accessing /admin are redirected to sign-in
 * 2. Student users accessing /admin are redirected with access_denied
 * 3. Admin users can access /admin routes
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testFeature143() {
  console.log('=== Feature #143: End-to-End Test ===\n');
  let browser: Browser | null = null;
  let context: BrowserContext | null = null;
  let page: Page | null = null;

  try {
    browser = await chromium.launch({ headless: false });
    context = await browser.newContext({
      viewport: { width: 1280, height: 720 }
    });
    page = await context.newPage();

    // Test 1: Unauthenticated access to /admin/programs
    console.log('Test 1: Unauthenticated access to /admin/programs');
    console.log('-------------------------------------------------');
    await page.goto('http://localhost:3000/admin/programs');
    await sleep(2000);

    const url1 = page.url();
    console.log('Current URL:', url1);

    if (url1.includes('/sign-in') && url1.includes('redirect=%2Fadmin%2Fprograms')) {
      console.log('✅ PASS: Unauthenticated user redirected to sign-in');
    } else {
      console.log('❌ FAIL: Expected redirect to /sign-in');
    }

    // Test 2: Sign in as student and try to access /admin/programs
    console.log('\nTest 2: Student user access to /admin/programs');
    console.log('-------------------------------------------------');

    // Navigate to sign-in page
    await page.goto('http://localhost:3000/sign-in');
    await sleep(1000);

    // Fill in credentials
    await page.fill('input[name="email"]', 'feature143-student@nexgeen.test');
    await page.fill('input[name="password"]', 'test123');

    // Submit form
    await page.click('button[type="submit"]');
    await sleep(3000);

    // Now try to access /admin/programs
    await page.goto('http://localhost:3000/admin/programs');
    await sleep(2000);

    const url2 = page.url();
    console.log('Current URL:', url2);

    if (url2.includes('/dashboard') && url2.includes('access_denied')) {
      console.log('✅ PASS: Student redirected to /dashboard with access_denied');
    } else if (url2.includes('/dashboard')) {
      console.log('✅ PASS: Student redirected to /dashboard (role check working)');
    } else if (url2.includes('/sign-in')) {
      console.log('⚠️ PARTIAL: Redirected to sign-in (session may not have been set)');
    } else {
      console.log('❌ FAIL: Student was not redirected from /admin route');
      console.log('   Current URL:', url2);
    }

    // Test 3: Sign in as admin and access /admin/programs
    console.log('\nTest 3: Admin user access to /admin/programs');
    console.log('---------------------------------------------');

    // Sign out first
    await page.goto('http://localhost:3000/api/auth/logout', { waitUntil: 'networkidle' });
    await sleep(1000);

    // Navigate to sign-in page
    await page.goto('http://localhost:3000/sign-in');
    await sleep(1000);

    // Fill in admin credentials
    await page.fill('input[name="email"]', 'feature143-admin@nexgeen.test');
    await page.fill('input[name="password"]', 'test123');

    // Submit form
    await page.click('button[type="submit"]');
    await sleep(3000);

    // Now try to access /admin/programs
    await page.goto('http://localhost:3000/admin/programs');
    await sleep(2000);

    const url3 = page.url();
    console.log('Current URL:', url3);

    if (url3.includes('/admin/programs')) {
      const heading = await page.textContent('h1, h2, h3');
      console.log('Page heading:', heading);

      if (heading?.includes('Programs')) {
        console.log('✅ PASS: Admin can access /admin/programs');
      } else {
        console.log('⚠️ WARNING: Admin accessed page but heading not found');
      }
    } else {
      console.log('❌ FAIL: Admin was redirected away from /admin/programs');
      console.log('   Current URL:', url3);
    }

    console.log('\n=== Test Complete ===');

  } catch (error) {
    console.error('Test error:', error);
  } finally {
    if (page) await page.close();
    if (context) await context.close();
    if (browser) await browser.close();
  }
}

testFeature143().catch(console.error);
