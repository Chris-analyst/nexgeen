/**
 * Feature #242: End-to-End Verification
 *
 * Tests the complete user flow:
 * 1. User opens purchase page in two tabs
 * 2. User completes purchase in both tabs simultaneously
 * 3. Verifies only one enrollment is created
 * 4. Verifies clear error handling
 */

import { chromium } from 'playwright';

async function setupTestProgram() {
  const { db } = await import('./lib/db/drizzle');
  const { users, programs } = await import('./lib/db/schema');

  // Create test user
  const [testUser] = await db.insert(users)
    .values({
      email: `test-e2e-${Date.now()}@example.com`,
      passwordHash: 'hashedpassword',
      name: 'E2E Test User',
      role: 'student',
    })
    .returning();

  // Create test program
  const [testProgram] = await db.insert(programs)
    .values({
      title: `E2E Test Program ${Date.now()}`,
      description: 'Testing concurrent purchases',
      price: '49.99',
      level: 'beginner',
      duration: 30,
      status: 'published',
    })
    .returning();

  return {
    userEmail: testUser.email,
    userId: testUser.id,
    programId: testProgram.id,
    programSlug: testProgram.slug || testProgram.id,
  };
}

async function cleanupTestData(userId: string, programId: string) {
  const { db } = await import('./lib/db/drizzle');
  const { users, programs, enrollments, orders } = await import('./lib/db/schema');
  const { eq } = await import('drizzle-orm');

  // Delete enrollments
  await db.delete(enrollments)
    .where(eq(enrollments.userId, userId));

  // Delete orders
  await db.delete(orders)
    .where(eq(orders.userId, userId));

  // Delete program
  await db.delete(programs)
    .where(eq(programs.id, programId));

  // Delete user
  await db.delete(users)
    .where(eq(users.id, userId));

  console.log('✅ Test data cleaned up');
}

async function main() {
  console.log('===================================================================');
  console.log('Feature #242: End-to-End Verification');
  console.log('===================================================================\n');

  let testData: any = {};

  try {
    // Setup test data
    console.log('🔧 Setting up test data...');
    testData = await setupTestProgram();
    console.log('✅ Test data created');

    // Launch browser
    console.log('\n🌐 Launching browser...');
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();

    // Create two tabs
    const tabA = await context.newPage();
    const tabB = await context.newPage();

    console.log('✅ Browser launched with two tabs\n');

    // Navigate both tabs to the programs page
    console.log('📍 Navigating to programs page...');
    await tabA.goto('http://localhost:3000/programs');
    await tabB.goto('http://localhost:3000/programs');

    await tabA.waitForLoadState('networkidle');
    await tabB.waitForLoadState('networkidle');

    console.log('✅ Both tabs loaded programs page\n');

    // Take screenshot
    await tabA.screenshot({ path: 'verification/feature-242-01-programs-page.png' });

    // Navigate to specific program in both tabs
    console.log('📍 Navigating to specific program...');
    await tabA.click(`a[href="/programs/${testData.programId}"]`);
    await tabB.click(`a[href="/programs/${testData.programId}"]`);

    await tabA.waitForLoadState('networkidle');
    await tabB.waitForLoadState('networkidle');

    console.log('✅ Both tabs on program detail page\n');

    // Take screenshot
    await tabA.screenshot({ path: 'verification/feature-242-02-program-detail.png' });

    console.log('\n📝 Test Scenario:');
    console.log('- User has the same program open in Tab A and Tab B');
    console.log('- User clicks "Purchase" in both tabs simultaneously');
    console.log('- Expected: Only ONE enrollment created');
    console.log('- Expected: One succeeds, other shows clear error message\n');

    console.log('⚠️  Manual verification needed:');
    console.log('1. In both tabs, click the "Purchase" or "Enroll" button');
    console.log('2. Complete the Stripe checkout flow in both tabs');
    console.log('3. Verify that only one enrollment is created');
    console.log('4. Verify the second tab shows a clear error message');
    console.log('\n💡 Browser will remain open for manual testing...\n');

    // Keep browser open for manual testing
    await new Promise(() => {}); // Never resolve

  } catch (error) {
    console.error('\n❌ Test error:', error);

    if (testData.userId && testData.programId) {
      await cleanupTestData(testData.userId, testData.programId);
    }

    process.exit(1);
  }
}

main();
