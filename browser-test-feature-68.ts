/**
 * Browser Automation Test for Feature #68: Cohort application persists
 *
 * This test verifies:
 * 1. Student can view their applications page
 * 2. Application can be created via API
 * 3. Application persists after logout/login
 */

const { chromium } = require('@playwright/test');

const UNIQUE_ID = `TEST_${Date.now()}_F68_BROWSER`;
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function setupTestData() {
  // Import database modules
  const { db } = await import('./lib/db/drizzle');
  const { applications, cohorts, programs, users } = await import('./lib/db/schema');
  const { eq, and } = await import('drizzle-orm');

  console.log('=== Setting up test data ===');

  // Find or create a test program
  let [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'TEST_PROGRAM_BROWSER_F68'))
    .limit(1);

  if (!program) {
    [program] = await db
      .insert(programs)
      .values({
        title: 'TEST_PROGRAM_BROWSER_F68',
        description: 'Test program for feature #68 browser test',
        type: 'instructor_led',
        isPublished: true,
        selfPacedPrice: '100',
        instructorLedPrice: '200',
      })
      .returning();
    console.log('✅ Created test program:', program.id);
  }

  // Create a test cohort
  const [cohort] = await db
    .insert(cohorts)
    .values({
      programId: program.id,
      name: `TEST_COHORT_${UNIQUE_ID}`,
      startDate: '2025-03-01',
      endDate: '2025-06-01',
      capacity: 30,
      currentEnrollment: 0,
      status: 'upcoming',
    })
    .returning();

  console.log('✅ Created test cohort:', cohort.id);

  // Get an existing student user
  const [student] = await db
    .select()
    .from(users)
    .where(eq(users.role, 'student'))
    .limit(1);

  if (!student) {
    throw new Error('No student user found in database');
  }

  console.log('✅ Using student:', student.email);

  return { program, cohort, student, db, applications, cohorts, eq, and };
}

async function cleanupTestData(db, applications, cohorts, eq, and, cohortId, studentId) {
  console.log('\n=== Cleaning up test data ===');

  await db
    .delete(applications)
    .where(
      and(
        eq(applications.cohortId, cohortId),
        eq(applications.userId, studentId)
      )
    );

  console.log('✅ Cleaned up test applications');
}

async function runTest() {
  let browser;
  let testData;

  try {
    // Setup test data
    testData = await setupTestData();
    const { cohort, student } = testData;

    console.log('\n=== Starting Browser Automation Test ===');

    // Launch browser
    browser = await chromium.launch({
      headless: false,
      slowMo: 500,
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    console.log('\n--- Test 1: Login as student ---');
    await page.goto(`${BASE_URL}/sign-in`);
    await page.fill('input[name="email"]', student.email);
    await page.fill('input[name="password"]', 'password123'); // Assuming default test password
    await page.click('button[type="submit"]');

    // Wait for navigation to dashboard
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    console.log('✅ Logged in successfully');

    console.log('\n--- Test 2: Navigate to applications page ---');
    await page.goto(`${BASE_URL}/dashboard/applications`);

    // Take screenshot
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-68-step2-applications-page.png`,
      fullPage: true,
    });

    // Check if we're on the applications page
    const pageTitle = await page.textContent('h1');
    if (!pageTitle?.includes('My Applications')) {
      throw new Error('Applications page did not load correctly');
    }
    console.log('✅ Applications page loaded');

    console.log('\n--- Test 3: Apply to cohort via API ---');

    // Make API call to create application
    const response = await page.evaluate(async ({ cohortId, baseUrl }) => {
      const res = await fetch(`${baseUrl}/api/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          cohortId: cohortId,
        }),
      });
      return {
        status: res.status,
        data: await res.json(),
      };
    }, { cohortId: cohort.id, baseUrl: BASE_URL });

    if (response.status !== 201) {
      throw new Error(`Failed to create application: ${JSON.stringify(response.data)}`);
    }

    const applicationId = response.data.application.id;
    console.log('✅ Application created via API:', applicationId);

    // Take screenshot of success
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-68-step3-application-created.png`,
      fullPage: true,
    });

    console.log('\n--- Test 4: Verify application appears on page ---');
    await page.reload();

    // Wait for content to load
    await page.waitForSelector('h1', { timeout: 5000 });

    // Take screenshot
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-68-step4-application-visible.png`,
      fullPage: true,
    });

    // Check if application is visible
    const applicationsText = await page.textContent('body');
    const hasApplication = applicationsText?.includes(cohort.name) || applicationsText?.includes('TEST_COHORT_');

    if (!hasApplication) {
      throw new Error('Application not visible on page');
    }
    console.log('✅ Application visible on page');

    console.log('\n--- Test 5: Logout ---');
    await page.goto(`${BASE_URL}/sign-out`);
    await page.waitForURL('**/sign-in', { timeout: 5000 });
    console.log('✅ Logged out');

    console.log('\n--- Test 6: Login again ---');
    await page.fill('input[name="email"]', student.email);
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 5000 });
    console.log('✅ Logged in again');

    console.log('\n--- Test 7: Navigate to applications page again ---');
    await page.goto(`${BASE_URL}/dashboard/applications`);

    // Wait for content to load
    await page.waitForSelector('h1', { timeout: 5000 });

    // Take screenshot
    await page.screenshot({
      path: `.playwright-mcp/verification/feature-68-step7-application-persists.png`,
      fullPage: true,
    });

    // Check if application still appears
    const applicationsText2 = await page.textContent('body');
    const hasApplication2 = applicationsText2?.includes(cohort.name) || applicationsText2?.includes('TEST_COHORT_');

    if (!hasApplication2) {
      throw new Error('Application not visible after logout/login');
    }
    console.log('✅ Application still visible after logout/login');

    console.log('\n--- Test 8: Verify application status ---');

    // Check for "pending" status badge
    const pendingBadge = await page.$('text=/pending/i');
    if (!pendingBadge) {
      throw new Error('Pending status badge not found');
    }
    console.log('✅ Application status is "pending"');

    await browser.close();

    console.log('\n=== All browser automation tests passed! ===');

    // Cleanup
    await cleanupTestData(
      testData.db,
      testData.applications,
      testData.cohorts,
      testData.eq,
      testData.and,
      cohort.id,
      student.id
    );

    console.log('\n✅ Feature #68 fully verified');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Test failed:', error);

    if (browser) {
      await browser.close();
    }

    // Cleanup on failure
    if (testData) {
      try {
        await cleanupTestData(
          testData.db,
          testData.applications,
          testData.cohorts,
          testData.eq,
          testData.and,
          testData.cohort.id,
          testData.student.id
        );
      } catch (cleanupError) {
        console.error('Cleanup failed:', cleanupError);
      }
    }

    process.exit(1);
  }
}

runTest();
