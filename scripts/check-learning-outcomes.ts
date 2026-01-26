import { client, db } from '../lib/db/drizzle';
import { courses } from '../lib/db/schema';

async function checkColumn() {
  try {
    // Check if column exists
    const columns = await client`
      SELECT column_name, data_type
      FROM information_schema.columns
      WHERE table_name = 'courses'
      AND column_name = 'learning_outcomes';
    `;

    console.log('Column exists:', columns.length > 0);
    if (columns.length > 0) {
      console.log('Column details:', columns[0]);
    }

    // Get a course and check if it has learning outcomes
    const course = await db.select({
      id: courses.id,
      title: courses.title,
      learningOutcomes: courses.learningOutcomes
    }).from(courses).limit(1);

    console.log('\nSample course:', JSON.stringify(course[0], null, 2));

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkColumn();
