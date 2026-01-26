import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #228...\n');

  try {
    // Find the test program
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'TEST_FEATURE_228_Duration Calculation'))
      .limit(1);

    if (!program) {
      console.log('✓ No test data to clean up');
      return;
    }

    const programId = String(program.id);
    console.log('Found test program:', programId);

    // Get all courses for this program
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

    console.log('\n✓ All test data cleaned up successfully!');
  } catch (error) {
    console.error('✗ Error cleaning up:', error);
    throw error;
  }
}

cleanupTestData()
  .then(() => {
    console.log('\n=== Cleanup Complete ===');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Cleanup failed:', error);
    process.exit(1);
  });
