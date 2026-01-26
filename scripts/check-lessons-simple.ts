import { db } from './lib/db/drizzle';
import { lessons, courses, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
  const lessons_data = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      courseId: lessons.courseId,
      courseTitle: courses.title,
      programId: programs.id,
      programTitle: programs.title,
    })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .innerJoin(programs, eq(courses.programId, programs.id))
    .limit(1);

  console.log('LESSON DATA:', JSON.stringify(lessons_data, null, 2));
}

main().catch(console.error);
