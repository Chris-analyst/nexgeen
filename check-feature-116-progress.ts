import { db } from './lib/db/drizzle';
import { lessonProgress, enrollments, lessons, courses } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function checkProgress() {
  const userId = '4de568e5-1e68-4fd8-9abc-c666666d0cee';
  const lessonId = '8fb5b919-7a08-414a-9ac9-5142079c9414';
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  console.log('Checking lesson progress after marking complete...\n');

  // Check lesson_progress table
  const [progress] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, lessonId)
      )
    )
    .limit(1);

  if (progress) {
    console.log('✅ lesson_progress record found:');
    console.log(`  ID: ${progress.id}`);
    console.log(`  is_completed: ${progress.isCompleted ? '✅ TRUE' : '❌ FALSE'}`);
    console.log(`  completed_at: ${progress.completedAt}`);
  } else {
    console.log('❌ No lesson_progress record found');
  }

  // Check enrollment progress
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, userId),
        eq(enrollments.programId, programId)
      )
    )
    .limit(1);

  if (enrollment) {
    console.log('\n✅ Enrollment record found:');
    console.log(`  Progress: ${enrollment.progressPercentage}%`);
  }

  // Calculate expected progress
  const allLessons = await db
    .select({ id: lessons.id })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .where(eq(courses.programId, programId));

  const completedLessons = await db
    .select({ lessonId: lessonProgress.lessonId })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.isCompleted, true)
      )
    );

  const completedLessonIds = new Set(completedLessons.map(l => l.lessonId));
  const completedCount = allLessons.filter(lesson =>
    completedLessonIds.has(lesson.id)
  ).length;

  const expectedProgress = Math.round((completedCount / allLessons.length) * 100);

  console.log('\n📊 Progress calculation:');
  console.log(`  Total lessons in program: ${allLessons.length}`);
  console.log(`  Completed lessons: ${completedCount}`);
  console.log(`  Expected progress: ${expectedProgress}%`);
  console.log(`  Actual progress in DB: ${enrollment?.progressPercentage || 0}%`);

  if (enrollment?.progressPercentage === expectedProgress) {
    console.log('\n✅ Progress calculation is CORRECT!');
  } else {
    console.log('\n❌ Progress calculation MISMATCH!');
  }

  process.exit(0);
}

checkProgress().catch(console.error);
