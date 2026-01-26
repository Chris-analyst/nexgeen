-- Add learning_outcomes field to courses table
-- This stores an array of learning outcomes for the "What You Will Learn" section

-- Add the column as jsonb array
ALTER TABLE courses ADD COLUMN IF NOT EXISTS learning_outcomes jsonb;

-- Add comment for documentation
COMMENT ON COLUMN courses.learning_outcomes IS 'Array of learning outcome strings for "What You Will Learn" section';

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS courses_learning_outcomes_idx ON courses USING gin(learning_outcomes);
