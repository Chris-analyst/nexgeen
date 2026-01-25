import { db } from './lib/db/drizzle';
import { lessons, lessonProgress, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function debug() {
  const lessonId = 'a7a16836-a0ad-4139-8edf-9cb0e9a2fe14';

  console.log('Fetching lesson data...');
  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);

  if (!lesson) {
    console.log('❌ Lesson not found');
    return;
  }

  console.log('✅ Lesson found:');
  console.log('  ID:', lesson.id);
  console.log('  Title:', lesson.title);
  console.log('  Content:', lesson.content?.substring(0, 50) + '...');
  console.log('  Video URL:', lesson.videoUrl || 'NULL');
  console.log('  Duration:', lesson.durationMinutes);
  console.log('  Resources:', lesson.resources);
  console.log('  Course ID:', lesson.courseId);
  console.log('  Order:', lesson.orderIndex);
  console.log('  Created:', lesson.createdAt);
  console.log('  Updated:', lesson.updatedAt);

  console.log('\nFetching test user...');
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature154-test@example.com'))
    .limit(1);

  if (!user) {
    console.log('❌ User not found');
    return;
  }

  console.log('✅ User found:', user.id);

  console.log('\nFetching lesson progress...');
  const [progress] = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.lessonId, lessonId))
    .limit(1);

  if (!progress) {
    console.log('✅ No progress found (expected for first test)');
  } else {
    console.log('✅ Progress found:');
    console.log('  ID:', progress.id);
    console.log('  User ID:', progress.userId);
    console.log('  Lesson ID:', progress.lessonId);
    console.log('  Completed:', progress.isCompleted);
    console.log('  Completed At:', progress.completedAt);
  }
}

debug().catch(console.error);
