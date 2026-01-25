import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestProgram() {
  console.log('Creating test program for Feature #158...\n');

  // Create program
  const [program] = await db
    .insert(programs)
    .values({
      title: 'FEATURE_158_TEST_CASCADE_DELETE',
      description: 'Test program to verify cascade delete deletes courses and lessons',
      selfPacedPrice: '99.99',
      instructorLedPrice: '199.99',
      type: 'self_paced',
      isPublished: true,
    })
    .returning();

  const programId = String(program.id);
  console.log(`✓ Program created: ${programId}`);
  console.log(`  Title: ${program.title}`);

  // Create courses
  const [course1] = await db
    .insert(courses)
    .values({
      programId: program.id,
      title: 'Course 1 - Feature 158 Test',
      description: 'First test course',
      durationMinutes: 60,
      orderIndex: 0,
    })
    .returning();

  const course1Id = String(course1.id);
  console.log(`\n✓ Course 1 created: ${course1Id}`);
  console.log(`  Title: ${course1.title}`);

  const [course2] = await db
    .insert(courses)
    .values({
      programId: program.id,
      title: 'Course 2 - Feature 158 Test',
      description: 'Second test course',
      durationMinutes: 90,
      orderIndex: 1,
    })
    .returning();

  const course2Id = String(course2.id);
  console.log(`✓ Course 2 created: ${course2Id}`);
  console.log(`  Title: ${course2.title}`);

  // Create lessons for course 1
  await db.insert(lessons).values([
    {
      courseId: course1.id,
      title: 'Lesson 1.1 - Feature 158 Test',
      content: 'Content for lesson 1.1',
      durationMinutes: 30,
      orderIndex: 0,
    },
    {
      courseId: course1.id,
      title: 'Lesson 1.2 - Feature 158 Test',
      content: 'Content for lesson 1.2',
      durationMinutes: 30,
      orderIndex: 1,
    },
  ]);

  console.log(`\n✓ Created 2 lessons for Course 1`);

  // Create lessons for course 2
  await db.insert(lessons).values([
    {
      courseId: course2.id,
      title: 'Lesson 2.1 - Feature 158 Test',
      content: 'Content for lesson 2.1',
      durationMinutes: 45,
      orderIndex: 0,
    },
  ]);

  console.log(`✓ Created 1 lesson for Course 2`);

  // Verify counts
  const allCourses = await db.select().from(courses).where(eq(courses.programId, programId));
  const allLessons = await db.select().from(lessons).where(eq(lessons.courseId, course1.id));

  console.log(`\n=== Summary ===`);
  console.log(`Program ID: ${programId}`);
  console.log(`Program Title: ${program.title}`);
  console.log(`Total Courses: ${allCourses.length}`);
  console.log(`Total Lessons (Course 1): ${allLessons.length}`);
  console.log('\n✅ Test data created successfully!');
  console.log('\nNext steps:');
  console.log('1. Go to http://localhost:3000/admin/programs');
  console.log('2. Find "FEATURE_158_TEST_CASCADE_DELETE"');
  console.log('3. Click Delete button');
  console.log('4. Verify in database that courses and lessons are also deleted');

  process.exit(0);
}

createTestProgram().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
