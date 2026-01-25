const { db } = require('./lib/db/drizzle');
const { programs, courses, lessons, users } = require('./lib/db/schema');
const { randomUUID } = require('crypto');
const bcrypt = require('bcryptjs');

async function main() {
  console.log('Creating test data for Feature #142...\n');

  const programId = randomUUID();
  await db.insert(programs).values({
    id: programId,
    title: 'Full-Stack Web Development - FEATURE_142_TEST',
    description: 'Complete full-stack development course',
    selfPacedPrice: '199.99',
    instructorLedPrice: '499.99',
    type: 'self_paced',
    isPublished: true,
    isFeatured: false,
  });
  console.log('✅ Created program:', programId);

  const courseId = randomUUID();
  await db.insert(courses).values({
    id: courseId,
    programId: programId,
    title: 'Introduction to React',
    description: 'Learn React fundamentals',
    durationMinutes: 120,
    orderIndex: 1,
  });
  console.log('✅ Created course:', courseId);

  const lessonId = randomUUID();
  await db.insert(lessons).values({
    id: lessonId,
    courseId: courseId,
    title: 'Your First React Component',
    content: 'In this lesson, you will learn how to create your first React component.',
    videoUrl: 'https://www.youtube.com/watch?v=example',
    durationMinutes: 15,
    orderIndex: 1,
  });
  console.log('✅ Created lesson:', lessonId);

  const testUserId = randomUUID();
  const passwordHash = await bcrypt.hash('password123', 10);

  try {
    await db.insert(users).values({
      id: testUserId,
      name: 'Test Student 142',
      email: 'test-student-142@example.com',
      passwordHash: passwordHash,
      role: 'student',
      emailVerified: true,
    });
    console.log('✅ Created test user:', testUserId);
  } catch (error) {
    console.log('ℹ️ User might already exist');
  }

  console.log('\n=== TEST DATA CREATED ===\n');
  console.log('PROGRAM_ID:', programId);
  console.log('LESSON_ID:', lessonId);
  console.log('TEST_USER_EMAIL: test-student-142@example.com');
  console.log('TEST_USER_PASSWORD: password123');
  console.log('\nDirect lesson URL:', `http://localhost:3000/lessons/${lessonId}`);
}

main().catch(console.error);
