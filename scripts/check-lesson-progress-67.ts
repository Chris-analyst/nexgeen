/**
 * Check lesson progress in database for Feature #67
 */

import { db } from '../lib/db/drizzle';
import { lessonProgress, users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkLessonProgress() {
  console.log('Checking lesson progress for Feature #67...\n');

  // Get the test user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'testuser67@example.com'))
    .limit(1);

  if (!user) {
    console.log('❌ Test user not found');
    process.exit(1);
  }

  console.log(`✅ Found user: ${user.email}`);
  console.log(`   User ID: ${user.id}\n`);

  // Get all lesson progress for this user
  const progressRecords = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, user.id));

  console.log(`Found ${progressRecords.length} lesson progress record(s):\n`);

  if (progressRecords.length === 0) {
    console.log('❌ No lesson progress records found');
    process.exit(1);
  }

  progressRecords.forEach((progress, index) => {
    console.log(`Record ${index + 1}:`);
    console.log(`  Lesson ID: ${progress.lessonId}`);
    console.log(`  is_completed: ${progress.isCompleted ? '✅ true' : '❌ false'}`);
    console.log(`  completed_at: ${progress.completedAt || 'null'}`);
    console.log('');
  });

  // Check if any lesson is completed
  const hasCompletedLesson = progressRecords.some(p => p.isCompleted === true);

  if (hasCompletedLesson) {
    console.log('✅ SUCCESS: At least one lesson is marked as completed in the database');
  } else {
    console.log('❌ FAILURE: No lessons are marked as completed');
    process.exit(1);
  }
}

checkLessonProgress()
  .then(() => {
    console.log('\n✅ Database check complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Error:', error);
    process.exit(1);
  });
