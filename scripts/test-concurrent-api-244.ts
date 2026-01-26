/**
 * Test Feature #244: Concurrent applications via API
 *
 * This script tests the race condition by making simultaneous HTTP requests
 * to the applications API endpoint. This simulates real browser behavior.
 */

const COHORT_ID = '4c24d374-3ec4-4777-9227-cd8db6ba1bf4';
const BASE_URL = 'http://localhost:3000';

// We need to get session tokens first by logging in
async function loginAndGetToken(email: string, password: string): Promise<string> {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error(`Login failed for ${email}: ${response.statusText}`);
  }

  // Get session cookie
  const setCookie = response.headers.get('set-cookie');
  if (!setCookie) {
    throw new Error(`No session cookie returned for ${email}`);
  }

  // Extract session token from cookie
  const sessionMatch = setCookie.match(/session=([^;]+)/);
  if (!sessionMatch) {
    throw new Error(`Could not extract session token for ${email}`);
  }

  return sessionMatch[1];
}

async function applyToCohort(sessionToken: string, cohortId: string): Promise<any> {
  const response = await fetch(`${BASE_URL}/api/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `session=${sessionToken}`,
    },
    body: JSON.stringify({ cohortId }),
  });

  const data = await response.json();
  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

async function testConcurrentApplications() {
  console.log('TESTING FEATURE #244: Cohort Capacity Race Condition via API');
  console.log('='.repeat(60));
  console.log('\nTest Configuration:');
  console.log('  Cohort ID:', COHORT_ID);
  console.log('  Capacity: 1');
  console.log('  Student 1: test_student_1_244@example.com');
  console.log('  Student 2: test_student_2_244@example.com');
  console.log('\nStarting test...\n');

  try {
    // Step 1: Login both students and get session tokens
    console.log('Step 1: Logging in both students...');

    const [token1, token2] = await Promise.all([
      loginAndGetToken('test_student_1_244@example.com', 'password123'),
      loginAndGetToken('test_student_2_244@example.com', 'password123'),
    ]);

    console.log('  ✓ Student 1 logged in');
    console.log('  ✓ Student 2 logged in');

    // Step 2: Submit applications CONCURRENTLY
    console.log('\nStep 2: Submitting concurrent applications...');
    console.log('  This simulates both students clicking "Apply" at the same time');

    const startTime = Date.now();

    // Use Promise.all to send requests simultaneously
    const [result1, result2] = await Promise.all([
      applyToCohort(token1, COHORT_ID),
      applyToCohort(token2, COHORT_ID),
    ]);

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log(`  ✓ Both requests completed in ${duration}ms`);

    // Step 3: Analyze results
    console.log('\nStep 3: Analyzing results...\n');

    console.log('Student 1 Result:');
    console.log('  Status:', result1.status);
    console.log('  Success:', result1.ok);
    console.log('  Data:', JSON.stringify(result1.data, null, 2));

    console.log('\nStudent 2 Result:');
    console.log('  Status:', result2.status);
    console.log('  Success:', result2.ok);
    console.log('  Data:', JSON.stringify(result2.data, null, 2));

    // Step 4: Verification
    console.log('\n' + '='.repeat(60));
    console.log('VERIFICATION RESULTS');
    console.log('='.repeat(60));

    const checks = [];

    // Check 1: At least one application succeeded
    const check1 = result1.ok || result2.ok;
    checks.push({
      name: 'At least one application succeeded',
      passed: check1,
      details: `Student 1: ${result1.ok}, Student 2: ${result2.ok}`,
    });
    console.log(`\n✓ Check 1: ${check1 ? 'PASS' : 'FAIL'} - At least one application succeeded`);

    // Check 2: One application got pending, other got waitlisted or rejected
    const statuses = [
      result1.data?.application?.status || result1.data?.existingApplication?.status,
      result2.data?.application?.status || result2.data?.existingApplication?.status,
    ];

    const hasPending = statuses.includes('pending');
    const hasWaitlisted = statuses.includes('waitlisted') ||
                          result1.data?.waitlisted ||
                          result2.data?.waitlisted;

    const check2 = hasPending && (hasWaitlisted || !result2.ok || !result1.ok);
    checks.push({
      name: 'One pending, one waitlisted/rejected',
      passed: check2,
      details: `Statuses: ${statuses.filter(Boolean).join(', ')}`,
    });
    console.log(`✓ Check 2: ${check2 ? 'PASS' : 'FAIL'} - One pending, one waitlisted/rejected`);

    // Check 3: No duplicate applications (both should not get pending)
    const bothPending = statuses.filter(s => s === 'pending').length > 1;
    const check3 = !bothPending;
    checks.push({
      name: 'No duplicate pending applications',
      passed: check3,
      details: bothPending ? 'Both got pending - RACE CONDITION!' : 'Only one pending',
    });
    console.log(`✓ Check 3: ${check3 ? 'PASS' : 'FAIL'} - No duplicate pending applications`);

    // Summary
    const allPassed = checks.every((c) => c.passed);
    console.log('\n' + '='.repeat(60));
    console.log(`OVERALL: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    console.log('='.repeat(60));

    if (!allPassed) {
      console.log('\nFailed checks:');
      checks.filter((c) => !c.passed).forEach((c) => {
        console.log(`  ❌ ${c.name}`);
        console.log(`     ${c.details}`);
      });
    }

    return {
      success: allPassed,
      checks,
      result1,
      result2,
    };

  } catch (error) {
    console.error('\n❌ Test failed:', error);
    throw error;
  }
}

// Run test
testConcurrentApplications()
  .then((results) => {
    if (results.success) {
      console.log('\n✅ Feature #244 test PASSED');
      process.exit(0);
    } else {
      console.log('\n❌ Feature #244 test FAILED');
      process.exit(1);
    }
  })
  .catch((error) => {
    console.error('\n❌ Test execution failed:', error);
    process.exit(1);
  });
