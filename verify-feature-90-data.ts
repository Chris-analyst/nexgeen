import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature90() {
  const programId = '99d4deaf-98b2-4582-a31a-473780c8e7d2';

  try {
    // Get program
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.id, programId));

    if (!program) {
      console.log('❌ Program not found');
      process.exit(1);
    }

    console.log('✅ Program found:');
    console.log('  Title:', program.title);
    console.log('  ID:', program.id);

    // Get courses for this program
    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, programId));

    console.log('\n✅ Courses found:', programCourses.length);

    for (const course of programCourses) {
      console.log(`\n  Course: ${course.title}`);
      console.log('  ID:', course.id);
      console.log('  Order:', course.orderIndex);
      console.log('  Duration:', course.durationMinutes, 'minutes');

      // Get lessons for this course
      const courseLessons = await db
        .select()
        .from(lessons)
        .where(eq(lessons.courseId, course.id));

      console.log(`  Lessons: ${courseLessons.length}`);

      for (const lesson of courseLessons) {
        console.log(`    - ${lesson.title}`);
        console.log('      Order:', lesson.orderIndex);
        console.log('      Duration:', lesson.durationMinutes, 'minutes');
        console.log('      Video:', lesson.videoUrl);
      }
    }

    // Verify test data exists
    const testCourse = programCourses.find(
      c => c.title === 'FEATURE_90_TEST_COURSE_1769509900000'
    );

    if (!testCourse) {
      console.log('\n❌ Test course not found in database');
      process.exit(1);
    }

    const testLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, testCourse.id));

    const testLesson = testLessons.find(
      l => l.title === 'FEATURE_90_TEST_LESSON_1769509900000'
    );

    if (!testLesson) {
      console.log('\n❌ Test lesson not found in database');
      process.exit(1);
    }

    console.log('\n✅ FEATURE #90 VERIFICATION SUCCESSFUL!');
    console.log('✅ Program → Course → Lesson hierarchy persisted correctly');
    console.log('✅ All data stored in database');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error verifying data:', error);
    process.exit(1);
  }
}

verifyFeature90();
