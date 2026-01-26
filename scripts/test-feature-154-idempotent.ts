/**
 * Test script for Feature #154: Idempotent lesson complete
 *
 * This script will:
 * 1. Create a test user if needed
 * 2. Create a test lesson with course and program if needed
 * 3. Verify idempotent behavior when marking lesson as complete multiple times
 */

import { db } from './lib/db/drizzle';
import { users, lessons, courses, programs, lessonProgress, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const TEST_USER_EMAIL = 'feature154-test@example.com';
const TEST_USER_PASSWORD = 'password123';

async function setupTestData() {
  console.log('🔧 Setting up test data for Feature #154...\n');

  // 1. Create test user if not exists
  let [testUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_USER_EMAIL))
    .limit(1);

  if (!testUser) {
    const passwordHash = await bcrypt.hash(TEST_USER_PASSWORD, 10);
    [testUser] = await db.insert(users).values({
      email: TEST_USER_EMAIL,
      passwordHash,
      name: 'Feature 154 Test User',
      role: 'student',
      emailVerified: true,
    }).returning();
    console.log('✅ Created test user:', TEST_USER_EMAIL);
  } else {
    console.log('✅ Test user already exists:', TEST_USER_EMAIL);
  }

  // 2. Create test program if not exists
  let [testProgram] = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Feature 154 Test Program'))
    .limit(1);

  if (!testProgram) {
    [testProgram] = await db.insert(programs).values({
      title: 'Feature 154 Test Program',
      description: 'Test program for idempotent lesson complete feature',
      selfPacedPrice: '0',
      instructorLedPrice: '0',
      type: 'self_paced',
      isPublished: true,
    }).returning();
    console.log('✅ Created test program:', testProgram.id);
  } else {
    console.log('✅ Test program already exists:', testProgram.id);
  }

  // 3. Create test course if not exists
  let [testCourse] = await db
    .select()
    .from(courses)
    .where(eq(courses.title, 'Feature 154 Test Course'))
    .limit(1);

  if (!testCourse) {
    [testCourse] = await db.insert(courses).values({
      programId: testProgram.id,
      title: 'Feature 154 Test Course',
      description: 'Test course for idempotent lesson complete feature',
      durationMinutes: 60,
      orderIndex: 0,
    }).returning();
    console.log('✅ Created test course:', testCourse.id);
  } else {
    console.log('✅ Test course already exists:', testCourse.id);
  }

  // 4. Create test lesson if not exists
  let [testLesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.title, 'Feature 154 Test Lesson'))
    .limit(1);

  if (!testLesson) {
    [testLesson] = await db.insert(lessons).values({
      courseId: testCourse.id,
      title: 'Feature 154 Test Lesson',
      content: 'This is a test lesson for verifying idempotent completion behavior.',
      durationMinutes: 30,
      orderIndex: 0,
    }).returning();
    console.log('✅ Created test lesson:', testLesson.id);
  } else {
    console.log('✅ Test lesson already exists:', testLesson.id);
  }

  // 5. Enroll user in program if not enrolled
  let [enrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, testUser.id))
    .limit(1);

  if (!enrollment) {
    [enrollment] = await db.insert(enrollments).values({
      userId: testUser.id,
      programId: testProgram.id,
      status: 'active',
    }).returning();
    console.log('✅ Created enrollment:', enrollment.id);
  } else {
    console.log('✅ Enrollment already exists:', enrollment.id);
  }

  // 6. Clean up any existing progress for this lesson
  await db
    .delete(lessonProgress)
    .where(eq(lessonProgress.lessonId, testLesson.id));
  console.log('✅ Cleaned up existing lesson progress\n');

  console.log('╔═══════════════════════════════════════════════════════════════╗');
  console.log('║           TEST DATA READY FOR FEATURE #154                    ║');
  console.log('╚═══════════════════════════════════════════════════════════════╝\n');
  console.log('Test Credentials:');
  console.log('  Email:', TEST_USER_EMAIL);
  console.log('  Password:', TEST_USER_PASSWORD);
  console.log('\nTest URLs:');
  console.log('  Lesson Page:', `http://localhost:3000/lessons/${testLesson.id}`);
  console.log('  Sign-in:', `http://localhost:3000/sign-in?returnTo=%2Flessons%2F${testLesson.id}`);
  console.log('\n');

  return {
    user: testUser,
    lesson: testLesson,
    course: testCourse,
    program: testProgram,
  };
}

async function verifyIdempotencyInDatabase(userId: string, lessonId: string) {
  console.log('\n🔍 Verifying idempotency in database...\n');

  // Check how many progress records exist for this user-lesson pair
  const allProgress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));

  const specificProgress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId));

  console.log('Database State:');
  console.log(`  Total progress records for user: ${allProgress.length}`);
  console.log(`  Progress records for this lesson: ${specificProgress.length}`);

  if (specificProgress.length === 1) {
    const progress = specificProgress[0];
    console.log('\n✅ IDEMPOTENCY VERIFIED:');
    console.log(`  Only 1 record exists (no duplicates)`);
    console.log(`  is_completed: ${progress.isCompleted}`);
    console.log(`  completed_at: ${progress.completedAt}`);
  } else if (specificProgress.length === 0) {
    console.log('\n⚠️  No progress record found');
  } else {
    console.log('\n❌ IDEMPOTENCY FAILED:');
    console.log(`  Multiple records found: ${specificProgress.length}`);
    specificProgress.forEach((p, i) => {
      console.log(`  Record ${i + 1}: id=${p.id}, isCompleted=${p.isCompleted}, completedAt=${p.completedAt}`);
    });
  }

  return specificProgress;
}

async function main() {
  try {
    const testData = await setupTestData();

    console.log('╔═══════════════════════════════════════════════════════════════╗');
    console.log('║              NEXT STEPS FOR BROWSER TESTING                  ║');
    console.log('╚═══════════════════════════════════════════════════════════════╝\n');
    console.log('1. Login with the test credentials');
    console.log('2. Navigate to the lesson page');
    console.log('3. Click "Mark as Complete" button');
    console.log('4. Verify success message appears');
    console.log('5. Click "Mark as Complete" button AGAIN');
    console.log('6. Verify still shows success (idempotent)');
    console.log('7. Run this script again to verify database state\n');
    console.log('Or use the automated browser test script.\n');

    // Optionally verify current state
    await verifyIdempotencyInDatabase(testData.user.id, testData.lesson.id);

  } catch (error) {
    console.error('❌ Error setting up test data:', error);
    process.exit(1);
  }
}

main();
