/**
 * Feature #244 Regression Test: Cohort Capacity Race Condition
 *
 * This test simulates two students applying to a cohort simultaneously
 * to verify that capacity is never exceeded.
 */

const BASE_URL = 'http://localhost:3000';
const ADMIN_EMAIL = 'admin@nexgeen.com';
const ADMIN_PASSWORD = 'admin123';

interface Cohort {
  id: number;
  name: string;
  capacity: number;
  currentEnrollment: number;
}

interface Application {
  id: number;
  status: 'pending' | 'accepted' | 'waitlisted' | 'rejected';
}

/**
 * Simulate two students applying simultaneously to a cohort with capacity 1
 */
async function testCohortCapacityRaceCondition() {
  console.log('🧪 Feature #244 Regression Test: Cohort Capacity Race Condition');
  console.log('=' .repeat(70));

  let adminToken: string | null = null;
  let testCohortId: number | null = null;

  try {
    // Step 1: Admin login
    console.log('\n📝 Step 1: Admin login...');
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      }),
    });

    if (!loginResponse.ok) {
      throw new Error('Admin login failed');
    }

    const loginData = await loginResponse.json();
    adminToken = loginData.token;
    console.log('✅ Admin logged in successfully');

    // Step 2: Create a test cohort with capacity 1
    console.log('\n📝 Step 2: Creating test cohort with capacity 1...');

    // First, we need to get or create a program
    const programsResponse = await fetch(`${BASE_URL}/api/admin/programs`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (!programsResponse.ok) {
      throw new Error('Failed to fetch programs');
    }

    const programs = await programsResponse.json();
    const testProgram = programs[0];

    if (!testProgram) {
      throw new Error('No programs found. Please create a program first.');
    }

    console.log(`✅ Using program: ${testProgram.name} (ID: ${testProgram.id})`);

    // Create cohort with capacity 1
    const cohortResponse = await fetch(`${BASE_URL}/api/admin/cohorts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        programId: testProgram.id,
        name: `Race Condition Test Cohort - ${Date.now()}`,
        capacity: 1,
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        instructor: 'Test Instructor',
        schedule: 'Weekdays 9-5',
      }),
    });

    if (!cohortResponse.ok) {
      const error = await cohortResponse.text();
      throw new Error(`Failed to create cohort: ${error}`);
    }

    const cohort = await cohortResponse.json() as Cohort;
    testCohortId = cohort.id;
    console.log(`✅ Created cohort with capacity 1 (ID: ${cohort.id})`);

    // Step 3: Create two test student accounts
    console.log('\n📝 Step 3: Creating two test student accounts...');

    const student1Response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `race-test-student1-${Date.now()}@example.com`,
        password: 'password123',
        name: 'Race Test Student 1',
      }),
    });

    const student2Response = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `race-test-student2-${Date.now()}@example.com`,
        password: 'password123',
        name: 'Race Test Student 2',
      }),
    });

    if (!student1Response.ok || !student2Response.ok) {
      throw new Error('Failed to create student accounts');
    }

    const student1Data = await student1Response.json();
    const student2Data = await student2Response.json();

    const student1Token = student1Data.token;
    const student2Token = student2Data.token;

    console.log('✅ Created two test student accounts');

    // Step 4: Apply simultaneously - simulate race condition
    console.log('\n📝 Step 4: Simultaneous applications (race condition)...');
    console.log('   Both students will apply to the cohort at the same time...');

    const startTime = Date.now();

    // Use Promise.all to execute both requests simultaneously
    const [application1, application2] = await Promise.all([
      fetch(`${BASE_URL}/api/cohorts/${testCohortId}/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${student1Token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          statement: 'I want to join this cohort',
        }),
      }),
      fetch(`${BASE_URL}/api/cohorts/${testCohortId}/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${student2Token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          statement: 'I also want to join this cohort',
        }),
      }),
    ]);

    const endTime = Date.now();
    const duration = endTime - startTime;

    console.log(`⏱️  Both requests completed in ${duration}ms`);

    if (!application1.ok || !application2.ok) {
      throw new Error('One or both applications failed');
    }

    const app1Data = await application1.json() as Application;
    const app2Data = await application2.json() as Application;

    console.log(`\n📊 Application Results:`);
    console.log(`   Student 1: ${app1Data.status}`);
    console.log(`   Student 2: ${app2Data.status}`);

    // Step 5: Verify the results
    console.log('\n📝 Step 5: Verifying results...');

    // Check that capacity was never exceeded
    const cohortCheckResponse = await fetch(`${BASE_URL}/api/admin/cohorts/${testCohortId}`, {
      headers: {
        'Authorization': `Bearer ${adminToken}`,
      },
    });

    if (!cohortCheckResponse.ok) {
      throw new Error('Failed to check cohort status');
    }

    const cohortCheck = await cohortCheckResponse.json() as Cohort;

    console.log(`\n📊 Final Cohort Status:`);
    console.log(`   Capacity: ${cohortCheck.capacity}`);
    console.log(`   Current Enrollment: ${cohortCheck.currentEnrollment}`);

    // Verification checks
    const checks = {
      capacityNotExceeded: cohortCheck.currentEnrollment <= cohortCheck.capacity,
      atLeastOneAccepted: app1Data.status === 'accepted' || app2Data.status === 'accepted',
      onlyOneAccepted: (app1Data.status === 'accepted' ? 1 : 0) + (app2Data.status === 'accepted' ? 1 : 0) === 1,
      oneWaitlistedOrRejected: app1Data.status === 'waitlisted' || app1Data.status === 'rejected' ||
                               app2Data.status === 'waitlisted' || app2Data.status === 'rejected',
    };

    console.log('\n✅ Verification Results:');
    console.log(`   ${checks.capacityNotExceeded ? '✅' : '❌'} Capacity not exceeded: ${cohortCheck.currentEnrollment} <= ${cohortCheck.capacity}`);
    console.log(`   ${checks.atLeastOneAccepted ? '✅' : '❌'} At least one student accepted`);
    console.log(`   ${checks.onlyOneAccepted ? '✅' : '❌'} Only one student accepted (capacity=1)`);
    console.log(`   ${checks.oneWaitlistedOrRejected ? '✅' : '❌'} Other student waitlisted or rejected`);

    // Overall result
    const allChecksPassed = Object.values(checks).every(check => check === true);

    if (allChecksPassed) {
      console.log('\n🎉 SUCCESS: All checks passed! Race condition handled correctly.');
      console.log('   Feature #244 is working as expected.');
    } else {
      console.log('\n❌ FAILURE: Some checks failed! Race condition not handled correctly.');
      console.log('   Feature #244 has regressed.');
    }

    return {
      success: allChecksPassed,
      cohort: cohortCheck,
      applications: [app1Data, app2Data],
      checks,
    };

  } catch (error) {
    console.error('\n❌ Test failed with error:', error);
    throw error;
  } finally {
    // Cleanup: Delete test cohort
    if (testCohortId && adminToken) {
      console.log('\n🧹 Cleaning up test cohort...');
      try {
        await fetch(`${BASE_URL}/api/admin/cohorts/${testCohortId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${adminToken}`,
          },
        });
        console.log('✅ Test cohort deleted');
      } catch (error) {
        console.error('⚠️  Failed to delete test cohort:', error);
      }
    }
  }
}

// Run the test
testCohortCapacityRaceCondition()
  .then((result) => {
    console.log('\n' + '='.repeat(70));
    console.log('FINAL RESULT:', result.success ? '✅ PASS' : '❌ FAIL');
    console.log('='.repeat(70));
    process.exit(result.success ? 0 : 1);
  })
  .catch((error) => {
    console.error('\nFatal error:', error);
    process.exit(1);
  });
