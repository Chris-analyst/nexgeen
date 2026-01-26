/**
 * Create test data for Feature #236: Concurrent lesson completion handling
 */

import { db } from '@/lib/db/drizzle';
import { users, programs, courses, lessons, enrollments, lessonProgress } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const TEST_USER_EMAIL = 'feature_236_test@example.com';
const TEST_USER_PASSWORD = 'TestPassword123!';

async function createTestData() {
  console.log('Creating test data for Feature #236...');

  // 1. Create test user
  console.log('\n1. Creating test user...');
  const passwordHash = await bcrypt.hash(TEST_USER_PASSWORD, 10);

  const [user] = await db.insert(users).values({
    name: 'Feature 236 Test User',
    email: TEST_USER_EMAIL,
    passwordHash,
    role: 'student',
  }).onConflictDoNothing().returning();

  if (!user) {
    console.log('User already exists, fetching...');
    const [existingUser] = await db.select().from(users).where(eq(users.email, TEST_USER_EMAIL)).limit(1);
    if (!existingUser) {
      throw new Error('Failed to get existing user');
    }
    user.id = existingUser.id;
  }

  console.log(`✅ User created: ${user.email} (ID: ${user.id})`);

  // 2. Create test program
  console.log('\n2. Creating test program...');
  const [program] = await db.insert(programs).values({
    title: 'Feature 236 Test Program',
    description: 'Program for testing concurrent lesson completion',
    selfPacedPrice: '99.00',
    type: 'self_paced',
    isPublished: true,
  }).onConflictDoNothing().returning();

  if (!program) {
    console.log('Program already exists, fetching...');
    const [existingProgram] = await db.select().from(programs).where(eq(programs.title, 'Feature 236 Test Program')).limit(1);
    if (!existingProgram) {
      throw new Error('Failed to get existing program');
    }
    program.id = existingProgram.id;
  }

  console.log(`✅ Program created: ${program.title} (ID: ${program.id})`);

  // 3. Create test course
  console.log('\n3. Creating test course...');
  const [course] = await db.insert(courses).values({
    programId: program.id,
    title: 'Feature 236 Test Course',
    description: 'Course for testing concurrent lesson completion',
    durationMinutes: 60,
    orderIndex: 0,
  }).onConflictDoNothing().returning();

  if (!course) {
    console.log('Course already exists, fetching...');
    const [existingCourse] = await db.select().from(courses).where(eq(courses.title, 'Feature 236 Test Course')).limit(1);
    if (!existingCourse) {
      throw new Error('Failed to get existing course');
    }
    course.id = existingCourse.id;
  }

  console.log(`✅ Course created: ${course.title} (ID: ${course.id})`);

  // 4. Create test lessons
  console.log('\n4. Creating test lessons...');
  const lessonsCreated = [];

  for (let i = 1; i <= 3; i++) {
    const [lesson] = await db.insert(lessons).values({
      courseId: course.id,
      title: `Feature 236 Test Lesson ${i}`,
      content: `This is test lesson ${i} for concurrent completion testing.`,
      durationMinutes: 20,
      orderIndex: i - 1,
    }).onConflictDoNothing().returning();

    if (!lesson) {
      const [existingLesson] = await db.select().from(lessons)
        .where(eq(lessons.title, `Feature 236 Test Lesson ${i}`))
        .limit(1);
      if (existingLesson) {
        lessonsCreated.push(existingLesson);
        console.log(`✅ Lesson ${i} already exists (ID: ${existingLesson.id})`);
        continue;
      }
    } else {
      lessonsCreated.push(lesson);
      console.log(`✅ Lesson ${i} created: ${lesson.title} (ID: ${lesson.id})`);
    }
  }

  // 5. Create enrollment
  console.log('\n5. Creating enrollment...');
  const [enrollment] = await db.insert(enrollments).values({
    userId: user.id,
    programId: program.id,
    status: 'active',
    progressPercentage: 0,
  }).onConflictDoNothing().returning();

  if (!enrollment) {
    console.log('Enrollment already exists, fetching...');
    const [existingEnrollment] = await db.select().from(enrollments)
      .where(eq(enrollments.userId, user.id))
      .limit(1);
    if (!existingEnrollment) {
      throw new Error('Failed to get existing enrollment');
    }
    enrollment.id = existingEnrollment.id;
  }

  console.log(`✅ Enrollment created (ID: ${enrollment.id})`);

  // 6. Clean up any existing progress for lessons 1 and 2 (for testing)
  console.log('\n6. Cleaning up existing progress for lessons 1 and 2...');
  await db.delete(lessonProgress).where(eq(lessonProgress.userId, user.id));
  console.log('✅ Existing progress cleared');

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('TEST DATA CREATED SUCCESSFULLY');
  console.log('='.repeat(80));
  console.log('\nLogin Credentials:');
  console.log(`  Email: ${TEST_USER_EMAIL}`);
  console.log(`  Password: ${TEST_USER_PASSWORD}`);
  console.log('\nTest Data:');
  console.log(`  User ID: ${user.id}`);
  console.log(`  Program ID: ${program.id}`);
  console.log(`  Course ID: ${course.id}`);
  console.log(`  Enrollment ID: ${enrollment.id}`);
  console.log('\nLessons Available for Testing:');
  lessonsCreated.forEach((lesson, index) => {
    console.log(`  Lesson ${index + 1}: ${lesson.title} (ID: ${lesson.id})`);
  });
  console.log('\n' + '='.repeat(80));
}

createTestData().catch(console.error);
