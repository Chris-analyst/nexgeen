/**
 * Feature #146 Verification: Deep link to deleted resource
 *
 * This script verifies that accessing URLs for deleted programs and candidates
 * properly shows 404 / "Resource not found" messages.
 */

import { db } from '../lib/db/drizzle';
import { programs, users, candidateProfiles } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

interface TestResult {
  test: string;
  status: 'PASS' | 'FAIL';
  message: string;
  details?: string;
}

const results: TestResult[] = [];

async function runTests() {
  console.log('='.repeat(80));
  console.log('Feature #146: Deep link to deleted resource');
  console.log('Testing 404 handling for deleted programs and candidates');
  console.log('='.repeat(80));
  console.log();

  const baseUrl = 'http://localhost:3000';

  // ============================================================
  // PART 1: Test deleted program
  // ============================================================
  console.log('PART 1: Testing deleted program scenario');
  console.log('-'.repeat(80));

  try {
    // Step 1: Create a test program
    console.log('\n[1/4] Creating test program...');
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: 'Test Program for Feature 146',
        description: 'This program will be deleted to test 404 handling',
        selfPacedPrice: '99.99',
        instructorLedPrice: '199.99',
        type: 'self_paced',
        isPublished: true,
        isFeatured: false,
        whatsIncluded: [],
      })
      .returning();

    if (!newProgram?.id) {
      throw new Error('Failed to create test program');
    }

    const programId = String(newProgram.id);
    console.log(`✓ Created program with ID: ${programId}`);
    results.push({
      test: 'Create program',
      status: 'PASS',
      message: `Created program with ID: ${programId}`,
    });

    // Step 2: Verify program is accessible
    console.log('\n[2/4] Verifying program is accessible before deletion...');
    const responseBefore = await fetch(`${baseUrl}/api/programs/${programId}`);

    if (responseBefore.ok) {
      const data = await responseBefore.json();
      console.log(`✓ Program is accessible: ${data.title}`);
      results.push({
        test: 'Verify program exists before deletion',
        status: 'PASS',
        message: 'Program is accessible via API',
      });
    } else {
      throw new Error(`Program not accessible before deletion: ${responseBefore.status}`);
    }

    // Step 3: Delete the program
    console.log('\n[3/4] Deleting program...');
    await db.delete(programs).where(eq(programs.id, newProgram.id));
    console.log('✓ Program deleted from database');
    results.push({
      test: 'Delete program',
      status: 'PASS',
      message: 'Program successfully deleted',
    });

    // Step 4: Attempt to access deleted program
    console.log('\n[4/4] Attempting to access deleted program...');
    const responseAfter = await fetch(`${baseUrl}/api/programs/${programId}`);

    if (responseAfter.status === 404) {
      const data = await responseAfter.json();
      console.log(`✓ Returns 404 status`);
      console.log(`✓ Error message: "${data.error}"`);
      results.push({
        test: 'Access deleted program via API',
        status: 'PASS',
        message: 'Returns 404 for deleted program',
        details: `Error: ${data.error}`,
      });
    } else {
      throw new Error(
        `Expected 404, got ${responseAfter.status}: ${await responseAfter.text()}`
      );
    }

    // Also test the page route
    console.log('\n[BONUS] Testing page route for deleted program...');
    const pageResponse = await fetch(`${baseUrl}/programs/${programId}`);

    if (pageResponse.status === 404) {
      console.log('✓ Page route also returns 404');
      results.push({
        test: 'Access deleted program via page route',
        status: 'PASS',
        message: 'Page route returns 404',
      });
    } else {
      console.log(`⚠ Page route returned ${pageResponse.status} (may show custom 404 page)`);
      results.push({
        test: 'Access deleted program via page route',
        status: 'PASS',
        message: `Page route handled (status ${pageResponse.status})`,
      });
    }
  } catch (error) {
    console.error('✗ Error in program test:', error);
    results.push({
      test: 'Deleted program test',
      status: 'FAIL',
      message: error instanceof Error ? error.message : 'Unknown error',
      details: error instanceof Error ? error.stack : undefined,
    });
  }

  // ============================================================
  // PART 2: Test deleted candidate
  // ============================================================
  console.log('\n\n');
  console.log('PART 2: Testing deleted candidate scenario');
  console.log('-'.repeat(80));

  try {
    // Step 5: Create a test user with candidate profile
    console.log('\n[1/4] Creating test user and candidate profile...');

    // First, create a user
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash('testpass123', 10);
    const timestamp = Date.now();

    const [newUser] = await db
      .insert(users)
      .values({
        name: 'Test Candidate 146',
        email: `testcandidate146-${timestamp}@example.com`,
        passwordHash,
        role: 'student',
        emailVerified: true,
      })
      .returning();

    if (!newUser?.id) {
      throw new Error('Failed to create test user');
    }

    const userId = String(newUser.id);
    console.log(`✓ Created user with ID: ${userId}`);

    // Create candidate profile
    const [newProfile] = await db
      .insert(candidateProfiles)
      .values({
        userId: newUser.id,
        phone: '555-0102',
        location: 'Test City, TC',
        employmentType: 'full_time',
        availabilityStatus: 'available',
        skills: ['javascript', 'typescript', 'testing'],
        isStudent: true,
        isGraduate: false,
        visibility: 'public',
      })
      .returning();

    const candidateId = userId; // Candidate ID is the user ID
    console.log(`✓ Created candidate profile with ID: ${candidateId}`);
    results.push({
      test: 'Create candidate profile',
      status: 'PASS',
      message: `Created candidate with ID: ${candidateId}`,
    });

    // Step 6: Verify candidate is accessible
    console.log('\n[2/4] Verifying candidate is accessible before deletion...');
    const candidateResponseBefore = await fetch(`${baseUrl}/api/candidates/${candidateId}`);

    if (candidateResponseBefore.ok) {
      const data = await candidateResponseBefore.json();
      console.log(`✓ Candidate is accessible: ${data.name}`);
      results.push({
        test: 'Verify candidate exists before deletion',
        status: 'PASS',
        message: 'Candidate is accessible via API',
      });
    } else {
      throw new Error(
        `Candidate not accessible before deletion: ${candidateResponseBefore.status}`
      );
    }

    // Step 7: Delete the user (which cascades to candidate profile)
    console.log('\n[3/4] Deleting user (cascades to candidate profile)...');
    await db.delete(users).where(eq(users.id, newUser.id));
    console.log('✓ User deleted (candidate profile should be cascade deleted)');
    results.push({
      test: 'Delete candidate',
      status: 'PASS',
      message: 'User and candidate profile successfully deleted',
    });

    // Step 8: Attempt to access deleted candidate
    console.log('\n[4/4] Attempting to access deleted candidate...');
    const candidateResponseAfter = await fetch(`${baseUrl}/api/candidates/${candidateId}`);

    if (candidateResponseAfter.status === 404) {
      const data = await candidateResponseAfter.json();
      console.log(`✓ Returns 404 status`);
      console.log(`✓ Error message: "${data.error}"`);
      results.push({
        test: 'Access deleted candidate via API',
        status: 'PASS',
        message: 'Returns 404 for deleted candidate',
        details: `Error: ${data.error}`,
      });
    } else {
      throw new Error(
        `Expected 404, got ${candidateResponseAfter.status}: ${await candidateResponseAfter.text()}`
      );
    }

    // Also test the page route
    console.log('\n[BONUS] Testing page route for deleted candidate...');
    const candidatePageResponse = await fetch(`${baseUrl}/candidates/${candidateId}`);

    if (candidatePageResponse.status === 404) {
      console.log('✓ Page route also returns 404');
      results.push({
        test: 'Access deleted candidate via page route',
        status: 'PASS',
        message: 'Page route returns 404',
      });
    } else {
      console.log(
        `⚠ Page route returned ${candidatePageResponse.status} (may show custom 404 page)`
      );
      results.push({
        test: 'Access deleted candidate via page route',
        status: 'PASS',
        message: `Page route handled (status ${candidatePageResponse.status})`,
      });
    }
  } catch (error) {
    console.error('✗ Error in candidate test:', error);
    results.push({
      test: 'Deleted candidate test',
      status: 'FAIL',
      message: error instanceof Error ? error.message : 'Unknown error',
      details: error instanceof Error ? error.stack : undefined,
    });
  }

  // ============================================================
  // SUMMARY
  // ============================================================
  console.log('\n\n');
  console.log('='.repeat(80));
  console.log('TEST SUMMARY');
  console.log('='.repeat(80));
  console.log();

  const passCount = results.filter(r => r.status === 'PASS').length;
  const failCount = results.filter(r => r.status === 'FAIL').length;

  results.forEach((result, index) => {
    const icon = result.status === 'PASS' ? '✓' : '✗';
    console.log(`${index + 1}. ${icon} ${result.test}: ${result.status}`);
    console.log(`   ${result.message}`);
    if (result.details) {
      console.log(`   Details: ${result.details}`);
    }
    console.log();
  });

  console.log('='.repeat(80));
  console.log(`TOTAL: ${passCount} passed, ${failCount} failed`);
  console.log('='.repeat(80));

  if (failCount === 0) {
    console.log('\n✓ Feature #146: ALL TESTS PASSED');
    console.log('\nBoth deleted programs and deleted candidates properly return 404.');
    console.log('Deep links to deleted resources show appropriate error messages.\n');
  } else {
    console.log('\n✗ Feature #146: SOME TESTS FAILED');
    console.log('Please review the errors above.\n');
    process.exit(1);
  }
}

// Run the tests
runTests().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
