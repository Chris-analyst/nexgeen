-- Add test rating to Feature 86 Test Course for regression testing Feature #336
UPDATE courses
SET average_rating = 4.5,
    review_count = 120
WHERE title = 'Feature 86 Test Course';

-- Display results
SELECT title, average_rating, review_count
FROM courses
WHERE title = 'Feature 86 Test Course';
