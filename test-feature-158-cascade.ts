import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testCascadeDelete() {
  console.log('=== Testing Cascade Delete for Feature #158 ===\n');

  // Step 1: Create a test program
  console.log('Step 1: Creating test program...');
  const [program] = await db
    .insert(programs)
    .values({
      title: 'CASCADE_TEST_PROGRAM_158',
      description: 'Test program for cascade delete verification',
      selfPacedPrice: '100.00',
      instructorLedPrice: '200.00',
      type: 'self_paced',
      isPublished: false,
    })
    .returning();

  const programId = String(program.id);
  console.log(`✓ Program created with ID: ${programId}\n`);

  // Step 2: Create courses for the program
  console.log('Step 2: Creating courses...');
  const [course1] = await db
    .insert(courses)
    .values([
      {
        programId: program.id,
        title: 'CASCADE_TEST_COURSE_1',
        description: 'Test course 1',
        durationMinutes: 60,
        orderIndex: 0,
      },
      {
        programId: program.id,
        title: 'CASCADE_TEST_COURSE_2',
        description: 'Test course 2',
        durationMinutes: 90,
        orderIndex: 1,
      },
    ])
    .returning();

  const course1Id = String(course1.id);
  console.log(`✓ Course 1 created with ID: ${course1Id}`);

  const [course2] = await db.insert(courses)
    .values({
      programId: program.id,
      title: 'CASCADE_TEST_COURSE_2',
      description: 'Test course 2',
      durationMinutes: 90,
      orderIndex: 1,
    })
    .returning();

  const course2Id = String(course2.id);
  console.log(`✓ Course 2 created with ID: ${course2Id}\n`);

  // Step 3: Create lessons for courses
  console.log('Step 3: Creating lessons...');
  await db.insert(lessons).values([
    {
      courseId: course1.id,
      title: 'CASCADE_TEST_LESSON_1_1',
      content: 'Test lesson 1.1',
      durationMinutes: 30,
      orderIndex: 0,
    },
    {
      courseId: course1.id,
      title: 'CASCADE_TEST_LESSON_1_2',
      content: 'Test lesson 1.2',
      durationMinutes: 30,
      orderIndex: 1,
    },
    {
      courseId: course2.id,
      title: 'CASCADE_TEST_LESSON_2_1',
      content: 'Test lesson 2.1',
      durationMinutes: 45,
      orderIndex: 0,
    },
  ]);

  console.log('✓ Created 3 lessons (2 for course 1, 1 for course 2)\n');

  // Step 4: Verify all data exists before delete
  console.log('Step 4: Verifying data before delete...');
  const [progCheck] = await db.select().from(programs).where(eq(programs.id, programId));
  const coursesBefore = await db.select().from(courses).where(eq(courses.programId, programId));
  const lessonsBefore = await db.select().from(lessons).where(eq(lessons.courseId, course1Id));

  console.log(`✓ Program exists: ${progCheck ? 'YES' : 'NO'}`);
  console.log(`✓ Courses count: ${coursesBefore.length}`);
  console.log(`✓ Lessons count (course 1): ${lessonsBefore.length}\n`);

  // Step 5: Delete the program
  console.log('Step 5: Deleting program...');
  await db.delete(programs).where(eq(programs.id, programId));
  console.log('✓ Program deletion command executed\n');

  // Step 6: Verify program is deleted
  console.log('Step 6: Verifying program deletion...');
  const [progAfter] = await db.select().from(programs).where(eq(programs.id, programId));

  if (progAfter) {
    console.log('✗ FAILED: Program still exists after delete!');
    process.exit(1);
  }
  console.log('✓ Program successfully deleted\n');

  // Step 7: Verify courses are cascade deleted
  console.log('Step 7: Verifying courses cascade deletion...');
  const coursesAfter = await db.select().from(courses).where(eq(courses.programId, programId));

  if (coursesAfter.length > 0) {
    console.log(`✗ FAILED: ${coursesAfter.length} courses still exist after program delete!`);
    console.log('Course IDs:', coursesAfter.map(c => String(c.id)));
    process.exit(1);
  }
  console.log('✓ All courses successfully cascade deleted\n');

  // Step 8: Verify lessons are cascade deleted (via courses cascade)
  console.log('Step 8: Verifying lessons cascade deletion...');
  const lessonsAfter = await db.select().from(lessons).where(eq(lessons.courseId, course1Id));

  if (lessonsAfter.length > 0) {
    console.log(`✗ FAILED: ${lessonsAfter.length} lessons still exist after course delete!`);
    console.log('Lesson IDs:', lessonsAfter.map(l => String(l.id)));
    process.exit(1);
  }
  console.log('✓ All lessons successfully cascade deleted\n');

  console.log('=== CASCADE DELETE TEST PASSED ✅ ===\n');
  console.log('Summary:');
  console.log('- Program deleted: YES');
  console.log('- Courses cascade deleted: YES');
  console.log('- Lessons cascade deleted: YES');
  console.log('\nFeature #158 is WORKING! 🎉');

  process.exit(0);
}

testCascadeDelete().catch((error) => {
  console.error('Test failed with error:', error);
  process.exit(1);
});
