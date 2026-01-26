/**
 * Cleanup regression test data for Feature #231
 */

import { db } from './lib/db/drizzle';
import {
  users,
  programs,
  courses,
  lessons,
  enrollments,
  lessonProgress,
  certificates,
} from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const TEST_EMAIL = 'regression-231-test@example.com';

async function cleanupRegressionData() {
  console.log('\n' + '='.repeat(80));
  console.log('Cleaning up Feature #231 regression test data');
  console.log('='.repeat(80) + '\n');

  // Get test user
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, TEST_EMAIL))
    .limit(1);

  if (!user) {
    console.log('✓ No test data found (already cleaned)');
    return;
  }

  console.log(`Found test user: ${user.email}`);

  // Get certificates to delete
  const userCertificates = await db
    .select()
    .from(certificates)
    .where(eq(certificates.userId, user.id));

  console.log(`\nDeleting ${userCertificates.length} certificate(s)...`);
  for (const cert of userCertificates) {
    await db.delete(certificates).where(eq(certificates.id, cert.id));
    console.log(`  ✓ Deleted certificate: ${cert.id.slice(0, 8)}...`);
  }

  // Get enrollments to delete
  const userEnrollments = await db
    .select()
    .from(enrollments)
    .where(eq(enrollments.userId, user.id));

  console.log(`\nDeleting ${userEnrollments.length} enrollment(s)...`);
  for (const enrollment of userEnrollments) {
    await db.delete(enrollments).where(eq(enrollments.id, enrollment.id));
    console.log(`  ✓ Deleted enrollment: ${enrollment.id.slice(0, 8)}...`);
  }

  // Get lesson progress to delete
  const userProgress = await db
    .select()
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, user.id));

  console.log(`\nDeleting ${userProgress.length} lesson progress record(s)...`);
  for (const progress of userProgress) {
    await db.delete(lessonProgress).where(eq(lessonProgress.id, progress.id));
  }

  // Get programs created by test (check by title pattern)
  const testPrograms = await db
    .select()
    .from(programs)
    .where(eq(programs.title, 'Regression Test Program 231 - 1769422097361'));

  if (testPrograms.length > 0) {
    console.log(`\nDeleting ${testPrograms.length} test program(s)...`);
    for (const program of testPrograms) {
      // Get courses for this program
      const programCourses = await db
        .select()
        .from(courses)
        .where(eq(courses.programId, program.id));

      // Delete lessons for each course
      for (const course of programCourses) {
        const courseLessons = await db
          .select()
          .from(lessons)
          .where(eq(lessons.courseId, course.id));

        for (const lesson of courseLessons) {
          await db.delete(lessons).where(eq(lessons.id, lesson.id));
        }
        console.log(`  ✓ Deleted ${courseLessons.length} lesson(s)`);

        await db.delete(courses).where(eq(courses.id, course.id));
        console.log(`  ✓ Deleted course: ${course.title}`);
      }

      await db.delete(programs).where(eq(programs.id, program.id));
      console.log(`  ✓ Deleted program: ${program.title}`);
    }
  }

  // Finally delete the user
  console.log(`\nDeleting test user...`);
  await db.delete(users).where(eq(users.id, user.id));
  console.log(`  ✓ Deleted user: ${user.email}`);

  console.log('\n' + '='.repeat(80));
  console.log('✅ All regression test data cleaned up successfully');
  console.log('='.repeat(80) + '\n');
}

cleanupRegressionData()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  });
