/**
 * Feature #105: Duplicate Resource Prevention - Simple Test
 *
 * This script tests duplicate prevention for courses using existing program
 */

const BASE_URL = 'http://localhost:3000';

// Use one of the existing test programs
const TEST_PROGRAM_ID = 'fad67e15-80c8-42ad-bd7a-df53912597bb'; // Feature 92 Test Program

async function testCourseDuplicatePrevention() {
  console.log('========================================================');
  console.log('Feature #105: Duplicate Course Prevention Test');
  console.log('========================================================\n');

  const uniqueTitle = `Test Course 105_${Date.now()}`;
  let courseId = '';

  // Step 1: Create a course with unique title
  console.log('Step 1: Creating course with unique title...');
  const createResponse = await fetch(`${BASE_URL}/api/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      programId: TEST_PROGRAM_ID,
      title: uniqueTitle,
      description: 'Test course for duplicate prevention',
      durationMinutes: 60
    })
  });

  if (createResponse.status === 201) {
    const course = await createResponse.json();
    courseId = course.id;
    console.log(`✅ PASS: Course created with ID: ${courseId}\n`);
  } else {
    console.log(`❌ FAIL: Could not create course (${createResponse.status})`);
    return;
  }

  // Step 2: Try to create duplicate course immediately (should be idempotent)
  console.log('Step 2: Trying to create duplicate immediately...');
  const duplicateResponse1 = await fetch(`${BASE_URL}/api/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      programId: TEST_PROGRAM_ID,
      title: uniqueTitle,
      description: 'Test course for duplicate prevention',
      durationMinutes: 60
    })
  });

  if (duplicateResponse1.status === 200) {
    const existing = await duplicateResponse1.json();
    if (existing.id === courseId) {
      console.log('✅ PASS: Idempotent response returned same course ID\n');
    } else {
      console.log('❌ FAIL: Returned different course ID\n');
    }
  } else if (duplicateResponse1.status === 409) {
    const error = await duplicateResponse1.json();
    console.log(`✅ PASS: Conflict error: ${error.error}\n`);
  } else {
    console.log(`❌ FAIL: Unexpected status ${duplicateResponse1.status}\n`);
  }

  // Step 3: Try to create duplicate with same title (should fail with 409)
  console.log('Step 3: Trying to create another course with same title...');
  const duplicateResponse2 = await fetch(`${BASE_URL}/api/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      programId: TEST_PROGRAM_ID,
      title: uniqueTitle,
      description: 'Different description',
      durationMinutes: 90
    })
  });

  if (duplicateResponse2.status === 409) {
    const error = await duplicateResponse2.json();
    console.log(`✅ PASS: Conflict error: ${error.error}\n`);
  } else if (duplicateResponse2.status === 200) {
    const existing = await duplicateResponse2.json();
    if (existing.id === courseId) {
      console.log('✅ PASS: Idempotent response (still within 5 min window)\n');
    } else {
      console.log('❌ FAIL: Created duplicate course\n');
    }
  } else {
    console.log(`❌ FAIL: Expected 409 Conflict, got ${duplicateResponse2.status}\n`);
  }

  // Step 4: Verify only one course exists with this title
  console.log('Step 4: Verifying only one course exists...');
  const coursesResponse = await fetch(`${BASE_URL}/api/courses?programId=${TEST_PROGRAM_ID}`);
  const courses = await coursesResponse.json();
  const matchingCourses = courses.filter((c: any) => c.title === uniqueTitle);

  if (matchingCourses.length === 1) {
    console.log('✅ PASS: Exactly 1 course found with this title\n');
  } else {
    console.log(`❌ FAIL: Found ${matchingCourses.length} courses (expected 1)\n`);
  }

  // Step 5: Create another course with different title (should succeed)
  console.log('Step 5: Creating course with different title...');
  const differentTitle = `Test Course 105_DIFFERENT_${Date.now()}`;
  const differentResponse = await fetch(`${BASE_URL}/api/courses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      programId: TEST_PROGRAM_ID,
      title: differentTitle,
      description: 'Different title',
      durationMinutes: 45
    })
  });

  if (differentResponse.status === 201) {
    console.log('✅ PASS: Course with different title created successfully\n');
  } else {
    console.log('❌ FAIL: Could not create course with different title\n');
  }

  console.log('========================================================');
  console.log('Test Complete!');
  console.log('========================================================');
}

testCourseDuplicatePrevention().catch(console.error);
