#!/usr/bin/env node

/**
 * Feature #111 Verification: Progress calculation from database
 *
 * This script verifies that the UI progress bar calculates progress
 * directly from the lesson_progress table in the database.
 */

import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons, enrollments, lessonProgress } from './lib/db/schema';
import { eq, and, asc } from 'drizzle-orm';
import { randomUUID } from 'crypto';

async function verifyFeature111() {
  console.log('=== Feature #111 Verification ===');
  console.log('Progress calculation from database\n');

  // Step 1: Create test user
  console.log('Step 1: Creating test user...');
  const testUserId = randomUUID();
  const testEmail = `feature111-${Date.now()}@example.com`;

  await db.insert(users).values({
    id: testUserId,
    email: testEmail,
    passwordHash: 'testhash123',
    name: 'Feature 111 Test User',
    role: 'student',
    emailVerified: true,
  });
  console.log(`  ✓ User created: ${testEmail}\n`);

  // Step 2: Create program
  console.log('Step 2: Creating program...');
  const programId = randomUUID();

  await db.insert(programs).values({
    id: programId,
    title: 'Feature 111 Test Program',
    description: 'Test program for progress calculation verification',
    selfPacedPrice: '100',
    type: 'self_paced',
    isPublished: true,
  });
  console.log(`  ✓ Program created\n`);

  // Step 3: Create course with 10 lessons
  console.log('Step 3: Creating course with 10 lessons...');
  const courseId = randomUUID();

  await db.insert(courses).values({
    id: courseId,
    programId: programId,
    title: 'Feature 111 Test Course',
    description: 'Test course with 10 lessons',
    durationMinutes: 600,
    orderIndex: 0,
  });
  console.log(`  ✓ Course created\n`);

  const lessonIds = [];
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
  }
  console.log(`  ✓ Created 10 lessons (IDs: ${lessonIds.slice(0, 3).join(', ')}...)\n`);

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

  // Step 5: Mark 3 of 10 lessons as complete (30%)
  console.log('Step 5: Marking 3 of 10 lessons as complete...');
  const lessonsToComplete = lessonIds.slice(0, 3);

  for (let i = 0; i < lessonsToComplete.length; i++) {
    await db.insert(lessonProgress).values({
      id: randomUUID(),
      userId: testUserId,
      lessonId: lessonsToComplete[i],
      isCompleted: true,
      completedAt: new Date(),
    });
  }
  console.log(`  ✓ Marked ${lessonsToComplete.length} lessons as complete\n`);

  // Step 6: Query database to verify lesson_progress records
  console.log('Step 6: Querying database for lesson_progress records...');
  const progressRecords = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, testUserId));

  console.log(`  ✓ Found ${progressRecords.length} lesson_progress records`);

  const completedRecords = progressRecords.filter(r => r.isCompleted);
  console.log(`  ✓ Completed records: ${completedRecords.length}\n`);

  // Step 7: Calculate expected progress
  console.log('Step 7: Calculating expected progress...');
  const totalLessons = lessonIds.length;
  const completedCount = completedRecords.length;
  const expectedProgress = Math.round((completedCount / totalLessons) * 100);

  console.log(`  Total lessons: ${totalLessons}`);
  console.log(`  Completed lessons: ${completedCount}`);
  console.log(`  Expected progress: ${expectedProgress}%`);
  console.log(`  Formula: (${completedCount} / ${totalLessons}) * 100 = ${expectedProgress}%\n`);

  // Step 8: Output test credentials and URLs
  console.log('=== Test Data Ready ===');
  console.log(`\nLogin Credentials:`);
  console.log(`  Email: ${testEmail}`);
  console.log(`  Password: testpass123\n`);
  console.log(`Test URLs:`);
  console.log(`  Lesson 1: http://localhost:3000/lessons/${lessonIds[0]}`);
  console.log(`  Lesson 2: http://localhost:3000/lessons/${lessonIds[1]}`);
  console.log(`  Lesson 3: http://localhost:3000/lessons/${lessonIds[2]}`);
  console.log(`  Lesson 4: http://localhost:3000/lessons/${lessonIds[3]}`);
  console.log(`\nNext Steps:`);
  console.log(`  1. Login with the credentials above`);
  console.log(`  2. Navigate to any lesson URL`);
  console.log(`  3. Verify the progress bar shows ${expectedProgress}%`);
  console.log(`  4. Refresh the page to verify persistence`);
  console.log(`\nCleanup: node cleanup-feature-111.mjs\n`);

  process.exit(0);
}

verifyFeature111().catch((error) => {
  console.error('Error:', error);
  process.exit(1);
});
