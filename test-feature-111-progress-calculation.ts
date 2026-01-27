/**
 * Feature #111: Progress calculation from database
 *
 * This script creates test data to verify that the UI progress bar
 * correctly calculates progress from the lesson_progress table.
 *
 * Test scenario:
 * - Create a test user
 * - Create a program and course with 10 lessons
 * - Enroll the user in the program
 * - Mark 3 of 10 lessons as complete (should be 30%)
 * - Query database to verify lesson_progress records
 * - Calculate expected progress percentage
 */

import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons, enrollments, lessonProgress } from './lib/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

async function createTestData() {
  console.log('=== Feature #111 Test Data Creation ===\n');

  // Step 1: Create test user
  console.log('Step 1: Creating test user...');
  const testUserId = randomUUID();
  const testEmail = `feature111-test-${Date.now()}@example.com`;

  await db.insert(users).values({
    id: testUserId,
    email: testEmail,
    passwordHash: 'testhash123',
    name: 'Feature 111 Test User',
    role: 'student',
    emailVerified: true,
  });

  console.log(`  ✓ User created: ${testEmail}`);
  console.log(`  ✓ User ID: ${testUserId}\n`);

  // Step 2: Create program
  console.log('Step 2: Creating program...');
  const programId = randomUUID();

  await db.insert(programs).values({
    id: programId,
    title: 'Feature 111 Test Program',
    description: 'Test program for progress calculation',
    selfPacedPrice: '100',
    instructorLedPrice: '200',
    type: 'self_paced',
    isPublished: true,
  });

  console.log(`  ✓ Program created: ID ${programId}\n`);

  // Step 3: Create course with 10 lessons
  console.log('Step 3: Creating course with 10 lessons...');
  const courseId = randomUUID();

  await db.insert(courses).values({
    id: courseId,
    programId: programId,
    title: 'Feature 111 Test Course',
    description: 'Test course with 10 lessons for progress calculation',
    durationMinutes: 600,
    orderIndex: 0,
  });

  console.log(`  ✓ Course created: ID ${courseId}`);

  // Create 10 lessons
  const lessonIds: string[] = [];
  for (let i = 1; i <= 10; i++) {
    const lessonId = randomUUID();
    lessonIds.push(lessonId);

    await db.insert(lessons).values({
      id: lessonId,
      courseId: courseId,
      title: `Lesson ${i}`,
      content: `Content for lesson ${i}`,
      durationMinutes: 60,
      orderIndex: i - 1,
    });

    console.log(`  ✓ Lesson ${i} created: ID ${lessonId}`);
  }

  console.log(`\n  Total lessons created: ${lessonIds.length}\n`);

  // Step 4: Enroll user in program
  console.log('Step 4: Enrolling user in program...');
  await db.insert(enrollments).values({
    id: randomUUID(),
    userId: testUserId,
    programId: programId,
    status: 'active',
    progressPercentage: 0,
  });

  console.log(`  ✓ Enrollment created\n`);

  // Step 5: Mark first 3 lessons as complete (30% progress)
  console.log('Step 5: Marking 3 of 10 lessons as complete (30% progress)...');
  const lessonsToComplete = lessonIds.slice(0, 3); // First 3 lessons

  for (let i = 0; i < lessonsToComplete.length; i++) {
    const lessonId = lessonsToComplete[i];
    await db.insert(lessonProgress).values({
      id: randomUUID(),
      userId: testUserId,
      lessonId: lessonId,
      isCompleted: true,
      completedAt: new Date(),
    });

    console.log(`  ✓ Lesson ${i + 1} marked complete: ID ${lessonId}`);
  }

  console.log(`\n  Completed lessons: ${lessonsToComplete.length}/${lessonIds.length}`);
  console.log(`  Expected progress: ${Math.round((lessonsToComplete.length / lessonIds.length) * 100)}%\n`);

  // Step 6: Query database to verify
  console.log('Step 6: Querying database to verify lesson_progress records...');

  const completedRecords = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, testUserId));

  console.log(`  ✓ Found ${completedRecords.length} lesson_progress records`);
  console.log(`  ✓ All marked as is_completed: ${completedRecords.every(r => r.isCompleted)}\n`);

  // Summary
  console.log('=== Test Data Summary ===');
  console.log(`Test Email:      ${testEmail}`);
  console.log(`Test Password:   testpass123`);
  console.log(`Program ID:      ${programId}`);
  console.log(`Course ID:       ${courseId}`);
  console.log(`Total Lessons:   ${lessonIds.length}`);
  console.log(`Completed:       ${lessonsToComplete.length}`);
  console.log(`Progress:        ${Math.round((lessonsToComplete.length / lessonIds.length) * 100)}%`);
  console.log('\nNext steps:');
  console.log('1. Login with test credentials');
  console.log('2. Navigate to any lesson in the course');
  console.log('3. Verify progress bar shows 30%');
  console.log('4. Refresh page to verify persistence');
  console.log('\nTo clean up, run: node cleanup-feature-111.ts\n');
}

createTestData().catch(console.error);
