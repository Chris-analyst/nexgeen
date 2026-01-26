import { db } from './lib/db/drizzle';
import { users, programs, courses, lessons, enrollments, certificates, lessonProgress } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  console.log('🧹 Cleaning up Feature #231 test data...');

  try {
    const testEmail = 'regression-231-test-1769454470524@example.com';

    // Get test user
    const testUsers = await db.select().from(users).where(eq(users.email, testEmail));

    if (testUsers.length === 0) {
      console.log('✅ No test data found');
      return;
    }

    const testUser = testUsers[0];
    console.log('Deleting user:', testUser.email);

    // Delete certificates
    await db.delete(certificates).where(eq(certificates.userId, testUser.id));
    console.log('✅ Deleted certificates');

    // Delete lesson progress
    await db.delete(lessonProgress).where(eq(lessonProgress.userId, testUser.id));
    console.log('✅ Deleted lesson progress');

    // Delete enrollments
    await db.delete(enrollments).where(eq(enrollments.userId, testUser.id));
    console.log('✅ Deleted enrollments');

    // Delete lessons, courses, programs
    const userPrograms = await db.select().from(programs).where(eq(programs.createdBy, testUser.id));
    for (const program of userPrograms) {
      const programCourses = await db.select().from(courses).where(eq(courses.programId, program.id));
      for (const course of programCourses) {
        await db.delete(lessons).where(eq(lessons.courseId, course.id));
      }
      await db.delete(courses).where(eq(courses.programId, program.id));
    }
    await db.delete(programs).where(eq(programs.createdBy, testUser.id));
    console.log('✅ Deleted programs, courses, lessons');

    // Delete user
    await db.delete(users).where(eq(users.id, testUser.id));
    console.log('✅ Deleted user');

    console.log('\n✅ All test data cleaned up successfully\n');
  } catch (error) {
    console.error('❌ Cleanup error:', error);
    process.exit(1);
  }
}

cleanup();
