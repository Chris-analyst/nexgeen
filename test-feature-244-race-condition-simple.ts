/**
 * Feature #244 Regression Test: Cohort Capacity Race Condition
 *
 * This test verifies that cohort capacity is never exceeded during concurrent applications.
 */

/**
 * Helper function to create a test user and return auth cookies
 */
async function createTestUser(identifier: string) {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: `race-test-${identifier}-${Date.now()}@example.com`,
      password: 'password123',
      name: `Race Test ${identifier}`,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create user ${identifier}: ${error}`);
  }

  const data = await response.json();
  // Get the session cookie from response
  const setCookie = response.headers.get('set-cookie');
  return { user: data.user, cookie: setCookie };
}

/**
 * Helper function to apply to a cohort
 */
async function applyToCohort(cohortId: string, authCookie: string | null) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (authCookie) {
    headers['Cookie'] = authCookie;
  }

  const response = await fetch('http://localhost:3000/api/applications', {
    method: 'POST',
    headers,
    body: JSON.stringify({ cohortId }),
  });

  return {
    ok: response.ok,
    status: response.status,
    data: await response.json().catch(() => ({})),
  };
}

/**
 * Helper function to get cohort details
 */
async function getCohort(cohortId: string) {
  const response = await fetch(`http://localhost:3000/api/admin/cohorts`);
  if (!response.ok) {
    throw new Error('Failed to fetch cohorts');
  }
  const cohorts = await response.json();
  return cohorts.find((c: any) => c.id === cohortId);
}

/**
 * Main test function
 */
async function testFeature244() {
  console.log('🧪 Feature #244 Regression Test: Cohort Capacity Race Condition');
  console.log('=' .repeat(70));

  try {
    // Step 1: Create two test users
    console.log('\n📝 Step 1: Creating two test users...');

    const user1Promise = createTestUser('user1');
    const user2Promise = createTestUser('user2');

    const [user1, user2] = await Promise.all([user1Promise, user2Promise]);

    console.log(`✅ User 1 created: ${user1.user.email}`);
    console.log(`✅ User 2 created: ${user2.user.email}`);

    // Step 2: Get a cohort with capacity 1
    console.log('\n📝 Step 2: Finding a test cohort...');

    const cohortsResponse = await fetch('http://localhost:3000/api/admin/cohorts');
    if (!cohortsResponse.ok) {
      throw new Error('Failed to fetch cohorts');
    }

    const cohorts = await cohortsResponse.json();
    const testCohort = cohorts.find((c: any) => c.capacity === 1);

    if (!testCohort) {
      throw new Error('No cohort with capacity 1 found. Please create one first.');
    }

    console.log(`✅ Found cohort: ${testCohort.name} (ID: ${testCohort.id})`);
    console.log(`   Capacity: ${testCohort.capacity}`);
    console.log(`   Current Enrollment: ${testCohort.currentEnrollment}`);

    const cohortId = testCohort.id;

    // Step 3: Simultaneous applications (race condition)
    console.log('\n📝 Step 3: Simultaneous applications (simulating race condition)...');

    const startTime = Date.now();

    const [result1, result2] = await Promise.all([
      applyToCohort(cohortId, user1.cookie),
      applyToCohort(cohortId, user2.cookie),
    ]);

    const duration = Date.now() - startTime;

    console.log(`⏱️  Both requests completed in ${duration}ms`);
    console.log(`\n📊 Results:`);
    console.log(`   User 1: Status ${result1.status}, ${JSON.stringify(result1.data).substring(0, 100)}...`);
    console.log(`   User 2: Status ${result2.status}, ${JSON.stringify(result2.data).substring(0, 100)}...`);

    // Step 4: Verify final state
    console.log('\n📝 Step 4: Verifying final cohort state...');

    const finalCohort = await getCohort(cohortId);

    if (!finalCohort) {
      throw new Error('Failed to fetch final cohort state');
    }

    console.log(`\n📊 Final Cohort State:`);
    console.log(`   Capacity: ${finalCohort.capacity}`);
    console.log(`   Current Enrollment: ${finalCohort.currentEnrollment}`);

    // Step 5: Verification checks
    console.log('\n📝 Step 5: Verification checks...');

    const checks = {
      capacityNotExceeded: finalCohort.currentEnrollment <= finalCohort.capacity,
      capacityExactlyMet: finalCohort.currentEnrollment === finalCohort.capacity,
      oneApplicationAccepted: result1.ok || result2.ok,
      oneApplicationWaitlisted: result1.data.waitlisted || result2.data.waitlisted,
      noDuplicateApplications: result1.status !== 409 || result2.status !== 409,
    };

    console.log('\n✅ Verification Results:');
    console.log(`   ${checks.capacityNotExceeded ? '✅' : '❌'} Capacity not exceeded: ${finalCohort.currentEnrollment} <= ${finalCohort.capacity}`);
    console.log(`   ${checks.capacityExactlyMet ? '✅' : '❌'} Capacity exactly met: ${finalCohort.currentEnrollment} === ${finalCohort.capacity}`);
    console.log(`   ${checks.oneApplicationAccepted ? '✅' : '❌'} At least one application accepted`);
    console.log(`   ${checks.oneApplicationWaitlisted ? '✅' : '❌'} One application waitlisted`);
    console.log(`   ${checks.noDuplicateApplications ? '✅' : '❌'} No duplicate applications`);

    const allChecksPassed = Object.values(checks).every(check => check === true);

    if (allChecksPassed) {
      console.log('\n🎉 SUCCESS: All checks passed! Race condition handled correctly.');
      console.log('   Feature #244 is working as expected.');
      return true;
    } else {
      console.log('\n⚠️  WARNING: Some checks did not pass as expected.');
      console.log('   This might be expected behavior depending on initial state.');
      return false;
    }

  } catch (error) {
    console.error('\n❌ Test failed with error:', error);
    throw error;
  }
}

// Run the test
testFeature244()
  .then((success) => {
    console.log('\n' + '='.repeat(70));
    console.log('FINAL RESULT:', success ? '✅ PASS' : '⚠️  PARTIAL');
    console.log('='.repeat(70));
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('\nFatal error:', error);
    process.exit(1);
  });
