import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestData() {
  console.log('Creating test data for Feature #404...');

  // Create Program 1 with courses
  const [program1] = await db.insert(programs).values({
    title: 'Feature 404 Test Program A',
    description: 'Test program for checkbox assignment feature',
    selfPacedPrice: '100',
    instructorLedPrice: '200',
    type: 'self_paced',
    isPublished: true,
  }).returning();

  console.log('✅ Created Program 1:', program1.id);

  const [course1] = await db.insert(courses).values({
    programId: program1.id,
    title: 'Course 1 in Program A',
    description: 'First course',
    durationMinutes: 60,
    orderIndex: 0,
  }).returning();

  const [course2] = await db.insert(courses).values({
    programId: program1.id,
    title: 'Course 2 in Program A',
    description: 'Second course',
    durationMinutes: 90,
    orderIndex: 1,
  }).returning();

  console.log('✅ Created 2 courses in Program 1');

  // Add lessons to courses
  await db.insert(lessons).values([
    { courseId: course1.id, title: 'Lesson 1.1', content: 'Content 1.1', orderIndex: 0 },
    { courseId: course1.id, title: 'Lesson 1.2', content: 'Content 1.2', orderIndex: 1 },
    { courseId: course2.id, title: 'Lesson 2.1', content: 'Content 2.1', orderIndex: 0 },
  ]);

  console.log('✅ Added lessons to courses in Program 1');

  // Create Program 2 with courses (for testing assignment)
  const [program2] = await db.insert(programs).values({
    title: 'Feature 404 Test Program B',
    description: 'Another test program for cross-program assignment',
    selfPacedPrice: '150',
    instructorLedPrice: '250',
    type: 'self_paced',
    isPublished: true,
  }).returning();

  console.log('✅ Created Program 2:', program2.id);

  const [course3] = await db.insert(courses).values({
    programId: program2.id,
    title: 'Course 3 in Program B (Available for Assignment)',
    description: 'Course available to assign to other programs',
    durationMinutes: 45,
    orderIndex: 0,
  }).returning();

  await db.insert(lessons).values([
    { courseId: course3.id, title: 'Lesson 3.1', content: 'Content 3.1', orderIndex: 0 },
    { courseId: course3.id, title: 'Lesson 3.2', content: 'Content 3.2', orderIndex: 1 },
  ]);

  console.log('✅ Created course with lessons in Program 2');

  console.log('\n=== Test Data Created Successfully ===');
  console.log('Program A (ID:', program1.id, ') - Has 2 courses with lessons');
  console.log('Program B (ID:', program2.id, ') - Has 1 course with lessons (available for assignment)');
  console.log('\nNavigate to: http://localhost:3001/admin/programs/' + program1.id + '/curriculum/builder');

  process.exit(0);
}

createTestData().catch(console.error);
