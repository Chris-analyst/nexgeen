import { db } from './db/index';
import { courses } from './db/schema';

async function main() {
  const courseList = await db.select({
    id: courses.id,
    title: courses.title,
    programId: courses.programId
  }).from(courses).limit(5);

  console.log('Courses found:', JSON.stringify(courseList, null, 2));
  process.exit(0);
}

main();
