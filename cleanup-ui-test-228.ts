import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupUITestData() {
  console.log('Cleaning up UI test data for Feature #228...\n');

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
    console.log('Found test program:', programId);

    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, programId));

    console.log(`Found ${programCourses.length} courses to delete`);

    for (const course of programCourses) {
      await db.delete(lessons).where(eq(lessons.courseId, course.id));
      console.log(`✓ Deleted lessons for course ${course.id}`);
    }

    for (const course of programCourses) {
      await db.delete(courses).where(eq(courses.id, course.id));
      console.log(`✓ Deleted course ${course.id}`);
    }

    await db.delete(programs).where(eq(programs.id, programId));
    console.log('✓ Deleted test program');

    console.log('\n✓ All UI test data cleaned up!');
  } catch (error) {
    console.error('✗ Error cleaning up:', error);
    throw error;
  }
}

cleanupUITestData()
  .then(() => {
    console.log('\n=== Cleanup Complete ===');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Failed:', error);
    process.exit(1);
  });
