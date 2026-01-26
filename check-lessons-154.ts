import { db } from './lib/db/setup.js';
import { lessons, lessonProgress } from './lib/db/schema.js';
import { eq } from 'drizzle-orm';

async function checkData() {
  // Get a lesson to test with
  const allLessons = await db.select().from(lessons).limit(5);
  console.log('Available lessons:');
  allLessons.forEach(l => {
    console.log(`  - ${l.id}: ${l.title} (Course: ${l.courseId})`);
  });

  if (allLessons.length > 0) {
    const testLesson = allLessons[0];
    console.log(`\nTest lesson selected: ${testLesson.id}`);
    console.log(`Title: ${testLesson.title}`);
    console.log(`Course ID: ${testLesson.courseId}`);

    // Check existing progress
    const progress = await db.select().from(lessonProgress).where(eq(lessonProgress.lessonId, testLesson.id));
    console.log(`\nExisting progress records for this lesson: ${progress.length}`);
  }
}

checkData().catch(console.error);
