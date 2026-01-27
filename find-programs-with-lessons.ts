import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function findProgramsWithLessons() {
  const programList = await db
    .select({
      programId: programs.id,
      programTitle: programs.title,
      isPublished: programs.isPublished,
      courseCount: programs.id, // placeholder
    })
    .from(programs)
    .where(eq(programs.isPublished, true))
    .limit(5);

  console.log('Published programs:\n');

  for (const program of programList) {
    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, program.programId));

    let totalLessons = 0;
    for (const course of programCourses) {
      const [lessonCount] = await db
        .select({ count: { count: BigInt(0) } })
        .from(lessons)
        .where(eq(lessons.courseId, course.id));
      totalLessons += Number(lessonCount.count);
    }

    console.log(`- ${program.programTitle}`);
    console.log(`  ID: ${program.programId}`);
    console.log(`  Courses: ${programCourses.length}`);
    console.log(`  Total Lessons: ${totalLessons}`);
    console.log('');
  }

  process.exit(0);
}

findProgramsWithLessons().catch(console.error);
