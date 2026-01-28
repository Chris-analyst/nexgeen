/**
 * Check lesson progress for Feature #67 regression test
 */

import { db } from './lib/db/drizzle';
import { lessonProgress } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkLessonProgress() {
  const lessonId = '456bdef3-b9ea-4793-be3e-a68a54b3e2de';
  const userId = 'adf638c4-1792-4cb0-9480-af80053ecdff';

  const progressRecords = await db.select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId));

  console.log('Found', progressRecords.length, 'progress record(s) for lesson:', lessonId);

  if (progressRecords.length > 0) {
    for (const record of progressRecords) {
      console.log('\nLesson Progress Record:');
      console.log('- ID:', record.id);
      console.log('- User ID:', record.userId);
      console.log('- Lesson ID:', record.lessonId);
      console.log('- Is Completed:', record.isCompleted);
      console.log('- Completed At:', record.completedAt);

      if (record.userId === userId) {
        console.log('\n✅ CORRECT: Progress record found for test user');
        if (record.isCompleted === true) {
          console.log('✅ PASS: is_completed = true');
        } else {
          console.log('❌ FAIL: is_completed = false (expected true)');
        }
      }
    }
  } else {
    console.log('\n❌ FAIL: No progress record found');
  }

  process.exit(0);
}

checkLessonProgress().catch(console.error);
