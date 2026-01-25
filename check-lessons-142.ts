import { db } from './lib/db/drizzle';
import { lessons, courses, programs, enrollments } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkLessons() {
  console.log('Checking for lessons in database...\n');

  // Get all lessons with their course and program info
  const allLessons = await db
    .select({
      id: lessons.id,
      title: lessons.title,
      courseId: lessons.courseId,
      courseTitle: courses.title,
      programId: programs.id,
      programTitle: programs.title,
      selfPacedPrice: programs.selfPacedPrice,
    })
    .from(lessons)
    .innerJoin(courses, eq(lessons.courseId, courses.id))
    .innerJoin(programs, eq(courses.programId, programs.id))
    .limit(10);

  console.log(`Found ${allLessons.length} lessons:\n`);
  allLessons.forEach((lesson, idx) => {
    console.log(`${idx + 1}. Lesson: ${lesson.title}`);
    console.log(`   ID: ${lesson.id}`);
    console.log(`   Course: ${lesson.courseTitle}`);
    console.log(`   Program: ${lesson.programTitle}`);
    console.log(`   Program ID: ${lesson.programId}`);
    console.log(`   Price: $${lesson.selfPacedPrice}`);
    console.log('');
  });

  // Check for enrollments
  const allEnrollments = await db.select().from(enrollments).limit(5);
  console.log(`\nFound ${allEnrollments.length} enrollments:\n`);
  allEnrollments.forEach((enr, idx) => {
    console.log(`${idx + 1}. User: ${enr.userId}, Program: ${enr.programId}`);
    console.log(`   Status: ${enr.status}, Progress: ${enr.progressPercentage}%`);
  });
}

checkLessons().catch(console.error);
