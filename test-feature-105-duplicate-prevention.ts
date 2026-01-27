/**
 * Feature #105: Duplicate Resource Prevention
 *
 * This script tests:
 * 1. Duplicate program prevention (already implemented)
 * 2. Duplicate course prevention (newly implemented)
 * 3. Proper HTTP 409 Conflict responses
 * 4. Idempotency for resubmissions
 */

const BASE_URL = 'http://localhost:3000';

interface TestResult {
  name: string;
  passed: boolean;
  details: string;
  statusCode?: number;
}

const results: TestResult[] = [];

// Test admin credentials
const ADMIN_CREDENTIALS = {
  email: 'admin@nexgeen.com',
  password: 'admin123'
};

let adminSessionCookie = '';
let testProgramId = '';
let testCourseId = '';

/**
 * Helper: Login as admin and get session cookie
 */
async function loginAsAdmin(): Promise<boolean> {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ADMIN_CREDENTIALS)
    });

    if (response.ok) {
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        adminSessionCookie = setCookie.split(';')[0]; // Extract session=xxx part
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error('Login failed:', error);
    return false;
  }
}

/**
 * Test 1: Create a program with unique title
 */
async function test1_CreateProgram(): Promise<void> {
  console.log('\n=== Test 1: Create program with unique title ===');

  const uniqueTitle = `Test Program 105_${Date.now()}`;

  try {
    const response = await fetch(`${BASE_URL}/api/programs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminSessionCookie
      },
      body: JSON.stringify({
        title: uniqueTitle,
        description: 'Test program for duplicate prevention',
        type: 'self_paced',
        selfPacedPrice: '99',
        instructorLedPrice: '199',
        isPublished: false
      })
    });

    const data = await response.json();

    if (response.status === 201 && data.id) {
      testProgramId = data.id;
      results.push({
        name: 'Test 1: Create program with unique title',
        passed: true,
        details: `Program created successfully with ID: ${data.id}`,
        statusCode: 201
      });
      console.log('✅ PASS: Program created successfully');
    } else {
      results.push({
        name: 'Test 1: Create program with unique title',
        passed: false,
        details: `Failed to create program: ${JSON.stringify(data)}`,
        statusCode: response.status
      });
      console.log('❌ FAIL: Could not create program');
    }
  } catch (error) {
    results.push({
      name: 'Test 1: Create program with unique title',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 2: Try to create duplicate program (same title + type)
 * Should return 409 Conflict
 */
async function test2_DuplicateProgramConflict(): Promise<void> {
  console.log('\n=== Test 2: Create duplicate program (should fail with 409) ===');

  if (!testProgramId) {
    console.log('⚠️  SKIP: No test program available');
    return;
  }

  // Get the original program details to duplicate
  try {
    const getResponse = await fetch(`${BASE_URL}/api/programs/${testProgramId}`);
    const originalProgram = await getResponse.json();

    // Try to create duplicate with same title and type
    const response = await fetch(`${BASE_URL}/api/programs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminSessionCookie
      },
      body: JSON.stringify({
        title: originalProgram.title,
        description: 'Duplicate test',
        type: originalProgram.type,
        selfPacedPrice: '99',
        instructorLedPrice: '199'
      })
    });

    const data = await response.json();

    // Should return 409 Conflict or 200 (idempotent if within 5 minutes)
    if (response.status === 409) {
      results.push({
        name: 'Test 2: Duplicate program returns 409 Conflict',
        passed: true,
        details: `Correctly rejected duplicate with error: ${data.error}`,
        statusCode: 409
      });
      console.log('✅ PASS: Duplicate correctly rejected with 409 Conflict');
    } else if (response.status === 200) {
      results.push({
        name: 'Test 2: Duplicate program returns 409 Conflict',
        passed: true,
        details: `Idempotent response returned (200 OK with existing program)`,
        statusCode: 200
      });
      console.log('✅ PASS: Idempotent response (duplicate request detected)');
    } else {
      results.push({
        name: 'Test 2: Duplicate program returns 409 Conflict',
        passed: false,
        details: `Unexpected status ${response.status}: ${JSON.stringify(data)}`,
        statusCode: response.status
      });
      console.log('❌ FAIL: Did not return 409 Conflict or 200 OK');
    }
  } catch (error) {
    results.push({
      name: 'Test 2: Duplicate program returns 409 Conflict',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 3: Submit form again immediately (idempotency test)
 * Should return 200 OK with existing program
 */
async function test3_IdempotentResubmission(): Promise<void> {
  console.log('\n=== Test 3: Immediate resubmission (idempotency) ===');

  if (!testProgramId) {
    console.log('⚠️  SKIP: No test program available');
    return;
  }

  // Get the original program details
  try {
    const getResponse = await fetch(`${BASE_URL}/api/programs/${testProgramId}`);
    const originalProgram = await getResponse.json();

    // Submit same request again
    const response = await fetch(`${BASE_URL}/api/programs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminSessionCookie
      },
      body: JSON.stringify({
        title: originalProgram.title,
        description: originalProgram.description,
        type: originalProgram.type,
        selfPacedPrice: originalProgram.selfPacedPrice,
        instructorLedPrice: originalProgram.instructorLedPrice
      })
    });

    const data = await response.json();

    // Should return 200 OK with existing program (idempotent)
    if (response.status === 200 && data.id === testProgramId) {
      results.push({
        name: 'Test 3: Idempotent resubmission returns existing program',
        passed: true,
        details: `Returned existing program with same ID: ${data.id}`,
        statusCode: 200
      });
      console.log('✅ PASS: Idempotent response returned');
    } else if (response.status === 409) {
      results.push({
        name: 'Test 3: Idempotent resubmission returns existing program',
        passed: true,
        details: `Returned 409 Conflict (also acceptable for duplicates)`,
        statusCode: 409
      });
      console.log('✅ PASS: 409 Conflict returned (acceptable)');
    } else {
      results.push({
        name: 'Test 3: Idempotent resubmission returns existing program',
        passed: false,
        details: `Unexpected response: ${JSON.stringify(data)}`,
        statusCode: response.status
      });
      console.log('❌ FAIL: Did not return existing program');
    }
  } catch (error) {
    results.push({
      name: 'Test 3: Idempotent resubmission returns existing program',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 4: Create course with unique title
 */
async function test4_CreateCourse(): Promise<void> {
  console.log('\n=== Test 4: Create course with unique title ===');

  if (!testProgramId) {
    console.log('⚠️  SKIP: No test program available');
    return;
  }

  const uniqueTitle = `Test Course 105_${Date.now()}`;

  try {
    const response = await fetch(`${BASE_URL}/api/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminSessionCookie
      },
      body: JSON.stringify({
        programId: testProgramId,
        title: uniqueTitle,
        description: 'Test course for duplicate prevention',
        durationMinutes: 60
      })
    });

    const data = await response.json();

    if (response.status === 201 && data.id) {
      testCourseId = data.id;
      results.push({
        name: 'Test 4: Create course with unique title',
        passed: true,
        details: `Course created successfully with ID: ${data.id}`,
        statusCode: 201
      });
      console.log('✅ PASS: Course created successfully');
    } else {
      results.push({
        name: 'Test 4: Create course with unique title',
        passed: false,
        details: `Failed to create course: ${JSON.stringify(data)}`,
        statusCode: response.status
      });
      console.log('❌ FAIL: Could not create course');
    }
  } catch (error) {
    results.push({
      name: 'Test 4: Create course with unique title',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 5: Try to create duplicate course (same title in same program)
 * Should return 409 Conflict
 */
async function test5_DuplicateCourseConflict(): Promise<void> {
  console.log('\n=== Test 5: Create duplicate course (should fail with 409) ===');

  if (!testProgramId || !testCourseId) {
    console.log('⚠️  SKIP: No test program/course available');
    return;
  }

  // Get the original course details
  try {
    const getResponse = await fetch(`${BASE_URL}/api/courses?programId=${testProgramId}`);
    const courses = await getResponse.json();
    const originalCourse = courses.find((c: any) => c.id === testCourseId);

    if (!originalCourse) {
      console.log('⚠️  SKIP: Could not find original course');
      return;
    }

    // Try to create duplicate with same title
    const response = await fetch(`${BASE_URL}/api/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminSessionCookie
      },
      body: JSON.stringify({
        programId: testProgramId,
        title: originalCourse.title,
        description: 'Duplicate test',
        durationMinutes: 60
      })
    });

    const data = await response.json();

    // Should return 409 Conflict or 200 (idempotent if within 5 minutes)
    if (response.status === 409) {
      results.push({
        name: 'Test 5: Duplicate course returns 409 Conflict',
        passed: true,
        details: `Correctly rejected duplicate with error: ${data.error}`,
        statusCode: 409
      });
      console.log('✅ PASS: Duplicate correctly rejected with 409 Conflict');
    } else if (response.status === 200) {
      results.push({
        name: 'Test 5: Duplicate course returns 409 Conflict',
        passed: true,
        details: `Idempotent response returned (200 OK with existing course)`,
        statusCode: 200
      });
      console.log('✅ PASS: Idempotent response (duplicate request detected)');
    } else {
      results.push({
        name: 'Test 5: Duplicate course returns 409 Conflict',
        passed: false,
        details: `Unexpected status ${response.status}: ${JSON.stringify(data)}`,
        statusCode: response.status
      });
      console.log('❌ FAIL: Did not return 409 Conflict or 200 OK');
    }
  } catch (error) {
    results.push({
      name: 'Test 5: Duplicate course returns 409 Conflict',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 6: Submit course form again immediately (idempotency test)
 * Should return 200 OK with existing course
 */
async function test6_CourseIdempotentResubmission(): Promise<void> {
  console.log('\n=== Test 6: Immediate course resubmission (idempotency) ===');

  if (!testProgramId || !testCourseId) {
    console.log('⚠️  SKIP: No test program/course available');
    return;
  }

  // Get the original course details
  try {
    const getResponse = await fetch(`${BASE_URL}/api/courses?programId=${testProgramId}`);
    const courses = await getResponse.json();
    const originalCourse = courses.find((c: any) => c.id === testCourseId);

    if (!originalCourse) {
      console.log('⚠️  SKIP: Could not find original course');
      return;
    }

    // Submit same request again
    const response = await fetch(`${BASE_URL}/api/courses`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': adminSessionCookie
      },
      body: JSON.stringify({
        programId: testProgramId,
        title: originalCourse.title,
        description: originalCourse.description,
        durationMinutes: originalCourse.durationMinutes
      })
    });

    const data = await response.json();

    // Should return 200 OK with existing course (idempotent)
    if (response.status === 200 && data.id === testCourseId) {
      results.push({
        name: 'Test 6: Course idempotent resubmission',
        passed: true,
        details: `Returned existing course with same ID: ${data.id}`,
        statusCode: 200
      });
      console.log('✅ PASS: Idempotent response returned');
    } else if (response.status === 409) {
      results.push({
        name: 'Test 6: Course idempotent resubmission',
        passed: true,
        details: `Returned 409 Conflict (also acceptable for duplicates)`,
        statusCode: 409
      });
      console.log('✅ PASS: 409 Conflict returned (acceptable)');
    } else {
      results.push({
        name: 'Test 6: Course idempotent resubmission',
        passed: false,
        details: `Unexpected response: ${JSON.stringify(data)}`,
        statusCode: response.status
      });
      console.log('❌ FAIL: Did not return existing course');
    }
  } catch (error) {
    results.push({
      name: 'Test 6: Course idempotent resubmission',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 7: Verify only one program created (count check)
 */
async function test7_VerifySingleProgramCreated(): Promise<void> {
  console.log('\n=== Test 7: Verify only one program created ===');

  if (!testProgramId) {
    console.log('⚠️  SKIP: No test program available');
    return;
  }

  try {
    const getResponse = await fetch(`${BASE_URL}/api/programs/${testProgramId}`);
    const originalProgram = await getResponse.json();

    // Count programs with same title
    const allResponse = await fetch(`${BASE_URL}/api/programs`);
    const allPrograms = await allResponse.json();

    const matchingPrograms = allPrograms.filter(
      (p: any) => p.title === originalProgram.title && p.type === originalProgram.type
    );

    if (matchingPrograms.length === 1) {
      results.push({
        name: 'Test 7: Only one program created',
        passed: true,
        details: `Found exactly 1 program with title "${originalProgram.title}"`
      });
      console.log('✅ PASS: Only one program exists');
    } else {
      results.push({
        name: 'Test 7: Only one program created',
        passed: false,
        details: `Found ${matchingPrograms.length} programs with same title (expected 1)`
      });
      console.log('❌ FAIL: Multiple programs found with same title');
    }
  } catch (error) {
    results.push({
      name: 'Test 7: Only one program created',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Test 8: Verify only one course created (count check)
 */
async function test8_VerifySingleCourseCreated(): Promise<void> {
  console.log('\n=== Test 8: Verify only one course created ===');

  if (!testProgramId || !testCourseId) {
    console.log('⚠️  SKIP: No test program/course available');
    return;
  }

  try {
    // Get courses for this program
    const response = await fetch(`${BASE_URL}/api/courses?programId=${testProgramId}`);
    const courses = await response.json();

    const originalCourse = courses.find((c: any) => c.id === testCourseId);
    if (!originalCourse) {
      console.log('⚠️  SKIP: Could not find original course');
      return;
    }

    // Count courses with same title
    const matchingCourses = courses.filter(
      (c: any) => c.title === originalCourse.title
    );

    if (matchingCourses.length === 1) {
      results.push({
        name: 'Test 8: Only one course created',
        passed: true,
        details: `Found exactly 1 course with title "${originalCourse.title}"`
      });
      console.log('✅ PASS: Only one course exists');
    } else {
      results.push({
        name: 'Test 8: Only one course created',
        passed: false,
        details: `Found ${matchingCourses.length} courses with same title (expected 1)`
      });
      console.log('❌ FAIL: Multiple courses found with same title');
    }
  } catch (error) {
    results.push({
      name: 'Test 8: Only one course created',
      passed: false,
      details: `Exception: ${error}`
    });
    console.log('❌ FAIL: Exception during test');
  }
}

/**
 * Cleanup: Delete test data
 */
async function cleanup(): Promise<void> {
  console.log('\n=== Cleanup: Deleting test data ===');

  if (testProgramId) {
    try {
      await fetch(`${BASE_URL}/api/programs/${testProgramId}`, {
        method: 'DELETE',
        headers: { 'Cookie': adminSessionCookie }
      });
      console.log('✅ Test program deleted');
    } catch (error) {
      console.log('⚠️  Could not delete test program');
    }
  }
}

/**
 * Main test runner
 */
async function runTests(): Promise<void> {
  console.log('========================================================');
  console.log('Feature #105: Duplicate Resource Prevention');
  console.log('========================================================');

  // Login as admin
  console.log('\n=== Login as admin ===');
  const loggedIn = await loginAsAdmin();
  if (!loggedIn) {
    console.log('❌ FAIL: Could not login as admin');
    console.log('Please ensure admin@nexgeen.com exists with password "admin123"');
    return;
  }
  console.log('✅ Logged in as admin');

  // Run tests
  await test1_CreateProgram();
  await test2_DuplicateProgramConflict();
  await test3_IdempotentResubmission();
  await test4_CreateCourse();
  await test5_DuplicateCourseConflict();
  await test6_CourseIdempotentResubmission();
  await test7_VerifySingleProgramCreated();
  await test8_VerifySingleCourseCreated();

  // Cleanup
  await cleanup();

  // Print summary
  console.log('\n========================================================');
  console.log('Test Summary');
  console.log('========================================================');

  const passed = results.filter(r => r.passed).length;
  const total = results.length;

  results.forEach((result, index) => {
    console.log(`\n${index + 1}. ${result.name}`);
    console.log(`   Status: ${result.passed ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`   Details: ${result.details}`);
    if (result.statusCode) {
      console.log(`   HTTP Status: ${result.statusCode}`);
    }
  });

  console.log(`\n========================================================`);
  console.log(`Total: ${passed}/${total} tests passed`);
  console.log(`Pass Rate: ${((passed / total) * 100).toFixed(1)}%`);
  console.log('========================================================');

  if (passed === total) {
    console.log('\n🎉 All tests passed! Feature #105 is working correctly.');
  } else {
    console.log('\n⚠️  Some tests failed. Please review the implementation.');
  }
}

// Run the tests
runTests().catch(console.error);
