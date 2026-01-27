/**
 * Feature #111 Database Verification Script
 *
 * Directly queries the database to verify progress calculation
 */

import { db } from './lib/db/drizzle';
import { lessonProgress, lessons, users } from './lib/db/schema';
import { eq, and, sql } from 'drizzle-orm';

async function checkProgress() {
  console.log('=== Feature #111 Database Progress Verification ===\n');

  // Find test user
  const testUsers = await db
    .select()
    .from(users)
    .where(sql`email LIKE 'feature111-test-%'`)
    .limit(1);

  if (testUsers.length === 0) {
    console.log('❌ No test user found. Run test-feature-111-progress-calculation.ts first.');
    return;
  }

  const user = testUsers[0];
  console.log(`✓ Found test user: ${user.email}`);
  console.log(`  User ID: ${user.id}\n`);

  // Get all lesson progress records for this user
  console.log('Querying lesson_progress table...');
  const progressRecords = await db
    .select({
      lessonId: lessonProgress.lessonId,
      isCompleted: lessonProgress.isCompleted,
      completedAt: lessonProgress.completedAt,
    })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, user.id));

  console.log(`✓ Found ${progressRecords.length} lesson_progress record(s)\n`);

  if (progressRecords.length === 0) {
    console.log('❌ No lesson progress records found.');
    return;
  }

  // Get lesson details for completed lessons
  const completedLessons = progressRecords.filter(r => r.isCompleted);
  console.log(`✓ Completed lessons: ${completedLessons.length}`);

  for (const record of completedLessons) {
    const lessonDetails = await db
      .select({ title: lessons.title, courseId: lessons.courseId })
      .from(lessons)
      .where(eq(lessons.id, record.lessonId))
      .limit(1);

    if (lessonDetails.length > 0) {
      console.log(`  - ${lessonDetails[0].title} (completed at: ${record.completedAt?.toISOString()})`);
    }
  }

  console.log('\n');

  // Get total lessons in the course
  if (completedLessons.length > 0) {
    const firstLessonDetails = await db
      .select({ courseId: lessons.courseId })
      .from(lessons)
      .where(eq(lessons.id, completedLessons[0].lessonId))
      .limit(1);

    if (firstLessonDetails.length > 0) {
      const courseId = firstLessonDetails[0].courseId;

      const allLessons = await db
        .select({ id: lessons.id })
        .from(lessons)
        .where(eq(lessons.courseId, courseId));

      const totalLessons = allLessons.length;
      const completedCount = completedLessons.length;
      const progressPercentage = Math.round((completedCount / totalLessons) * 100);

      console.log('=== Progress Calculation ===');
      console.log(`Total Lessons:     ${totalLessons}`);
      console.log(`Completed Lessons: ${completedCount}`);
      console.log(`Progress:          ${progressPercentage}%`);
      console.log(`Formula:           ${completedCount} / ${totalLessons} * 100 = ${progressPercentage}%`);
      console.log('\n✓ Expected progress bar should show: ' + progressPercentage + '%\n');
    }
  }

  console.log('=== Verification Complete ===');
  console.log('\nNext: Navigate to a lesson page in the browser and verify');
  console.log('the progress bar shows the percentage calculated above.\n');
}

checkProgress().catch(console.error);
