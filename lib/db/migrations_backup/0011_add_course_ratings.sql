-- Add course rating fields and course_reviews table
-- Feature #336: Course modal displays course rating (if available)

-- Add rating columns to courses table
ALTER TABLE courses ADD COLUMN IF NOT EXISTS average_rating decimal(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS review_count integer NOT NULL DEFAULT 0;

-- Add comments for documentation
COMMENT ON COLUMN courses.average_rating IS 'Average rating from 1-5 stars, calculated from reviews';
COMMENT ON COLUMN courses.review_count IS 'Total number of reviews for this course';

-- Create course_reviews table
CREATE TABLE IF NOT EXISTS course_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  is_verified boolean NOT NULL DEFAULT FALSE,
  created_at timestamp NOT NULL DEFAULT NOW(),
  updated_at timestamp NOT NULL DEFAULT NOW()
);

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS course_reviews_course_id_idx ON course_reviews(course_id);
CREATE INDEX IF NOT EXISTS course_reviews_user_id_idx ON course_reviews(user_id);

-- Add unique constraint to prevent duplicate reviews (one review per user per course)
CREATE UNIQUE INDEX IF NOT EXISTS course_reviews_user_course_unique ON course_reviews(user_id, course_id);

-- Add comments for documentation
COMMENT ON TABLE course_reviews IS 'Reviews and ratings for courses';
COMMENT ON COLUMN course_reviews.rating IS 'Rating from 1-5 stars';
COMMENT ON COLUMN course_reviews.comment IS 'Optional review comment';
COMMENT ON COLUMN course_reviews.is_verified IS 'Whether the user completed the course (verified purchaser)';
