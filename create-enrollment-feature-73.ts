import { db } from './lib/db/drizzle';
import { enrollments, lessonProgress } from './lib/db/schema';

const TEST_USER_ID = '925a8654-bf33-480b-b72c-d8366103ee3c';
const PROGRAM_ID = 'c0a328c2-c77e-478d-8962-154cee846d01';
const LESSON_ID = '19a79335-1e4e-4457-9d14-7b8bf93c4b26';

async function createEnrollmentAndCompleteLessons() {
  // Create enrollment
  const [enrollment] = await db
    .insert(enrollments)
    .values({
      userId: TEST_USER_ID,
      programId: PROGRAM_ID,
      status: 'active',
      progressPercentage: 0,
      enrolledAt: new Date(),
    })
    .returning();

  console.log('Enrollment created:');
  console.log('  ID: ' + enrollment.id);
  console.log('  Status: ' + enrollment.status);
  console.log('  Progress: ' + enrollment.progressPercentage + '%');

  // Mark lesson as complete
  await db
    .insert(lessonProgress)
    .values({
      userId: TEST_USER_ID,
      lessonId: LESSON_ID,
      isCompleted: true,
      completedAt: new Date(),
    })
    .onConflictDoNothing(); // In case it already exists

  console.log('\nLesson marked as complete');

  // Update enrollment progress (this should trigger certificate generation)
  const { updateEnrollmentProgress } = await import('./lib/actions/certificates');
  const result = await updateEnrollmentProgress(enrollment.id);

  console.log('\nProgress update result:');
  console.log('  Success: ' + result.success);
  console.log('  Progress: ' + result.progressPercentage + '%');
  console.log('  Is Completed: ' + result.isCompleted);
  console.log('  Certificate Generated: ' + result.certificateGenerated);

  process.exit(0);
}

createEnrollmentAndCompleteLessons().catch(console.error);
