import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';

/**
 * Check existing course levels
 */
async function checkCourseLevels() {
  const allCourses = await db
    .select({
      id: courses.id,
      title: courses.title,
      level: courses.level
    })
    .from(courses)
    .limit(15);

  console.log('📚 Existing Course Levels:\n');
  allCourses.forEach((course) => {
    console.log(`ID: ${course.id}`);
    console.log(`Title: ${course.title}`);
    console.log(`Level: ${course.level}`);
    console.log('---');
  });
}

checkCourseLevels();
