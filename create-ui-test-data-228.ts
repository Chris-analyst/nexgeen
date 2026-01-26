import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Create UI test data for Feature #228 regression test
 */

async function createUITestData() {
  console.log('=== Creating UI test data for Feature #228 ===\n');

  try {
    // Check if test program already exists
    const [existing] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'UI_TEST_228_Course Duration'))
      .limit(1);

    if (existing) {
      console.log('✗ Test program already exists. Cleaning up first...');
      await cleanup();
    }

    // Create test program
    console.log('Creating test program for UI testing...');
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: 'UI_TEST_228_Course Duration',
        description: 'UI test program for course duration calculation',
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
      await db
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
      await db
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

    console.log('\n✓ UI test data created successfully!');
    console.log('Program ID:', programId);
    console.log('\nExpected durations:');
    console.log('  Course 1: 135 minutes (2h 15min)');
    console.log('  Course 2: 60 minutes (1h)');
    console.log('  Total: 195 minutes (3h 15min)');

    return programId;
  } catch (error) {
    console.error('✗ Error creating test data:', error);
    throw error;
  }
}

async function cleanup() {
  console.log('\n=== Cleaning up UI test data ===\n');

  try {
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'UI_TEST_228_Course Duration'))
      .limit(1);

    if (!program) {
      console.log('✓ No test data to clean up');
      return;
    }

    const programId = String(program.id);

    // Get all courses
    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, programId));

    // Delete lessons for each course
    for (const course of programCourses) {
      await db.delete(lessons).where(eq(lessons.courseId, course.id));
    }

    // Delete courses
    for (const course of programCourses) {
      await db.delete(courses).where(eq(courses.id, course.id));
    }

    // Delete program
    await db.delete(programs).where(eq(programs.id, programId));
    console.log('✓ Deleted test program');
  } catch (error) {
    console.error('✗ Error cleaning up:', error);
    throw error;
  }
}

// Run if called directly
if (process.argv[1].endsWith('create-ui-test-data-228.ts')) {
  createUITestData()
    .then((programId) => {
      console.log('\n=== Complete ===');
      console.log('Program ID:', programId);
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n✗ Failed:', error);
      process.exit(1);
    });
}

export { createUITestData, cleanup };
