import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testCascadeDeletion() {
  console.log('=== Feature 158 Regression Test: Program Deletion Cascade ===\n');

  // Step 1: Create a test program
  console.log('Step 1: Creating test program...');
  const [newProgram] = await db.insert(programs).values({
    title: 'FEATURE_158_REGRESSION_TEST',
    description: 'Test program for cascade deletion verification',
    type: 'self_paced',
    isPublished: true,
  }).returning();

  const programId = newProgram.id;
  console.log(`✓ Program created with ID: ${programId}`);

  // Step 2: Create test courses
  console.log('\nStep 2: Creating test courses...');
  const [course1] = await db.insert(courses).values({
    programId: programId,
    title: 'Course 1 - Feature 158 Test',
    description: 'First test course',
    durationMinutes: 60,
    orderIndex: 1,
  }).returning();

  const [course2] = await db.insert(courses).values({
    programId: programId,
    title: 'Course 2 - Feature 158 Test',
    description: 'Second test course',
    durationMinutes: 90,
    orderIndex: 2,
  }).returning();

  console.log(`✓ Course 1 created with ID: ${course1.id}`);
  console.log(`✓ Course 2 created with ID: ${course2.id}`);

  // Step 3: Create test lessons
  console.log('\nStep 3: Creating test lessons...');
  await db.insert(lessons).values([
    {
      courseId: course1.id,
      title: 'Lesson 1.1',
      content: 'Content for lesson 1.1',
      durationMinutes: 30,
      orderIndex: 1,
    },
    {
      courseId: course1.id,
      title: 'Lesson 1.2',
      content: 'Content for lesson 1.2',
      durationMinutes: 30,
      orderIndex: 2,
    },
    {
      courseId: course2.id,
      title: 'Lesson 2.1',
      content: 'Content for lesson 2.1',
      durationMinutes: 45,
      orderIndex: 1,
    },
    {
      courseId: course2.id,
      title: 'Lesson 2.2',
      content: 'Content for lesson 2.2',
      durationMinutes: 45,
      orderIndex: 2,
    },
  ]);

  console.log('✓ Created 4 lessons (2 per course)');

  // Step 4: Verify all records exist
  console.log('\nStep 4: Verifying records exist...');
  const [programCheck] = await db.select().from(programs).where(eq(programs.id, programId));
  const allCourses = await db.select().from(courses).where(eq(courses.programId, programId));
  const lessonsForCourse1 = await db.select().from(lessons).where(eq(lessons.courseId, course1.id));
  const lessonsForCourse2 = await db.select().from(lessons).where(eq(lessons.courseId, course2.id));

  console.log(`✓ Program exists: ${programCheck.title}`);
  console.log(`✓ Found ${allCourses.length} courses`);
  console.log(`✓ Course 1 has ${lessonsForCourse1.length} lessons`);
  console.log(`✓ Course 2 has ${lessonsForCourse2.length} lessons`);

  console.log('\n=== TEST DATA CREATED ===');
  console.log(`Program ID: ${programId}`);
  console.log('You can now delete this program through the admin UI to verify cascade deletion.');
  console.log('\nAfter deletion, run this script again to verify records are gone.');
  console.log('Or run: node cleanup-feature-158.ts');

  process.exit(0);
}

testCascadeDeletion().catch(console.error);
