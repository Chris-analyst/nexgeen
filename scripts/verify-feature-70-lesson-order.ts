import { db } from '../lib/db/drizzle';
import { courses, lessons } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

const PROGRAM_ID = '6e04dd79-921c-4c14-a74f-1f4b677bee52';

async function verifyLessonOrder() {
  console.log('Verifying Lesson Order for Feature #70\n');
  console.log('='.repeat(60));

  try {
    // Find Course 2
    const courseList = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, PROGRAM_ID))
      .orderBy(courses.orderIndex);

    const course2 = courseList.find((c) => c.title.includes('Course 2'));

    if (!course2) {
      console.log('❌ Course 2 not found!');
      process.exit(1);
    }

    console.log('\n📝 LESSONS IN COURSE 2 (from database):');
    console.log('-'.repeat(60));

    const course2Lessons = await db
      .select({
        id: lessons.id,
        title: lessons.title,
        orderIndex: lessons.orderIndex,
      })
      .from(lessons)
      .where(eq(lessons.courseId, course2.id!))
      .orderBy(lessons.orderIndex);

    course2Lessons.forEach((lesson, idx) => {
      console.log(
        `${idx + 1}. ${lesson.title} (orderIndex: ${lesson.orderIndex})`
      );
    });

    console.log('\n🔍 LESSON ORDER VERIFICATION:');
    console.log('-'.repeat(60));

    // After our test, the lessons should be:
    // Lesson 2.1 (unchanged): orderIndex 0
    // Lesson 2.3 (moved up): orderIndex 1
    // Lesson 2.2 (moved down): orderIndex 2

    const lesson21 = course2Lessons.find((l) => l.title.includes('Lesson 2.1'));
    const lesson22 = course2Lessons.find((l) => l.title.includes('Lesson 2.2'));
    const lesson23 = course2Lessons.find((l) => l.title.includes('Lesson 2.3'));

    let allCorrect = true;

    if (lesson21 && lesson21.orderIndex === 0) {
      console.log('✅ Lesson 2.1: orderIndex = 0 (correct - unchanged)');
    } else {
      console.log(`❌ Lesson 2.1: orderIndex = ${lesson21?.orderIndex} (expected 0)`);
      allCorrect = false;
    }

    if (lesson23 && lesson23.orderIndex === 1) {
      console.log('✅ Lesson 2.3: orderIndex = 1 (correct - moved up)');
    } else {
      console.log(`❌ Lesson 2.3: orderIndex = ${lesson23?.orderIndex} (expected 1)`);
      allCorrect = false;
    }

    if (lesson22 && lesson22.orderIndex === 2) {
      console.log('✅ Lesson 2.2: orderIndex = 2 (correct - moved down)');
    } else {
      console.log(`❌ Lesson 2.2: orderIndex = ${lesson22?.orderIndex} (expected 2)`);
      allCorrect = false;
    }

    console.log('\n' + '='.repeat(60));
    if (allCorrect) {
      console.log('✅ ALL LESSON ORDER VERIFICATIONS PASSED!');
      console.log('\nFeature #70 Lesson Reordering is WORKING CORRECTLY:');
      console.log('- Lesson order changes are persisted to database');
      console.log('- Lesson reordering functionality works as expected');
    } else {
      console.log('❌ SOME LESSON ORDER VERIFICATIONS FAILED!');
      console.log('\nPlease check the database values above.');
    }
    console.log('='.repeat(60));
  } catch (error) {
    console.error('\n❌ Verification failed:', error);
    process.exit(1);
  }
}

verifyLessonOrder().then(() => {
  console.log('\nDone!');
  process.exit(0);
});
