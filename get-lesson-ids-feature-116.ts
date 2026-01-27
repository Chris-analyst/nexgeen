import { db } from './lib/db/drizzle';
import { lessons, courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getLessons() {
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';
  const allLessons = await db
    .select({
      lessonId: lessons.id,
      lessonTitle: lessons.title,
      courseId: lessons.courseId,
      courseTitle: courses.title
    })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .where(eq(courses.programId, programId))
    .limit(5);

  console.log('Lessons in program:');
  for (const lesson of allLessons) {
    console.log(`Lesson: ${lesson.lessonTitle}`);
    console.log(`  ID: ${lesson.lessonId}`);
    console.log(`  URL: /lessons/${lesson.lessonId}`);
    console.log('');
  }
  process.exit(0);
}

getLessons().catch(console.error);
