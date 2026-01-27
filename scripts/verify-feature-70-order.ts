import { db } from '../lib/db/drizzle';
import { courses, lessons } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

const PROGRAM_ID = '6e04dd79-921c-4c14-a74f-1f4b677bee52';

async function verifyFeature70Order() {
  console.log('Verifying Feature #70: Course and lesson order persists\n');
  console.log('='.repeat(60));

  try {
    // Fetch all courses for the program
    const programCourses = await db
      .select({
        id: courses.id,
        title: courses.title,
        orderIndex: courses.orderIndex,
      })
      .from(courses)
      .where(eq(courses.programId, PROGRAM_ID))
      .orderBy(courses.orderIndex);

    console.log('\n📚 COURSES ORDER (from database):');
    console.log('-'.repeat(60));
    programCourses.forEach((course, idx) => {
      console.log(
        `${idx + 1}. ${course.title} (orderIndex: ${course.orderIndex})`
      );
    });

    // Expected order after our test:
    // Course 1 should still be orderIndex: 0 (we didn't move it)
    // Course 3 should be orderIndex: 1 (we moved it up from position 2)
    // Course 2 should be orderIndex: 2 (we moved it down from position 1)

    console.log('\n🔍 VERIFICATION:');
    console.log('-'.repeat(60));

    const course1 = programCourses.find((c) => c.title.includes('Course 1'));
    const course2 = programCourses.find((c) => c.title.includes('Course 2'));
    const course3 = programCourses.find((c) => c.title.includes('Course 3'));

    let allCorrect = true;

    // Verify Course 1
    if (course1 && course1.orderIndex === 0) {
      console.log('✅ Course 1: orderIndex = 0 (correct)');
    } else {
      console.log(`❌ Course 1: orderIndex = ${course1?.orderIndex} (expected 0)`);
      allCorrect = false;
    }

    // Verify Course 2 (should be moved down to orderIndex 2)
    if (course2 && course2.orderIndex === 2) {
      console.log('✅ Course 2: orderIndex = 2 (correct - moved down)');
    } else {
      console.log(`❌ Course 2: orderIndex = ${course2?.orderIndex} (expected 2)`);
      allCorrect = false;
    }

    // Verify Course 3 (should be moved up to orderIndex 1)
    if (course3 && course3.orderIndex === 1) {
      console.log('✅ Course 3: orderIndex = 1 (correct - moved up)');
    } else {
      console.log(`❌ Course 3: orderIndex = ${course3?.orderIndex} (expected 1)`);
      allCorrect = false;
    }

    // Now check lessons in Course 2
    console.log('\n📝 LESSONS IN COURSE 2 (from database):');
    console.log('-'.repeat(60));

    if (course2) {
      const course2Lessons = await db
        .select({
          id: lessons.id,
          title: lessons.title,
          orderIndex: lessons.orderIndex,
        })
        .from(lessons)
        .where(eq(lessons.courseId, course2.id))
        .orderBy(lessons.orderIndex);

      course2Lessons.forEach((lesson, idx) => {
        console.log(
          `${idx + 1}. ${lesson.title} (orderIndex: ${lesson.orderIndex})`
        );
      });

      // Verify lesson order (should be unchanged: 0, 1, 2)
      console.log('\n🔍 LESSON ORDER VERIFICATION:');
      console.log('-'.repeat(60));

      const lesson21 = course2Lessons.find((l) => l.title.includes('Lesson 2.1'));
      const lesson22 = course2Lessons.find((l) => l.title.includes('Lesson 2.2'));
      const lesson23 = course2Lessons.find((l) => l.title.includes('Lesson 2.3'));

      if (lesson21 && lesson21.orderIndex === 0) {
        console.log('✅ Lesson 2.1: orderIndex = 0 (correct)');
      } else {
        console.log(`❌ Lesson 2.1: orderIndex = ${lesson21?.orderIndex} (expected 0)`);
        allCorrect = false;
      }

      if (lesson22 && lesson22.orderIndex === 1) {
        console.log('✅ Lesson 2.2: orderIndex = 1 (correct)');
      } else {
        console.log(`❌ Lesson 2.2: orderIndex = ${lesson22?.orderIndex} (expected 1)`);
        allCorrect = false;
      }

      if (lesson23 && lesson23.orderIndex === 2) {
        console.log('✅ Lesson 2.3: orderIndex = 2 (correct)');
      } else {
        console.log(`❌ Lesson 2.3: orderIndex = ${lesson23?.orderIndex} (expected 2)`);
        allCorrect = false;
      }
    }

    console.log('\n' + '='.repeat(60));
    if (allCorrect) {
      console.log('✅ ALL VERIFICATIONS PASSED!');
      console.log('\nFeature #70 is WORKING CORRECTLY:');
      console.log('- Course order changes are persisted to database');
      console.log('- Lesson order is maintained correctly');
      console.log('- Reorder functionality works as expected');
    } else {
      console.log('❌ SOME VERIFICATIONS FAILED!');
      console.log('\nPlease check the database values above.');
    }
    console.log('='.repeat(60));
  } catch (error) {
    console.error('\n❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyFeature70Order().then(() => {
  console.log('\nDone!');
  process.exit(0);
});
