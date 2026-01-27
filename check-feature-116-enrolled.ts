import { db } from './lib/db/drizzle';
import { users, enrollments, programs, courses, lessons, lessonProgress } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function check() {
  // Find a user with enrollments
  const enrolledUsers = await db
    .select({
      userId: users.id,
      email: users.email,
      name: users.name,
      enrollmentId: enrollments.id,
      programId: enrollments.programId,
      progress: enrollments.progressPercentage
    })
    .from(users)
    .innerJoin(enrollments, eq(users.id, enrollments.userId))
    .limit(5);

  if (enrolledUsers.length > 0) {
    console.log('Found enrolled users:');
    for (const user of enrolledUsers) {
      console.log(`- ${user.email} (ID: ${user.userId})`);
      console.log(`  Enrollment: ${user.enrollmentId}`);
      console.log(`  Program: ${user.programId}`);
      console.log(`  Progress: ${user.progress}%`);

      // Get lessons for this program
      const programLessons = await db
        .select({
          lessonId: lessons.id,
          lessonTitle: lessons.title,
          courseId: lessons.courseId
        })
        .from(lessons)
        .innerJoin(courses, eq(lessons.courseId, courses.id))
        .where(eq(courses.programId, user.programId as string))
        .limit(3);

      if (programLessons.length > 0) {
        console.log(`  Available lessons:`);
        for (const lesson of programLessons) {
          // Check if already completed
          const [progress] = await db
            .select()
            .from(lessonProgress)
            .where(
              and(
                eq(lessonProgress.userId, user.userId as string),
                eq(lessonProgress.lessonId, lesson.lessonId as string)
              )
            )
            .limit(1);

          const status = progress && progress.isCompleted ? '✓ COMPLETED' : '○ NOT DONE';
          console.log(`    ${status} - ${lesson.lessonTitle} (${lesson.lessonId})`);
        }
      }
      console.log('');
    }
  } else {
    console.log('No enrolled users found. Need to create test data.');
  }

  process.exit(0);
}

check().catch(console.error);
