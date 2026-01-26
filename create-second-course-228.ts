import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createSecondCourse() {
  console.log('Creating second test course for Feature #228...\n');

  try {
    // Find the test program
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'TEST_FEATURE_228_Duration Calculation'))
      .limit(1);

    if (!program) {
      console.error('✗ Test program not found. Run verify-feature-228.ts first.');
      process.exit(1);
    }

    const programId = String(program.id);

    // Create a second course with different lesson durations
    console.log('Creating second course with 2 lessons (20 + 40 = 60 minutes = 1h)...');
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId: programId,
        title: 'TEST_FEATURE_228_Course_2',
        description: 'Second test course with 2 lessons (20, 40 min)',
        durationMinutes: 0,
        orderIndex: 1,
      })
      .returning();

    const courseId = String(newCourse.id);
    console.log('✓ Created course:', courseId);

    // Create 2 lessons with durations 20 and 40 minutes (total 60 minutes = 1 hour)
    const lessonDurations = [20, 40];

    for (let i = 0; i < lessonDurations.length; i++) {
      const [newLesson] = await db
        .insert(lessons)
        .values({
          courseId: courseId,
          title: `Course 2 - Lesson ${i + 1} - ${lessonDurations[i]} minutes`,
          content: `Content for course 2 lesson ${i + 1}`,
          durationMinutes: lessonDurations[i],
          orderIndex: i,
        })
        .returning();

      console.log(`✓ Created lesson ${i + 1}: ${lessonDurations[i]} minutes`);
    }

    console.log('\n✓ Second course created successfully!');
    console.log('Expected duration: 60 minutes (1h)');
  } catch (error) {
    console.error('✗ Error creating second course:', error);
    throw error;
  }
}

createSecondCourse()
  .then(() => {
    console.log('\n=== Complete ===');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n✗ Failed:', error);
    process.exit(1);
  });
