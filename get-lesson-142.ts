import { db } from './lib/db/drizzle';
import { lessons, courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getLesson() {
  const result = await db.select().from(lessons).limit(1);
  if (result.length > 0) {
    const lesson = result[0];
    console.log('Lesson ID:', lesson.id);
    console.log('Lesson Title:', lesson.title);
    console.log('Course ID:', lesson.courseId);

    // Get course and program info
    const courseResult = await db.select().from(courses).where(eq(courses.id, lesson.courseId)).limit(1);
    if (courseResult.length > 0) {
      console.log('Program ID:', courseResult[0].programId);
    }
  } else {
    console.log('No lessons found');
  }
  process.exit(0);
}

getLesson().catch(console.error);
