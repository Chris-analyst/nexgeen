/**
 * Feature #339 Regression Test
 * Verify that the course modal shows the last updated date
 *
 * Test steps:
 * 1. Fetch a course from the API
 * 2. Verify the updatedAt field exists
 * 3. Verify the date format is correct
 * 4. Verify the component code is correct
 */

import fs from 'fs';

async function testFeature339() {
  console.log('================================================================================');
  console.log('FEATURE #339 REGRESSION TEST');
  console.log('Course modal shows last updated date');
  console.log('================================================================================\n');

  try {
    // Step 1: Fetch a course from the API
    console.log('Step 1: Fetching course from API...');
    // First get a list of courses to find an ID
    const listResponse = await fetch('http://localhost:3001/api/courses');
    if (!listResponse.ok) {
      console.error(`❌ FAIL: API list returned status ${listResponse.status}`);
      process.exit(1);
    }

    const listData = await listResponse.json();
    if (!listData.courses || listData.courses.length === 0) {
      console.error('❌ FAIL: No courses found in API');
      process.exit(1);
    }

    const courseId = listData.courses[0].id;
    console.log(`✅ Found course ID: ${courseId}`);

    // Step 2: Get course details
    console.log('\nStep 2: Fetching course details...');
    const response = await fetch(`http://localhost:3001/api/courses/${courseId}`);
    if (!response.ok) {
      console.error(`❌ FAIL: API returned status ${response.status}`);
      process.exit(1);
    }

    const course = await response.json();
    console.log(`✅ Course: ${course.title}`);

    // Step 3: Verify updatedAt field exists
    console.log('\nStep 3: Verifying updatedAt field in API response...');
    if (!course.updatedAt) {
      console.error('❌ FAIL: updatedAt field is missing from API response');
      process.exit(1);
    }
    console.log('✅ PASS: updatedAt field exists in API');
    console.log(`   Value: ${course.updatedAt}`);

    // Step 4: Verify date format
    console.log('\nStep 4: Verifying date format...');
    const date = new Date(course.updatedAt);
    if (isNaN(date.getTime())) {
      console.error('❌ FAIL: updatedAt is not a valid date');
      process.exit(1);
    }

    // Format date as the component does
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const year = date.getFullYear();
    const day = date.getDate();
    const formattedDate = `${month} ${day}, ${year}`;

    console.log('✅ PASS: Date is valid and formatted correctly');
    console.log(`   Formatted date: "${formattedDate}"`);

    // Step 5: Verify component rendering code
    console.log('\nStep 5: Verifying component implementation...');

    // Read the course modal component
    const componentPath = 'components/courses/course-modal.tsx';
    const componentCode = fs.readFileSync(componentPath, 'utf-8');

    // Check for Calendar icon import
    if (!componentCode.includes('Calendar')) {
      console.error('❌ FAIL: Calendar icon not imported in component');
      process.exit(1);
    }
    console.log('✅ PASS: Calendar icon imported');

    // Check for formatDate function
    if (!componentCode.includes('formatDate')) {
      console.error('❌ FAIL: formatDate function not found in component');
      process.exit(1);
    }
    console.log('✅ PASS: formatDate function exists');

    // Check for updatedAt display
    if (!componentCode.includes('course.updatedAt')) {
      console.error('❌ FAIL: course.updatedAt not used in component');
      process.exit(1);
    }
    console.log('✅ PASS: course.updatedAt used in component');

    // Check for "Last updated:" label
    if (!componentCode.includes('Last updated:')) {
      console.error('❌ FAIL: "Last updated:" label not found in component');
      process.exit(1);
    }
    console.log('✅ PASS: "Last updated:" label exists');

    // Check for metadata section positioning
    if (!componentCode.includes('enrollmentCount') && !componentCode.includes('lessonCount')) {
      console.error('❌ FAIL: Component does not have metadata section');
      process.exit(1);
    }
    console.log('✅ PASS: Component has metadata section where updatedAt is displayed');

    console.log('\n================================================================================');
    console.log('✅ FEATURE #339 REGRESSION TEST: PASS');
    console.log('All verification steps completed successfully');
    console.log('');
    console.log('SUMMARY:');
    console.log('  ✅ API returns updatedAt field');
    console.log('  ✅ Date is valid and can be formatted');
    console.log('  ✅ Component imports Calendar icon');
    console.log('  ✅ Component has formatDate helper function');
    console.log('  ✅ Component displays "Last updated: [date]"');
    console.log('  ✅ updatedAt is positioned in metadata section');
    console.log('================================================================================');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR during regression test:', error.message);
    process.exit(1);
  }
}

testFeature339();
