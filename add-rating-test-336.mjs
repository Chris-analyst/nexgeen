import pg from 'pg';

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://chrisnjonjo@localhost:5432/nexgeen',
});

async function addRatingToCourse() {
  const client = await pool.connect();

  try {
    console.log('Adding test rating to Feature 86 Test Course...\n');

    // Find the Feature 86 Test Course
    const courseResult = await client.query(
      `SELECT id, title, average_rating, review_count
       FROM courses
       WHERE title = 'Feature 86 Test Course'
       LIMIT 1`
    );

    if (courseResult.rows.length === 0) {
      console.log('ERROR: Feature 86 Test Course not found!');
      process.exit(1);
    }

    const course = courseResult.rows[0];
    console.log(`Found course: ${course.title}`);
    console.log(`Current rating: ${course.average_rating}/5 (${course.review_count} reviews)\n`);

    // Update with test rating: 4.5/5 with 120 reviews
    await client.query(
      `UPDATE courses
       SET average_rating = 4.5,
           review_count = 120
       WHERE id = $1`,
      [course.id]
    );

    console.log('✅ Updated course with rating: 4.5/5 (120 reviews)\n');

    // Verify the update
    const verifyResult = await client.query(
      `SELECT average_rating, review_count
       FROM courses
       WHERE id = $1`,
      [course.id]
    );

    const updated = verifyResult.rows[0];
    console.log('Verification:');
    console.log(`  average_rating: ${updated.average_rating}`);
    console.log(`  review_count: ${updated.review_count}\n`);

    console.log('Test data ready for Feature #336 regression test!');
    console.log('The course modal should now display: ⭐⭐⭐⭐⭐ 4.5 (120 reviews)');

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

addRatingToCourse();
