import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './drizzle/schema';
import { eq } from 'drizzle-orm';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://chrisnjonjo@localhost:5432/nexgeen',
});

const db = drizzle(pool, { schema });

async function addRatingToCourse() {
  try {
    console.log('Adding test rating to Feature 86 Test Course...\n');

    // Find the Feature 86 Test Course
    const courses = await db.query.courses.findMany({
      where: eq(schema.courses.title, 'Feature 86 Test Course'),
    });

    if (courses.length === 0) {
      console.log('ERROR: Feature 86 Test Course not found!');
      process.exit(1);
    }

    const course = courses[0];
    console.log(`Found course: ${course.title}`);
    console.log(`Current rating: ${course.averageRating}/5 (${course.reviewCount} reviews)\n`);

    // Update with test rating: 4.5/5 with 120 reviews
    await db.update(schema.courses)
      .set({
        averageRating: 4.5,
        reviewCount: 120,
      })
      .where(eq(schema.courses.id, course.id));

    console.log('✅ Updated course with rating: 4.5/5 (120 reviews)\n');

    // Verify the update
    const updatedCourses = await db.query.courses.findMany({
      where: eq(schema.courses.id, course.id),
    });

    const updated = updatedCourses[0];
    console.log('Verification:');
    console.log(`  average_rating: ${updated.averageRating}`);
    console.log(`  review_count: ${updated.reviewCount}\n`);

    console.log('Test data ready for Feature #336 regression test!');
    console.log('The course modal should now display: ⭐⭐⭐⭐⭐ 4.5 (120 reviews)');

    await pool.end();
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

addRatingToCourse();
