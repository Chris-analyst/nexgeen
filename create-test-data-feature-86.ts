import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

async function createTestData() {
  console.log('🔧 Creating test data for Feature #86...');

  // 1. Create test user
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature86_test@example.com'))
    .limit(1);

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    console.log('✅ Using existing user:', existingUser.email);
  } else {
    const passwordHash = await bcrypt.hash('password123', 10);
    const [newUser] = await db
      .insert(users)
      .values({
        email: 'feature86_test@example.com',
        passwordHash,
        name: 'Feature 86 Test User',
      })
      .returning();

    userId = newUser.id;
    console.log('✅ Created test user:', newUser.email);
  }

  // 2. Find or create a test program
  const [existingProgram] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Feature 86 Test Program'))
    .limit(1);

  let programId: string;

  if (existingProgram) {
    programId = existingProgram.id;
    console.log('✅ Using existing program:', existingProgram.title);
  } else {
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: 'Feature 86 Test Program',
        description: 'Test program for lesson completion flow',
        type: 'self_paced',
        selfPacedPrice: '99',
        isPublished: true,
        whatsIncluded: ['Test lessons'],
      })
      .returning();

    programId = newProgram.id;
    console.log('✅ Created test program:', newProgram.title);
  }

  // 3. Create a test course
  const [existingCourse] = await db
    .select()
    .from(courses)
    .where(eq(courses.title, 'Feature 86 Test Course'))
    .limit(1);

  let courseId: string;

  if (existingCourse) {
    courseId = existingCourse.id;
    console.log('✅ Using existing course:', existingCourse.title);
  } else {
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId,
        title: 'Feature 86 Test Course',
        description: 'Test course for lesson completion',
        durationMinutes: 60,
      })
      .returning();

    courseId = newCourse.id;
    console.log('✅ Created test course:', newCourse.title);
  }

  // 4. Create 3 test lessons
  const lessonTitles = [
    'Lesson 1: Introduction',
    'Lesson 2: Core Concepts',
    'Lesson 3: Advanced Topics',
  ];

  const lessonIds: string[] = [];

  for (let i = 0; i < lessonTitles.length; i++) {
    const title = lessonTitles[i];
    const [existingLesson] = await db
      .select()
      .from(lessons)
      .where(eq(lessons.title, title))
      .limit(1);

    if (existingLesson) {
      lessonIds.push(existingLesson.id);
      console.log(`✅ Using existing lesson: ${existingLesson.title}`);
    } else {
      const [newLesson] = await db
        .insert(lessons)
        .values({
          courseId,
          title,
          content: `This is the content for ${title}.\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit.`,
          durationMinutes: 20,
          order: i + 1,
          videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', // Test video
        })
        .returning();

      lessonIds.push(newLesson.id);
      console.log(`✅ Created lesson: ${newLesson.title}`);
    }
  }

  // 5. Create enrollment
  const [existingEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, userId))
    .limit(1);

  if (existingEnrollment) {
    console.log('✅ Enrollment already exists');
  } else {
    const [newEnrollment] = await db
      .insert(enrollments)
      .values({
        userId,
        programId,
        status: 'active',
        progressPercentage: 0,
      })
      .returning();

    console.log('✅ Created enrollment');
  }

  console.log('\n✅ Test data setup complete!');
  console.log('\nTest Credentials:');
  console.log('Email: feature86_test@example.com');
  console.log('Password: password123');
  console.log('\nLessons Created:');
  lessonIds.forEach((id, index) => {
    console.log(`${index + 1}. /lessons/${id}`);
  });
}

createTestData()
  .then(() => {
    console.log('\n✅ Setup complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
