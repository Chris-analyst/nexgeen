-- Add prerequisites field to courses table
-- Feature #338: Course modal displays course prerequisites (if any)

-- Add prerequisites column (JSONB array of course IDs or text requirements)
ALTER TABLE courses ADD COLUMN IF NOT EXISTS prerequisites jsonb;

-- Add comment for documentation
COMMENT ON COLUMN courses.prerequisites IS 'Course prerequisites - can be course IDs or text requirements (e.g., [{courseId: "uuid"}, {requirement: "Basic JavaScript knowledge"}])';
