import { db } from './lib/db/drizzle';
import { programs, courses, lessons } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function getLessonsCount() {
  const programCourses = await db
    .select()
    .from(courses)
    .where(eq(courses.programId, 'c0a328c2-c77e-478d-8962-154cee846d01'));

  console.log('Program Test Program 160-A has ' + programCourses.length + ' courses');

  for (const course of programCourses) {
    const courseLessons = await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, course.id));

    console.log('  Course: ' + course.title);
    console.log('    Lessons: ' + courseLessons.length);
    courseLessons.forEach(l => console.log('      - ' + l.title + ' (ID: ' + l.id + ')'));
  }

  process.exit(0);
}

getLessonsCount().catch(console.error);
