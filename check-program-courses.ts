import { db } from './lib/db/drizzle';
import { programs, courses } from './lib/db/schema';

async function findProgramWithCourses() {
  const allPrograms = await db.select().from(programs);

  console.log('Checking programs for courses...\n');

  for (const program of allPrograms) {
    const programCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, program.id));

    if (programCourses.length > 0) {
      console.log(`✅ ${program.title} (ID: ${program.id})`);
      console.log(`   Published: ${program.isPublished}`);
      console.log(`   Courses: ${programCourses.length}`);

      programCourses.forEach((course) => {
        console.log(`   - ${course.title}`);
        console.log(`     Level: ${course.level}`);
        console.log(`     Category: ${course.category}`);
        console.log(`     Duration: ${course.durationMinutes} minutes`);
        console.log(`     Language: ${course.language}`);
        console.log(`     Certificate: ${course.hasCertificate ? 'Yes' : 'No'}`);
      });

      console.log('');
      console.log('USE THIS PROGRAM ID:', program.id);
      break;
    }
  }

  process.exit(0);
}

findProgramWithCourses().catch(console.error);
