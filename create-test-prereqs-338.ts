import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestPrerequisites() {
  try {
    // Get all courses
    const allCourses = await db.select().from(courses).limit(10);

    if (allCourses.length < 2) {
      console.log('Need at least 2 courses to test prerequisites');
      return;
    }

    // Set prerequisites for the second course to include the first course
    const courseToUpdate = allCourses[1];
    const prerequisiteCourse = allCourses[0];

    const prerequisites = [
      { courseId: prerequisiteCourse.id },
      { requirement: 'Basic understanding of web development' },
      { requirement: 'Familiarity with HTML and CSS' }
    ];

    await db.update(courses)
      .set({ prerequisites })
      .where(eq(courses.id, courseToUpdate.id));

    console.log('✅ Created test prerequisites');
    console.log(`\nCourse: "${courseToUpdate.title}"`);
    console.log(`Program ID: ${courseToUpdate.programId}`);
    console.log(`\nPrerequisites added:`);
    console.log(`1. Course ID: ${prerequisiteCourse.id} (${prerequisiteCourse.title})`);
    console.log(`2. Basic understanding of web development`);
    console.log(`3. Familiarity with HTML and CSS`);
    console.log(`\nTest URL: http://localhost:3000/programs/${courseToUpdate.programId}`);

  } catch (error) {
    console.error('Error:', error);
  }
}

createTestPrerequisites();
