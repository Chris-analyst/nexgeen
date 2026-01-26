import { db } from '../drizzle';
import { sql } from 'drizzle-orm';

async function applyCourseRatingsMigration() {
  console.log('Applying course ratings migration...');

  try {
    // Add average_rating column to courses table
    await db.execute(sql`
      ALTER TABLE courses ADD COLUMN IF NOT EXISTS average_rating decimal(10, 2) NOT NULL DEFAULT 0
    `);
    console.log('✓ Added average_rating column');

    // Add review_count column to courses table
    await db.execute(sql`
      ALTER TABLE courses ADD COLUMN IF NOT EXISTS review_count integer NOT NULL DEFAULT 0
    `);
    console.log('✓ Added review_count column');

    // Add comments
    await db.execute(sql`
      COMMENT ON COLUMN courses.average_rating IS 'Average rating from 1-5 stars, calculated from reviews'
    `);
    await db.execute(sql`
      COMMENT ON COLUMN courses.review_count IS 'Total number of reviews for this course'
    `);
    console.log('✓ Added column comments');

    // Create course_reviews table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS course_reviews (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment text,
        is_verified boolean NOT NULL DEFAULT FALSE,
        created_at timestamp NOT NULL DEFAULT NOW(),
        updated_at timestamp NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✓ Created course_reviews table');

    // Create indexes
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS course_reviews_course_id_idx ON course_reviews(course_id)
    `);
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS course_reviews_user_id_idx ON course_reviews(user_id)
    `);
    console.log('✓ Created indexes');

    // Create unique constraint
    await db.execute(sql`
      CREATE UNIQUE INDEX IF NOT EXISTS course_reviews_user_course_unique
      ON course_reviews(user_id, course_id)
    `);
    console.log('✓ Created unique constraint');

    // Add table comment
    await db.execute(sql`
      COMMENT ON TABLE course_reviews IS 'Reviews and ratings for courses'
    `);
    await db.execute(sql`
      COMMENT ON COLUMN course_reviews.rating IS 'Rating from 1-5 stars'
    `);
    await db.execute(sql`
      COMMENT ON COLUMN course_reviews.comment IS 'Optional review comment'
    `);
    await db.execute(sql`
      COMMENT ON COLUMN course_reviews.is_verified IS 'Whether the user completed the course (verified purchaser)'
    `);
    console.log('✓ Added table comments');

    console.log('\n✅ Course ratings migration applied successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

applyCourseRatingsMigration()
  .then(() => {
    console.log('\nDone!');
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
