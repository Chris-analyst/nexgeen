import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyBothCourses() {
  console.log('=== Verifying Both Courses for Feature #228 ===\n');

  try {
    // Find the test program
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'TEST_FEATURE_228_Duration Calculation'))
      .limit(1);

    if (!program) {
      console.error('✗ Test program not found.');
      process.exit(1);
    }

    const programId = String(program.id);
    console.log('Fetching program data from API...\n');

    // Fetch from API
    const response = await fetch(`http://localhost:3000/api/programs/${programId}`);
    const data = await response.json();

    if (!response.ok) {
      console.error('✗ API request failed:', response.status, data);
      process.exit(1);
    }

    console.log('=== Course 1 (3 lessons: 30 + 45 + 60 = 135 min) ===');
    const course1 = data.courses[0];
    console.log('Title:', course1.title);
    console.log('Lessons:', course1.lessons.length);
    course1.lessons.forEach((lesson: any, i: number) => {
      console.log(`  Lesson ${i + 1}: ${lesson.durationMinutes} min - ${lesson.title}`);
    });
    const sum1 = course1.lessons.reduce((sum: number, l: any) => sum + l.durationMinutes, 0);
    console.log(`Expected: ${sum1} minutes (2h 15min)`);
    console.log(`Actual: ${course1.durationMinutes} minutes`);
    console.log(course1.durationMinutes === 135 ? '✓ PASS' : '✗ FAIL');

    console.log('\n=== Course 2 (2 lessons: 20 + 40 = 60 min) ===');
    const course2 = data.courses[1];
    console.log('Title:', course2.title);
    console.log('Lessons:', course2.lessons.length);
    course2.lessons.forEach((lesson: any, i: number) => {
      console.log(`  Lesson ${i + 1}: ${lesson.durationMinutes} min - ${lesson.title}`);
    });
    const sum2 = course2.lessons.reduce((sum: number, l: any) => sum + l.durationMinutes, 0);
    console.log(`Expected: ${sum2} minutes (1h)`);
    console.log(`Actual: ${course2.durationMinutes} minutes`);
    console.log(course2.durationMinutes === 60 ? '✓ PASS' : '✗ FAIL');

    console.log('\n=== Overall Program Duration ===');
    const totalProgramMinutes = data.courses.reduce(
      (sum: number, c: any) => sum + c.durationMinutes,
      0
    );
    console.log(`Total: ${totalProgramMinutes} minutes (2h 35min)`);

    console.log('\n=== Final Verification ===');
    if (course1.durationMinutes === 135 && course2.durationMinutes === 60) {
      console.log('✓ ALL TESTS PASS');
      console.log('✓ Feature #228 is working correctly for multiple courses!');
      return true;
    } else {
      console.log('✗ SOME TESTS FAILED');
      return false;
    }
  } catch (error) {
    console.error('✗ Error:', error);
    throw error;
  }
}

verifyBothCourses()
  .then((success) => {
    console.log('\n=== Complete ===');
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('\n✗ Failed:', error);
    process.exit(1);
  });
