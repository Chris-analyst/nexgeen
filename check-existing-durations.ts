import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq, asc } from 'drizzle-orm';

async function checkExistingDurations() {
  console.log('=== Checking Existing Course Durations ===\n');

  try {
    // Get all published programs
    const allPrograms = await db
      .select()
      .from(programs)
      .where(eq(programs.isPublished, true));

    console.log(`Found ${allPrograms.length} published programs\n`);

    for (const program of allPrograms) {
      const programCourses = await db
        .select()
        .from(courses)
        .where(eq(courses.programId, program.id))
        .orderBy(asc(courses.orderIndex));

      if (programCourses.length === 0) {
        continue;
      }

      console.log(`\nProgram: ${program.title}`);
      console.log(`Courses: ${programCourses.length}`);

      for (const course of programCourses) {
        const courseLessons = await db
          .select()
          .from(lessons)
          .where(eq(lessons.courseId, course.id))
          .orderBy(asc(lessons.orderIndex));

        if (courseLessons.length === 0) {
          continue;
        }

        const calculatedDuration = courseLessons.reduce(
          (sum, lesson) => sum + Number(lesson.durationMinutes),
          0
        );

        const hours = Math.floor(calculatedDuration / 60);
        const minutes = calculatedDuration % 60;

        console.log(`  - ${course.title}`);
        console.log(`    Lessons: ${courseLessons.length}`);
        console.log(`    Calculated Duration: ${calculatedDuration} minutes (${hours}h ${minutes}min)`);

        // Show individual lesson durations
        courseLessons.forEach((lesson, i) => {
          console.log(`      Lesson ${i + 1}: ${lesson.durationMinutes} min - ${lesson.title}`);
        });
      }
    }

    console.log('\n✓ Check complete');
  } catch (error) {
    console.error('✗ Error:', error);
    throw error;
  }
}

checkExistingDurations()
  .then(() => {
    console.log('\n=== Complete ===');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Failed:', error);
    process.exit(1);
  });
