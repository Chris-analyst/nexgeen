import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature228() {
  console.log('=== Feature #228: Course Duration Calculation ===\n');

  try {
    // 1. Find or create test program
    console.log('Step 1: Finding test program...');
    const [existingProgram] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'TEST_FEATURE_228_Duration Calculation'))
      .limit(1);

    let programId: string;

    if (existingProgram) {
      programId = String(existingProgram.id);
      console.log('✓ Found existing test program:', programId);

      // Delete existing courses and lessons for clean test
      const existingCourses = await db
        .select()
        .from(courses)
        .where(eq(courses.programId, programId));

      for (const course of existingCourses) {
        await db.delete(lessons).where(eq(lessons.courseId, course.id));
        await db.delete(courses).where(eq(courses.id, course.id));
      }
      console.log('✓ Cleaned up existing courses and lessons');
    } else {
      const [newProgram] = await db
        .insert(programs)
        .values({
          title: 'TEST_FEATURE_228_Duration Calculation',
          description: 'Test program for feature #228 - course duration calculation',
          selfPacedPrice: '99.99',
          instructorLedPrice: '199.99',
          type: 'self_paced',
          isPublished: true,
          isFeatured: false,
        })
        .returning();

      programId = String(newProgram.id);
      console.log('✓ Created new test program:', programId);
    }

    // 2. Create test course
    console.log('\nStep 2: Creating test course...');
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId: programId,
        title: 'TEST_FEATURE_228_Course',
        description: 'Test course with 3 lessons (30, 45, 60 min)',
        durationMinutes: 0, // This should be calculated from lessons
        orderIndex: 0,
      })
      .returning();

    const courseId = String(newCourse.id);
    console.log('✓ Created course:', courseId);

    // 3. Create 3 lessons with specific durations
    console.log('\nStep 3: Creating 3 test lessons...');
    const lessonDurations = [30, 45, 60]; // Total: 135 minutes = 2h 15min

    for (let i = 0; i < lessonDurations.length; i++) {
      const [newLesson] = await db
        .insert(lessons)
        .values({
          courseId: courseId,
          title: `Lesson ${i + 1} - ${lessonDurations[i]} minutes`,
          content: `Content for lesson ${i + 1}`,
          durationMinutes: lessonDurations[i],
          orderIndex: i,
        })
        .returning();

      console.log(`✓ Created lesson ${i + 1}: ${lessonDurations[i]} minutes (ID: ${newLesson.id})`);
    }

    // 4. Verify via API
    console.log('\nStep 4: Verifying via API...');
    const response = await fetch(`http://localhost:3000/api/programs/${programId}`);
    const data = await response.json();

    if (!response.ok) {
      console.error('✗ API request failed:', response.status, data);
      process.exit(1);
    }

    console.log('✓ API response received');

    const course = data.courses[0];
    console.log('\n=== Verification Results ===');
    console.log('Course:', course.title);
    console.log('Lessons:', course.lessons.length);
    console.log('\nLesson Durations:');
    course.lessons.forEach((lesson: any, index: number) => {
      console.log(`  Lesson ${index + 1}: ${lesson.durationMinutes} minutes`);
    });

    const calculatedTotal = course.lessons.reduce(
      (sum: number, lesson: any) => sum + lesson.durationMinutes,
      0
    );
    console.log('\nExpected Total Duration:', calculatedTotal, 'minutes (2h 15min)');
    console.log('Actual Course Duration:', course.durationMinutes, 'minutes');

    // 5. Verify calculation
    console.log('\n=== Final Verification ===');
    if (course.durationMinutes === 135) {
      console.log('✓ PASS: Course duration correctly calculated as 135 minutes (2h 15min)');
      console.log('✓ Feature #228 is working correctly!');

      // Format for display
      const hours = Math.floor(course.durationMinutes / 60);
      const minutes = course.durationMinutes % 60;
      console.log(`✓ Display format: ${hours}h ${minutes}min`);

      return {
        success: true,
        programId,
        courseId,
        expectedDuration: 135,
        actualDuration: course.durationMinutes,
        displayFormat: `${hours}h ${minutes}min`,
      };
    } else {
      console.log(`✗ FAIL: Expected 135 minutes, got ${course.durationMinutes} minutes`);
      return {
        success: false,
        programId,
        courseId,
        expectedDuration: 135,
        actualDuration: course.durationMinutes,
      };
    }
  } catch (error) {
    console.error('\n✗ Error during verification:', error);
    throw error;
  }
}

// Run verification
verifyFeature228()
  .then((result) => {
    console.log('\n=== Verification Complete ===');
    console.log('Success:', result.success);
    process.exit(result.success ? 0 : 1);
  })
  .catch((error) => {
    console.error('\n✗ Verification failed:', error);
    process.exit(1);
  });
