import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';

async function main() {
  const allCourses = await db.select().from(courses);
  console.log(`Found ${allCourses.length} courses`);

  if (allCourses.length > 0) {
    const course = allCourses[0];
    console.log(`\nFirst course: ${course.title}`);
    console.log(`Program ID: ${course.programId}`);
    console.log(`Level: ${course.level}`);
    console.log(`Category: ${course.category}`);
    console.log(`Duration: ${course.durationMinutes} minutes`);
    console.log(`Language: ${course.language}`);
    console.log(`Certificate: ${course.hasCertificate ? 'Yes' : 'No'}`);
  }

  process.exit(0);
}

main().catch(console.error);
