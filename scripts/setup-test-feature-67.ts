/**
 * Test data setup for Feature #67: Lesson progress saves correctly
 *
 * This script creates:
 * 1. Test user (testuser67@example.com)
 * 2. Test program
 * 3. Test course
 * 4. Test lesson
 * 5. Test enrollment
 */

import { db } from '../lib/db/drizzle';
import { users, programs, courses, lessons, enrollments } from '../lib/db/schema';
import { hashPassword } from '../lib/auth/session';
import { eq } from 'drizzle-orm';

async function setupTestData() {
  console.log('Setting up test data for Feature #67...');

  // 1. Create or get test user
  const email = 'testuser67@example.com';
  const passwordHash = await hashPassword('TestPassword123!');

  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    console.log(`✅ Using existing user: ${email}`);
  } else {
    const [newUser] = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        name: 'Test User 67',
        role: 'student',
      })
      .returning();

    userId = newUser.id;
    console.log(`✅ Created test user: ${email}`);
  }

  // 2. Create test program
  const [existingProgram] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Test Program for Feature 67'))
    .limit(1);

  let programId: string;

  if (existingProgram) {
    programId = existingProgram.id;
    console.log(`✅ Using existing program: Test Program for Feature 67`);
  } else {
    const [newProgram] = await db
      .insert(programs)
      .values({
        title: 'Test Program for Feature 67',
        description: 'Test program for verifying lesson progress persistence',
        selfPacedPrice: '99.99',
        isPublished: true,
      })
      .returning();

    programId = newProgram.id;
    console.log(`✅ Created test program`);
  }

  // 3. Create test course
  const [existingCourse] = await db
    .select()
    .from(courses)
    .where(eq(courses.title, 'Test Course for Feature 67'))
    .limit(1);

  let courseId: string;

  if (existingCourse) {
    courseId = existingCourse.id;
    console.log(`✅ Using existing course: Test Course for Feature 67`);
  } else {
    const [newCourse] = await db
      .insert(courses)
      .values({
        programId,
        title: 'Test Course for Feature 67',
        description: 'Test course for verifying lesson progress persistence',
        durationMinutes: 60,
        orderIndex: 1,
      })
      .returning();

    courseId = newCourse.id;
    console.log(`✅ Created test course`);
  }

  // 4. Create test lesson
  const [existingLesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.title, 'Test Lesson for Feature 67'))
    .limit(1);

  let lessonId: string;

  if (existingLesson) {
    lessonId = existingLesson.id;
    console.log(`✅ Using existing lesson: Test Lesson for Feature 67`);
  } else {
    const [newLesson] = await db
      .insert(lessons)
      .values({
        courseId,
        title: 'Test Lesson for Feature 67',
        content: 'This is a test lesson for verifying that lesson progress saves correctly to the database.',
        durationMinutes: 30,
        orderIndex: 1,
        videoUrl: null,
      })
      .returning();

    lessonId = newLesson.id;
    console.log(`✅ Created test lesson`);
  }

  // 5. Create or verify enrollment
  const [existingEnrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, userId))
    .limit(1);

  if (existingEnrollment) {
    console.log(`✅ User already enrolled in program`);
  } else {
    await db
      .insert(enrollments)
      .values({
        userId,
        programId,
        status: 'active',
        progressPercentage: 0,
      });

    console.log(`✅ Created enrollment for user`);
  }

  console.log('\n=== Test Data Setup Complete ===');
  console.log(`User Email: ${email}`);
  console.log(`User Password: TestPassword123!`);
  console.log(`Lesson URL: http://localhost:3000/lessons/${lessonId}`);
  console.log('\nYou can now login and navigate to the lesson to test progress saving.');
}

setupTestData()
  .then(() => {
    console.log('\n✅ Setup complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  });
