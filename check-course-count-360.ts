import { db } from './db/index';
import { courses } from './db/schema';

async function checkCourses() {
  const allCourses = await db.select().from(courses);
  console.log('Total courses:', allCourses.length);
  console.log('Courses need pagination:', allCourses.length > 12);
  process.exit(0);
}

checkCourses().catch(console.error);
