import { db } from './drizzle';
import { courses } from './schema';
import { sql } from 'drizzle-orm';

async function updateCourseData() {
  try {
    console.log('Updating courses with levels and categories...');

    // Get all courses
    const allCourses = await db.select({ id: courses.id, title: courses.title }).from(courses);
    console.log(`Found ${allCourses.length} courses`);

    // Update courses with different levels and categories
    for (let i = 0; i < allCourses.length; i++) {
      const course = allCourses[i];
      const level: 'beginner' | 'intermediate' | 'advanced' =
        i % 3 === 0 ? 'beginner' : i % 3 === 1 ? 'intermediate' : 'advanced';

      let category: 'cad' | 'fea_analysis' | 'design' | 'programming' | 'management' | 'other';
      const catIndex = i % 6;
      if (catIndex === 0) category = 'cad';
      else if (catIndex === 1) category = 'fea_analysis';
      else if (catIndex === 2) category = 'design';
      else if (catIndex === 3) category = 'programming';
      else if (catIndex === 4) category = 'management';
      else category = 'other';

      await db
        .update(courses)
        .set({ level, category })
        .where(sql`id = ${course.id}`);

      console.log(`✓ Updated "${course.title}": ${level} / ${category}`);
    }

    console.log('Course data updated successfully!');
  } catch (error) {
    console.error('Update failed:', error);
    throw error;
  }
}

updateCourseData()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
