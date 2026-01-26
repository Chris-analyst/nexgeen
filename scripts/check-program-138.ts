import { db } from '@/lib/db/drizzle';
import { programs, courses, lessons } from '@/lib/db/schema';
import { eq, asc } from 'drizzle-orm';

async function checkProgramData() {
  const programId = '827911f6-3376-4e45-bf7b-3a7f7823bd41';

  console.log('Checking program data...');

  const [program] = await db
    .select()
    .from(programs)
    .where(eq(programs.id, programId))
    .limit(1);

  console.log('Program:', JSON.stringify(program, null, 2));

  const programCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.programId, programId))
    .orderBy(asc(courses.orderIndex));

  console.log('\nCourses:', JSON.stringify(programCourses, null, 2));

  for (const course of programCourses) {
    const courseLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, course.id))
      .orderBy(asc(lessons.orderIndex));

    console.log(`\nLessons for course ${course.title}:`, JSON.stringify(courseLessons, null, 2));
  }
}

checkProgramData()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
