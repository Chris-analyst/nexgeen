import { db } from './lib/db/drizzle';
import { enrollments, lessonProgress, certificates } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const TEST_USER_ID = '925a8654-bf33-480b-b72c-d8366103ee3c';
const PROGRAM_ID = 'c0a328c2-c77e-478d-8962-154cee846d01';
const LESSON_ID = '19a79335-1e4e-4457-9d14-7b8bf93c4b26';

async function checkAndUpdateEnrollment() {
  // Check existing enrollment
  const [enrollment] = await db
    .select()
    .from(enrollments)
    .where(
      and(
        eq(enrollments.userId, TEST_USER_ID),
        eq(enrollments.programId, PROGRAM_ID)
      )
    )
    .limit(1);

  if (!enrollment) {
    console.log('No enrollment found, creating one...');
    await db.insert(enrollments).values({
      userId: TEST_USER_ID,
      programId: PROGRAM_ID,
      status: 'active',
      progressPercentage: 0,
      enrolledAt: new Date(),
    });
  } else {
    console.log('Existing enrollment found:');
    console.log('  ID: ' + enrollment.id);
    console.log('  Status: ' + enrollment.status);
    console.log('  Progress: ' + enrollment.progressPercentage + '%');
  }

  // Check lesson progress
  const [progress] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, TEST_USER_ID),
        eq(lessonProgress.lessonId, LESSON_ID)
      )
    )
    .limit(1);

  if (!progress) {
    console.log('\nNo lesson progress found, marking lesson as complete...');
    await db.insert(lessonProgress).values({
      userId: TEST_USER_ID,
      lessonId: LESSON_ID,
      isCompleted: true,
      completedAt: new Date(),
    });
  } else {
    console.log('\nLesson progress found:');
    console.log('  Is Completed: ' + progress.isCompleted);
    console.log('  Completed At: ' + progress.completedAt);
  }

  // Check if certificate exists
  const [cert] = await db
    .select()
    .from(certificates)
    .where(
      and(
        eq(certificates.userId, TEST_USER_ID),
        eq(certificates.programId, PROGRAM_ID)
      )
    )
    .limit(1);

  if (cert) {
    console.log('\nCertificate already exists:');
    console.log('  ID: ' + cert.id);
    console.log('  URL: ' + cert.certificateUrl);
    console.log('  Issued At: ' + cert.issuedAt);
    console.log('\nThis is perfect for testing! We can verify it displays correctly.');
  } else {
    console.log('\nNo certificate found yet. Will trigger generation...');
  }

  process.exit(0);
}

checkAndUpdateEnrollment().catch(console.error);
