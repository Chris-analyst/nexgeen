import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function addTestPrerequisites() {
  console.log('Adding test prerequisites to courses...');

  try {
    // Get all courses
    const allCourses = await db.select({ id: courses.id, title: courses.title }).from(courses);

    if (allCourses.length === 0) {
      console.log('No courses found in database');
      process.exit(0);
    }

    console.log(`Found ${allCourses.length} courses`);

    // Add prerequisites to the second course (if it exists)
    if (allCourses.length > 1) {
      const courseToUpdate = allCourses[1];

      await db
        .update(courses)
        .set({
          prerequisites: [
            { requirement: 'Basic understanding of CAD principles' },
            { requirement: 'Familiarity with engineering drawings' },
            { courseId: allCourses[0].id }, // Reference to first course
          ],
        })
        .where(eq(courses.id, courseToUpdate.id));

      console.log(`✅ Added prerequisites to course: ${courseToUpdate.title}`);
      console.log('   - Basic understanding of CAD principles');
      console.log('   - Familiarity with engineering drawings');
      console.log(`   - Prerequisite course: ${allCourses[0].title}`);
    }

    // Add text-only prerequisites to the third course (if it exists)
    if (allCourses.length > 2) {
      const courseToUpdate = allCourses[2];

      await db
        .update(courses)
        .set({
          prerequisites: [
            { requirement: 'Intermediate JavaScript knowledge' },
            { requirement: 'Understanding of React basics' },
            { requirement: 'Familiarity with TypeScript' },
          ],
        })
        .where(eq(courses.id, courseToUpdate.id));

      console.log(`\n✅ Added prerequisites to course: ${courseToUpdate.title}`);
      console.log('   - Intermediate JavaScript knowledge');
      console.log('   - Understanding of React basics');
      console.log('   - Familiarity with TypeScript');
    }

    console.log('\n✅ Test prerequisites added successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding test prerequisites:', error);
    process.exit(1);
  }
}

addTestPrerequisites();
