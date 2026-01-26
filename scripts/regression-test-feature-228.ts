import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Regression Test Script for Feature #228
 * Course duration calculated correctly
 *
 * This script creates test data and verifies duration calculations
 */

async function createTestData() {
  console.log('=== Creating test data for Feature #228 regression test ===\n');

  try {
    // Check if test program already exists
    const [existing] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'REGRESSION_TEST_228_Course Duration'))
      .limit(1);

    if (existing) {
      console.log('✗ Test program already exists. Cleaning up first...');
      await cleanupTestData();
    }

    // Create test program
    console.log('Creating test program...');
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: 'REGRESSION_TEST_228_Course Duration',
        description: 'Test program for course duration calculation regression',
        price: 0,
        maxStudents: 100,
        category: 'Test',
        level: 'Beginner',
      })
      .returning();

    const programId = String(newProgram.id);
    console.log('✓ Created program:', programId);

    // Create Course 1: 3 lessons (30 + 45 + 60 = 135 minutes = 2h 15min)
    console.log('\nCreating Course 1 with 3 lessons (30, 45, 60 minutes)...');
    const [course1] = await db
      .insert(courses)
      .values({
        programId: programId,
        title: 'Course 1 - Three Lessons',
        description: 'Course with lessons: 30, 45, 60 minutes',
        durationMinutes: 0,
        orderIndex: 0,
      })
      .returning();

    const course1Id = String(course1.id);
    console.log('✓ Created course 1:', course1Id);

    const course1Lessons = [
      { title: 'Lesson 1 - 30 min', duration: 30 },
      { title: 'Lesson 2 - 45 min', duration: 45 },
      { title: 'Lesson 3 - 60 min', duration: 60 },
    ];

    for (let i = 0; i < course1Lessons.length; i++) {
      const [lesson] = await db
        .insert(lessons)
        .values({
          courseId: course1Id,
          title: course1Lessons[i].title,
          content: `Content for lesson ${i + 1}`,
          durationMinutes: course1Lessons[i].duration,
          orderIndex: i,
        })
        .returning();

      console.log(`  ✓ Created lesson ${i + 1}: ${course1Lessons[i].duration} minutes`);
    }

    // Create Course 2: 2 lessons (20 + 40 = 60 minutes = 1h)
    console.log('\nCreating Course 2 with 2 lessons (20, 40 minutes)...');
    const [course2] = await db
      .insert(courses)
      .values({
        programId: programId,
        title: 'Course 2 - Two Lessons',
        description: 'Course with lessons: 20, 40 minutes',
        durationMinutes: 0,
        orderIndex: 1,
      })
      .returning();

    const course2Id = String(course2.id);
    console.log('✓ Created course 2:', course2Id);

    const course2Lessons = [
      { title: 'Lesson 1 - 20 min', duration: 20 },
      { title: 'Lesson 2 - 40 min', duration: 40 },
    ];

    for (let i = 0; i < course2Lessons.length; i++) {
      const [lesson] = await db
        .insert(lessons)
        .values({
          courseId: course2Id,
          title: course2Lessons[i].title,
          content: `Content for lesson ${i + 1}`,
          durationMinutes: course2Lessons[i].duration,
          orderIndex: i,
        })
        .returning();

      console.log(`  ✓ Created lesson ${i + 1}: ${course2Lessons[i].duration} minutes`);
    }

    console.log('\n=== Expected Results ===');
    console.log('Course 1: 30 + 45 + 60 = 135 minutes (2h 15min)');
    console.log('Course 2: 20 + 40 = 60 minutes (1h)');
    console.log('Program Total: 135 + 60 = 195 minutes (3h 15min)');

    return {
      programId,
      course1Id,
      course2Id,
    };
  } catch (error) {
    console.error('✗ Error creating test data:', error);
    throw error;
  }
}

async function verifyViaAPI() {
  console.log('\n=== Verifying duration calculation via API ===\n');

  try {
    // Find the test program
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'REGRESSION_TEST_228_Course Duration'))
      .limit(1);

    if (!program) {
      console.error('✗ Test program not found');
      return false;
    }

    const programId = String(program.id);

    // Fetch program with courses via API
    const response = await fetch(`http://localhost:3000/api/programs/${programId}`);
    const data = await response.json();

    if (!response.ok) {
      console.error('✗ API request failed:', response.status);
      return false;
    }

    console.log('Program:', data.title);
    console.log('\nCourses and durations:');

    let totalCalculatedDuration = 0;

    for (const course of data.courses) {
      console.log(`\n  Course: ${course.title}`);
      console.log(`    Duration: ${course.durationMinutes} minutes`);

      // Calculate sum of lesson durations
      const lessonSum = course.lessons.reduce(
        (sum: number, lesson: any) => sum + lesson.durationMinutes,
        0
      );
      console.log(`    Lessons: ${course.lessons.length}`);
      console.log(`    Lesson duration sum: ${lessonSum} minutes`);

      totalCalculatedDuration += course.durationMinutes;

      // Verify calculation
      if (course.durationMinutes !== lessonSum) {
        console.error(`    ✗ ERROR: Course duration (${course.durationMinutes}) != sum of lessons (${lessonSum})`);
        return false;
      } else {
        console.log(`    ✓ Correct: ${course.durationMinutes} minutes`);
      }
    }

    console.log(`\nTotal program duration: ${totalCalculatedDuration} minutes`);

    // Verify totals
    const expectedCourse1 = 135; // 30 + 45 + 60
    const expectedCourse2 = 60;  // 20 + 40
    const expectedTotal = 195;   // 135 + 60

    if (data.courses[0].durationMinutes !== expectedCourse1) {
      console.error(`✗ Course 1: Expected ${expectedCourse1}, got ${data.courses[0].durationMinutes}`);
      return false;
    }

    if (data.courses[1].durationMinutes !== expectedCourse2) {
      console.error(`✗ Course 2: Expected ${expectedCourse2}, got ${data.courses[1].durationMinutes}`);
      return false;
    }

    if (totalCalculatedDuration !== expectedTotal) {
      console.error(`✗ Total: Expected ${expectedTotal}, got ${totalCalculatedDuration}`);
      return false;
    }

    console.log('\n✓ All API verifications passed!');
    return true;
  } catch (error) {
    console.error('✗ Error verifying via API:', error);
    return false;
  }
}

async function cleanupTestData() {
  console.log('\n=== Cleaning up test data ===\n');

  try {
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'REGRESSION_TEST_228_Course Duration'))
      .limit(1);

    if (!program) {
      console.log('✓ No test data to clean up');
      return;
    }

    const programId = String(program.id);
    console.log('Found test program:', programId);

    // Get all courses
    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, programId));

    console.log(`Found ${programCourses.length} courses to delete`);

    // Delete lessons for each course
    for (const course of programCourses) {
      await db.delete(lessons).where(eq(lessons.courseId, course.id));
      console.log(`✓ Deleted lessons for course ${course.id}`);
    }

    // Delete courses
    for (const course of programCourses) {
      await db.delete(courses).where(eq(courses.id, course.id));
      console.log(`✓ Deleted course ${course.id}`);
    }

    // Delete program
    await db.delete(programs).where(eq(programs.id, programId));
    console.log('✓ Deleted test program');

    console.log('\n✓ All test data cleaned up!');
  } catch (error) {
    console.error('✗ Error cleaning up:', error);
    throw error;
  }
}

async function runRegressionTest() {
  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║   REGRESSION TEST: Feature #228 - Course Duration Calculation ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');

  try {
    // Step 1: Create test data
    await createTestData();

    // Step 2: Verify via API
    const apiSuccess = await verifyViaAPI();

    if (!apiSuccess) {
      console.log('\n✗ REGRESSION DETECTED!');
      console.log('Course duration calculation is NOT working correctly.\n');
      await cleanupTestData();
      process.exit(1);
    }

    console.log('\n✓ REGRESSION TEST PASSED!');
    console.log('Course duration calculation is working correctly.\n');

    // Cleanup
    await cleanupTestData();

    process.exit(0);
  } catch (error) {
    console.error('\n✗ Regression test failed:', error);
    process.exit(1);
  }
}

runRegressionTest();
