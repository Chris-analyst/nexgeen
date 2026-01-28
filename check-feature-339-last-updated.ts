import { db } from './db/index';
import { courses } from './db/schema';
import { eq } from 'drizzle-orm';

/**
 * Feature #339 Regression Test
 * Verify that the course modal shows the last updated date
 *
 * Test steps:
 * 1. Query a course from the database
 * 2. Verify the updatedAt field exists
 * 3. Verify the date format is correct
 */

async function testFeature339() {
  console.log('================================================================================');
  console.log('FEATURE #339 REGRESSION TEST');
  console.log('Course modal shows last updated date');
  console.log('================================================================================\n');

  try {
    // Step 1: Get a course from the database
    console.log('Step 1: Querying course from database...');
    const courseResult = await db
      .select({
        id: courses.id,
        title: courses.title,
        updatedAt: courses.updatedAt,
      })
      .from(courses)
      .limit(1);

    if (courseResult.length === 0) {
      console.error('❌ FAIL: No courses found in database');
      process.exit(1);
    }

    const course = courseResult[0];
    console.log(`✅ Found course: ${course.title}`);
    console.log(`   ID: ${course.id}`);
    console.log(`   Updated At: ${course.updatedAt}`);

    // Step 2: Verify updatedAt field exists
    console.log('\nStep 2: Verifying updatedAt field exists...');
    if (!course.updatedAt) {
      console.error('❌ FAIL: updatedAt field is null or undefined');
      process.exit(1);
    }
    console.log('✅ PASS: updatedAt field exists');

    // Step 3: Verify date format
    console.log('\nStep 3: Verifying date format...');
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

    console.log(`✅ PASS: Date is valid`);
    console.log(`   Formatted date: ${formattedDate}`);

    // Step 4: Verify API response includes updatedAt
    console.log('\nStep 4: Verifying API response...');
    const response = await fetch(`http://localhost:3001/api/courses/${course.id}`);
    if (!response.ok) {
      console.error(`❌ FAIL: API returned status ${response.status}`);
      process.exit(1);
    }

    const apiData = await response.json();
    if (!apiData.updatedAt) {
      console.error('❌ FAIL: API response does not include updatedAt field');
      process.exit(1);
    }

    console.log('✅ PASS: API includes updatedAt field');
    console.log(`   API updatedAt: ${apiData.updatedAt}`);

    // Step 5: Verify component rendering
    console.log('\nStep 5: Verifying component implementation...');

    // Read the course modal component
    const fs = await import('fs');
    const componentPath = './components/courses/course-modal.tsx';
    const componentCode = fs.readFileSync(componentPath, 'utf-8');

    // Check for Calendar icon import
    if (!componentCode.includes('Calendar')) {
      console.error('❌ FAIL: Calendar icon not imported');
      process.exit(1);
    }
    console.log('✅ PASS: Calendar icon imported');

    // Check for formatDate function
    if (!componentCode.includes('formatDate')) {
      console.error('❌ FAIL: formatDate function not found');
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
      console.error('❌ FAIL: "Last updated:" label not found');
      process.exit(1);
    }
    console.log('✅ PASS: "Last updated:" label exists');

    console.log('\n================================================================================');
    console.log('✅ FEATURE #339 REGRESSION TEST: PASS');
    console.log('All verification steps completed successfully');
    console.log('================================================================================');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ ERROR during regression test:', error);
    process.exit(1);
  }
}

testFeature339();
