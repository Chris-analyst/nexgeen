import { db } from './lib/db/drizzle';
import { users, enrollments, lessonProgress, lessons, courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkProgress() {
  console.log('🔍 Checking Feature #86 implementation...\n');

  // 1. Get the test user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature86_test@example.com'))
    .limit(1);

  if (!user) {
    console.log('❌ Test user not found. Run create-test-data-feature-86.ts first.');
    process.exit(1);
  }

  console.log('✅ User found:', user.email);
  console.log('User ID:', user.id);

  // 2. Check enrollment
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id))
    .limit(1);

  if (!enrollment) {
    console.log('❌ Enrollment not found');
    process.exit(1);
  }

  console.log('\n✅ Enrollment found:');
  console.log('  - Program ID:', enrollment.programId);
  console.log('  - Status:', enrollment.status);
  console.log('  - Progress:', enrollment.progressPercentage + '%');

  // 3. Get all lessons in the program
  const [course] = await db
    .select()
    .from(courses)
    .where(eq(courses.programId, enrollment.programId))
    .limit(1);

  if (course) {
    const allLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, course.id));

    console.log('\n✅ Course:', course.title);
    console.log('  - Total lessons:', allLessons.length);

    allLessons.forEach((lesson, index) => {
      console.log(`    ${index + 1}. ${lesson.title} (ID: ${lesson.id})`);
    });
  }

  // 4. Check lesson progress
  const progress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, user.id));

  console.log('\n✅ Lesson progress records:', progress.length);
  progress.forEach(p => {
    console.log(`  - Lesson ID: ${p.lessonId}`);
    console.log(`    Completed: ${p.isCompleted}`);
    console.log(`    Completed At: ${p.completedAt}`);
  });

  console.log('\n✅ Ready to test! You can now:');
  console.log('1. Sign in at: http://localhost:3000/(login)/sign-in/page');
  console.log('2. Navigate to the first lesson');
  console.log('3. Mark lessons as complete');
  console.log('4. Watch the progress bar update');
}

checkProgress()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  });
