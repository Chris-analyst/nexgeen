/**
 * Feature #81 Verification: Data refreshes after create/delete
 *
 * This test verifies that UI updates immediately after data changes,
 * specifically testing data synchronization across browser tabs.
 *
 * Test Flow:
 * 1. Open programs page in tab A
 * 2. Login as admin in tab B
 * 3. Create new program in tab B
 * 4. Return to tab A and refresh
 * 5. Verify new program appears
 * 6. Delete program in tab B
 * 7. Refresh tab A
 * 8. Verify program removed
 */

import { chromium, Browser, BrowserContext, Page } from 'playwright';

interface TestConfig {
  baseURL: string;
  adminEmail: string;
  adminPassword: string;
}

interface TestProgram {
  name: string;
  description: string;
  price: number;
}

const config: TestConfig = {
  baseURL: 'http://localhost:3000',
  adminEmail: 'feature81-admin@test.com',
  adminPassword: 'testpass123'
};

// Generate unique test data
const testProgram: TestProgram = {
  name: `TEST_81_PROGRAM_${Date.now()}`,
  description: 'Test program for Feature #81 verification - data refresh after create/delete',
  price: 99.99
};

let browser: Browser;
let contextA: BrowserContext;
let contextB: BrowserContext;
let tabA: Page;
let tabB: Page;

async function setupBrowser() {
  console.log('🔧 Setting up browser...');

  browser = await chromium.launch({
    headless: false,
    slowMo: 500 // Slow down for visibility
  });

  // Create two separate contexts (simulating two browser tabs)
  contextA = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  contextB = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });

  tabA = await contextA.newPage();
  tabB = await contextB.newPage();

  console.log('✅ Browser setup complete\n');
}

async function step1_OpenProgramsPageTabA() {
  console.log('📋 Step 1: Open programs page in tab A');

  await tabA.goto(config.baseURL);
  await tabA.waitForLoadState('networkidle');

  // Navigate to programs page
  await tabA.click('a[href="/programs"]');
  await tabA.waitForLoadState('networkidle');

  // Verify we're on programs page
  const url = tabA.url();
  const title = await tabA.title();

  console.log(`  URL: ${url}`);
  console.log(`  Title: ${title}`);

  if (url.includes('/programs')) {
    console.log('  ✅ Tab A on programs page\n');
    return true;
  } else {
    console.log('  ❌ Failed to open programs page in tab A\n');
    return false;
  }
}

async function step2_LoginAsAdminTabB() {
  console.log('🔐 Step 2: Login as admin in tab B');

  await tabB.goto(config.baseURL);
  await tabB.waitForLoadState('networkidle');

  // Click login link
  await tabB.click('a[href="/sign-in"]');
  await tabB.waitForLoadState('networkidle');

  // Enter credentials
  await tabB.fill('input[name="email"]', config.adminEmail);
  await tabB.fill('input[name="password"]', config.adminPassword);

  // Submit form
  await tabB.click('button[type="submit"]');
  await tabB.waitForLoadState('networkidle');

  // Verify login successful
  const url = tabB.url();

  if (url.includes('/dashboard') || url.includes('/admin')) {
    console.log(`  URL: ${url}`);
    console.log('  ✅ Admin login successful in tab B\n');
    return true;
  } else {
    console.log('  ❌ Admin login failed in tab B\n');
    return false;
  }
}

async function step3_CreateNewProgramTabB() {
  console.log('➕ Step 3: Create new program in tab B');

  // Navigate to admin dashboard
  await tabB.goto(`${config.baseURL}/dashboard/admin`);
  await tabB.waitForLoadState('networkidle');

  // Look for create program button/link
  const createButtonExists = await tabB.locator('a[href="/admin/programs/new"]').count() > 0;

  if (!createButtonExists) {
    console.log('  ⚠️  Create program button not found, trying alternate route');
    await tabB.goto(`${config.baseURL}/admin/programs/new`);
  } else {
    await tabB.click('a[href="/admin/programs/new"]');
  }

  await tabB.waitForLoadState('networkidle');

  // Fill program form
  await tabB.fill('input[name="name"]', testProgram.name);
  await tabB.fill('textarea[name="description"]', testProgram.description);

  // Submit form
  await tabB.click('button[type="submit"]');
  await tabB.waitForLoadState('networkidle');

  // Verify program created
  const successMessage = await tabB.locator('text=success').count() > 0;
  const programNameVisible = await tabB.locator(`text=${testProgram.name}`).count() > 0;

  if (successMessage || programNameVisible) {
    console.log(`  Program name: ${testProgram.name}`);
    console.log('  ✅ Program created successfully in tab B\n');
    return true;
  } else {
    console.log('  ❌ Failed to create program in tab B\n');
    return false;
  }
}

async function step4_ReturnToTabA() {
  console.log('🔄 Step 4: Return to tab A');

  // Bring tab A to focus
  await tabA.bringToFront();

  console.log('  ✅ Returned to tab A\n');
  return true;
}

async function step5_RefreshTabA() {
  console.log('🔄 Step 5: Refresh tab A');

  await tabA.reload();
  await tabA.waitForLoadState('networkidle');

  console.log('  ✅ Tab A refreshed\n');
  return true;
}

async function step6_VerifyNewProgramAppears() {
  console.log('🔍 Step 6: Verify new program appears in tab A');

  // Wait a bit for dynamic content to load
  await tabA.waitForTimeout(2000);

  // Look for the new program
  const programExists = await tabA.locator(`text=${testProgram.name}`).count() > 0;

  if (programExists) {
    console.log(`  Found program: ${testProgram.name}`);
    console.log('  ✅ New program appears in tab A after refresh\n');
    return true;
  } else {
    console.log(`  ❌ Program not found: ${testProgram.name}`);
    console.log('  ❌ Data did not refresh in tab A\n');
    return false;
  }
}

async function step7_DeleteProgramTabB() {
  console.log('🗑️  Step 7: Delete program in tab B');

  await tabB.bringToFront();

  // Navigate to programs list
  await tabB.goto(`${config.baseURL}/admin/programs`);
  await tabB.waitForLoadState('networkidle');

  // Find and click on the test program
  const programLink = tabB.locator(`text=${testProgram.name}`).first();

  const programExists = await programLink.count() > 0;

  if (!programExists) {
    console.log(`  ⚠️  Program not found: ${testProgram.name}`);
    console.log('  ⚠️  Skipping delete test\n');
    return false;
  }

  // Click on program to view details
  await programLink.click();
  await tabB.waitForLoadState('networkidle');

  // Look for delete button
  const deleteButton = tabB.locator('button:has-text("Delete")').or(
    tabB.locator('a:has-text("Delete")')
  ).first();

  const deleteButtonExists = await deleteButton.count() > 0;

  if (!deleteButtonExists) {
    console.log('  ⚠️  Delete button not found');
    console.log('  ⚠️  May need to implement delete functionality\n');
    return false;
  }

  // Click delete button
  await deleteButton.click();
  await tabB.waitForTimeout(1000); // Wait for confirmation dialog if any

  // Confirm deletion if confirmation dialog appears
  const confirmButton = tabB.locator('button:has-text("Confirm")').or(
    tabB.locator('button:has-text("Yes")')
  ).first();

  if (await confirmButton.count() > 0) {
    await confirmButton.click();
  }

  await tabB.waitForLoadState('networkidle');

  console.log(`  Deleted program: ${testProgram.name}`);
  console.log('  ✅ Program deleted in tab B\n');
  return true;
}

async function step8_RefreshTabAAgain() {
  console.log('🔄 Step 8: Refresh tab A again');

  await tabA.bringToFront();
  await tabA.reload();
  await tabA.waitForLoadState('networkidle');

  console.log('  ✅ Tab A refreshed again\n');
  return true;
}

async function step9_VerifyProgramRemoved() {
  console.log('🔍 Step 9: Verify program removed from tab A');

  // Wait a bit for dynamic content to load
  await tabA.waitForTimeout(2000);

  // Look for the deleted program
  const programExists = await tabA.locator(`text=${testProgram.name}`).count() > 0;

  if (!programExists) {
    console.log(`  Program removed: ${testProgram.name}`);
    console.log('  ✅ Program no longer appears in tab A after delete\n');
    return true;
  } else {
    console.log(`  ❌ Program still exists: ${testProgram.name}`);
    console.log('  ❌ Data did not refresh after delete\n');
    return false;
  }
}

async function cleanup() {
  console.log('🧹 Cleaning up...');

  if (contextA) await contextA.close();
  if (contextB) await contextB.close();
  if (browser) await browser.close();

  console.log('✅ Cleanup complete\n');
}

async function main() {
  console.log('\n');
  console.log('================================================================================');
  console.log('FEATURE #81 VERIFICATION: Data refreshes after create/delete');
  console.log('================================================================================');
  console.log('\n');

  const results: { step: string; passed: boolean }[] = [];

  try {
    // Setup
    await setupBrowser();

    // Execute test steps
    results.push({ step: 'Step 1: Open programs page in tab A', passed: await step1_OpenProgramsPageTabA() });
    results.push({ step: 'Step 2: Login as admin in tab B', passed: await step2_LoginAsAdminTabB() });
    results.push({ step: 'Step 3: Create new program in tab B', passed: await step3_CreateNewProgramTabB() });
    results.push({ step: 'Step 4: Return to tab A', passed: await step4_ReturnToTabA() });
    results.push({ step: 'Step 5: Refresh tab A', passed: await step5_RefreshTabA() });
    results.push({ step: 'Step 6: Verify new program appears', passed: await step6_VerifyNewProgramAppears() });
    results.push({ step: 'Step 7: Delete program in tab B', passed: await step7_DeleteProgramTabB() });
    results.push({ step: 'Step 8: Refresh tab A again', passed: await step8_RefreshTabAAgain() });
    results.push({ step: 'Step 9: Verify program removed', passed: await step9_VerifyProgramRemoved() });

  } catch (error) {
    console.error('❌ Test execution error:', error);
  } finally {
    await cleanup();
  }

  // Print results
  console.log('\n');
  console.log('================================================================================');
  console.log('TEST RESULTS SUMMARY');
  console.log('================================================================================');
  console.log('\n');

  results.forEach((result, index) => {
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${index + 1}. ${result.step}: ${status}`);
  });

  const passedCount = results.filter(r => r.passed).length;
  const totalCount = results.length;
  const passRate = ((passedCount / totalCount) * 100).toFixed(1);

  console.log('\n');
  console.log(`Total: ${passedCount}/${totalCount} steps passed (${passRate}%)`);
  console.log('\n');

  if (passedCount === totalCount) {
    console.log('✅ FEATURE #81 IS PASSING - Data refreshes correctly after create/delete\n');
  } else {
    console.log('❌ FEATURE #81 IS FAILING - Data does not refresh correctly\n');
  }

  console.log('================================================================================');
  console.log('\n');
}

main();
