import { db } from './lib/db/drizzle';
import { courses, lessons } from './lib/db/schema';

const PROGRAM_ID = '17c1e059-55c9-403c-9f02-fb934292b6bb';

async function createTestData() {
  console.log('Creating test data for Feature #158 cascade delete test...\n');

  try {
    // Create Course 1
    const course1 = await db.insert(courses).values({
      programId: PROGRAM_ID,
      title: 'Test Course 1 - Feature 158',
      description: 'First test course for cascade delete verification',
      durationMinutes: 60,
      orderIndex: 1,
      level: 'beginner',
      category: 'programming',
      language: 'english',
    }).returning();

    const courseId1 = course1[0].id;
    console.log('✓ Created Course 1:', courseId1);

    // Create lessons for Course 1
    const lesson1 = await db.insert(lessons).values({
      courseId: courseId1,
      title: 'Lesson 1.1 - Feature 158',
      content: 'Content for lesson 1.1',
      durationMinutes: 30,
      orderIndex: 1,
    }).returning();

    const lesson2 = await db.insert(lessons).values({
      courseId: courseId1,
      title: 'Lesson 1.2 - Feature 158',
      content: 'Content for lesson 1.2',
      durationMinutes: 30,
      orderIndex: 2,
    }).returning();

    console.log('✓ Created 2 lessons for Course 1:', lesson1[0].id, lesson2[0].id);

    // Create Course 2
    const course2 = await db.insert(courses).values({
      programId: PROGRAM_ID,
      title: 'Test Course 2 - Feature 158',
      description: 'Second test course for cascade delete verification',
      durationMinutes: 90,
      orderIndex: 2,
      level: 'intermediate',
      category: 'programming',
      language: 'english',
    }).returning();

    const courseId2 = course2[0].id;
    console.log('✓ Created Course 2:', courseId2);

    // Create lessons for Course 2
    const lesson3 = await db.insert(lessons).values({
      courseId: courseId2,
      title: 'Lesson 2.1 - Feature 158',
      content: 'Content for lesson 2.1',
      durationMinutes: 45,
      orderIndex: 1,
    }).returning();

    const lesson4 = await db.insert(lessons).values({
      courseId: courseId2,
      title: 'Lesson 2.2 - Feature 158',
      content: 'Content for lesson 2.2',
      durationMinutes: 45,
      orderIndex: 2,
    }).returning();

    console.log('✓ Created 2 lessons for Course 2:', lesson3[0].id, lesson4[0].id);

    console.log('\n=== TEST DATA CREATED SUCCESSFULLY ===\n');
    console.log('Program ID:', PROGRAM_ID);
    console.log('Courses created:', courseId1, courseId2);
    console.log('Lessons created:', lesson1[0].id, lesson2[0].id, lesson3[0].id, lesson4[0].id);
    console.log('\nTotal: 1 program, 2 courses, 4 lessons');

  } catch (error) {
    console.error('Error creating test data:', error);
    process.exit(1);
  }
}

createTestData().then(() => process.exit(0));
