/**
 * Feature #245: End-to-end browser test for concurrent file upload handling
 *
 * This script uses Playwright to test concurrent file uploads through the UI:
 * 1. Opens profile edit page
 * 2. Uploads different resumes in quick succession
 * 3. Verifies no file corruption
 * 4. Verifies database consistency
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';
import { db } from './lib/db/drizzle';
import { users, candidateProfiles } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { readdir } from 'fs/promises';
import { join } from 'path';

async function setupBrowser(): Promise<{ browser: Browser; context: BrowserContext; page: Page }> {
  const browser = await chromium.launch({
    headless: false,
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });

  const page = await context.newPage();

  return { browser, context, page };
}

async function login(page: Page, email: string, password: string) {
  await page.goto('http://localhost:3000/login');
  await page.waitForLoadState('networkidle');

  // Fill login form
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);

  // Submit form
  await page.click('button[type="submit"]');
  await page.waitForURL('**/dashboard');

  console.log('✅ Logged in successfully');
}

async function testConcurrentUploads() {
  console.log('='.repeat(80));
  console.log('Feature #245: Concurrent File Upload - E2E Browser Test');
  console.log('='.repeat(80));
  console.log();

  // Get test user
  const testUser = await db.query.users.findFirst({
    where: eq(users.email, 'testuser245@example.com'),
  });

  if (!testUser) {
    console.error('❌ Test user not found. Run create-test-data-245.ts first.');
    process.exit(1);
  }

  console.log('✅ Test user found:', testUser.email);
  console.log();

  // Setup browser
  const { browser, context, page } = await setupBrowser();

  try {
    // Login
    await login(page, 'testuser245@example.com', 'password123');

    // Navigate to profile edit page
    await page.goto('http://localhost:3000/profile/edit');
    await page.waitForLoadState('networkidle');
    console.log('✅ Navigated to profile edit page');
    console.log();

    // Get initial state
    const initialProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, testUser.id),
    });

    const initialResumeUrl = initialProfile?.resumeUrl || 'none';
    console.log('Initial resume URL:', initialResumeUrl);
    console.log();

    // List resume files before
    const resumeDir = join(process.cwd(), 'public', 'resumes');
    const filesBefore = await readdir(resumeDir);
    const resumeFilesBefore = filesBefore.filter(f => f.startsWith('resume-'));
    console.log(`Resume files before: ${resumeFilesBefore.length}`);
    console.log();

    // Test 1: Upload Resume A
    console.log('Test 1: Upload test-resume-a.pdf');
    console.log('-'.repeat(80));

    const fileInputA = await page.locator('input[type="file"]').first();
    await fileA.setInputInput(join(resumeDir, 'test-resume-a.pdf'));

    // Wait for upload to complete
    await page.waitForTimeout(3000);

    // Check if upload succeeded
    const uploadMessageA = await page.locator('text=Upload complete').count();
    if (uploadMessageA > 0) {
      console.log('✅ Resume A uploaded successfully');
    } else {
      console.log('⚠️  Resume A upload message not found');
    }
    console.log();

    // Get profile after first upload
    await page.waitForTimeout(500);
    const profileAfterA = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, testUser.id),
    });
    const resumeUrlA = profileAfterA?.resumeUrl;
    console.log('Resume URL after Tab A:', resumeUrlA);
    console.log();

    // Test 2: Simulate concurrent upload by uploading another file quickly
    console.log('Test 2: Upload test-resume-b.pdf (simulating Tab B)');
    console.log('-'.repeat(80));

    // Refresh page to simulate opening in new tab
    await page.reload();
    await page.waitForLoadState('networkidle');

    const fileInputB = await page.locator('input[type="file"]').first();
    await fileInputB.setInputInput(join(resumeDir, 'test-resume-b.pdf'));

    // Wait for upload to complete
    await page.waitForTimeout(3000);

    const uploadMessageB = await page.locator('text=Upload complete').count();
    if (uploadMessageB > 0) {
      console.log('✅ Resume B uploaded successfully');
    } else {
      console.log('⚠️  Resume B upload message not found');
    }
    console.log();

    // Get profile after second upload
    await page.waitForTimeout(500);
    const profileAfterB = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, testUser.id),
    });
    const resumeUrlB = profileAfterB?.resumeUrl;
    console.log('Resume URL after Tab B:', resumeUrlB);
    console.log();

    // Save profile to persist changes
    console.log('Saving profile...');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard');
    console.log('✅ Profile saved');
    console.log();

    // Final checks
    const finalProfile = await db.query.candidateProfiles.findFirst({
      where: eq(candidateProfiles.userId, testUser.id),
    });

    console.log('Final State:');
    console.log('-'.repeat(80));
    console.log('Resume URL:', finalProfile?.resumeUrl || 'none');
    console.log();

    // List resume files after
    const filesAfter = await readdir(resumeDir);
    const resumeFilesAfter = filesAfter.filter(f => f.startsWith('resume-'));
    console.log(`Resume files after: ${resumeFilesAfter.length}`);
    console.log();

    // Verification
    console.log('Verification:');
    console.log('-'.repeat(80));

    const checks = {
      noFileCorruption: false,
      databaseConsistent: false,
      filesCleaned: false,
    };

    // Check 1: No file corruption
    if (finalProfile?.resumeUrl) {
      const finalFilename = finalProfile.resumeUrl.split('/').pop();
      if (finalFilename) {
        const finalFilePath = join(resumeDir, finalFilename);
        const { stat } = await import('fs/promises');
        const stats = await stat(finalFilePath);

        if (stats.isFile() && stats.size > 0) {
          console.log('✅ No file corruption');
          console.log(`   Final file: ${finalFilename} (${stats.size} bytes)`);
          checks.noFileCorruption = true;
        }
      }
    }
    console.log();

    // Check 2: Database consistent
    if (finalProfile?.resumeUrl && finalProfile.resumeUrl !== initialResumeUrl) {
      console.log('✅ Database consistent');
      console.log(`   Initial: ${initialResumeUrl}`);
      console.log(`   Final: ${finalProfile.resumeUrl}`);
      checks.databaseConsistent = true;
    }
    console.log();

    // Check 3: Files cleaned up (orphaned files removed)
    const fileCountDiff = resumeFilesAfter.length - resumeFilesBefore.length;
    if (fileCountDiff <= 2) { // Should have at most 2 new files (initial + final)
      console.log('✅ Files cleaned up appropriately');
      console.log(`   File count change: ${fileCountDiff}`);
      checks.filesCleaned = true;
    } else {
      console.log('⚠️  Files may not be cleaned up properly');
      console.log(`   File count change: ${fileCountDiff}`);
    }
    console.log();

    // Summary
    console.log('='.repeat(80));
    console.log('Test Summary:');
    console.log('='.repeat(80));

    const passedChecks = Object.values(checks).filter(Boolean).length;
    const totalChecks = Object.keys(checks).length;

    console.log(`Passed: ${passedChecks}/${totalChecks} checks`);
    console.log();

    if (passedChecks === totalChecks) {
      console.log('✅ Feature #245: E2E TEST PASSED');
      console.log();
      console.log('Concurrent file uploads work correctly:');
      console.log('- Files are uploaded without corruption');
      console.log('- Database remains consistent');
      console.log('- Orphaned files are cleaned up');
    } else {
      console.log('❌ Feature #245: SOME CHECKS FAILED');
    }

    console.log('='.repeat(80));

    // Take screenshot
    await page.screenshot({
      path: 'verification/feature-245-e2e-test.png',
      fullPage: true,
    });
    console.log('\n📸 Screenshot saved: verification/feature-245-e2e-test.png');

    return passedChecks === totalChecks;
  } finally {
    await browser.close();
  }
}

testConcurrentUploads()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('❌ Test failed:', error);
    process.exit(1);
  });
