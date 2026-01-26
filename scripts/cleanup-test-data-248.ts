import { db } from './lib/db/drizzle';
import { users, enrollments, programs, courses, lessons, lessonProgress } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupTestData248() {
  console.log('Cleaning up test data for Feature #248: Export students report');

  const testEmails = [
    'test-248-student1@example.com',
    'test-248-student2@example.com',
    'test-248-student3@example.com',
    'test-248-student4@example.com',
  ];

  // First, get the test program
  const testPrograms = await db.select().from(programs).where(eq(programs.title, 'Test Program 248'));

  if (testPrograms.length > 0) {
    const testProgram = testPrograms[0];

    // Delete lesson progress for test users
    for (const email of testEmails) {
      const testUsers = await db.select().from(users).where(eq(users.email, email));
      if (testUsers.length > 0) {
        const userId = testUsers[0].id;

        // Get lessons in this program's courses
        const programLessons = await db.select({ id: lessons.id })
          .from(lessons)
          .innerJoin(courses, eq(lessons.courseId, courses.id))
          .where(eq(courses.programId, testProgram.id));

        for (const lesson of programLessons) {
          await db.delete(lessonProgress).where(
            eq(lessonProgress.lessonId, lesson.id)
          );
        }

        // Delete enrollments
        await db.delete(enrollments).where(eq(enrollments.userId, userId));

        // Delete user
        await db.delete(users).where(eq(users.id, userId));
        console.log(`Deleted user: ${email}`);
      }
    }

    // Delete lessons
    const programCourses = await db.select().from(courses).where(eq(courses.programId, testProgram.id));
    for (const course of programCourses) {
      await db.delete(lessons).where(eq(lessons.courseId, course.id));
    }

    // Delete courses
    await db.delete(courses).where(eq(courses.programId, testProgram.id));

    // Delete program
    await db.delete(programs).where(eq(programs.id, testProgram.id));
    console.log('Deleted test program and related data');
  }

  console.log('Test data cleanup complete!');
  process.exit(0);
}

cleanupTestData248().catch(console.error);
