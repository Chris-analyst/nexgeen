import { db } from './drizzle';
import { courseReviews, courses } from './schema';
import { eq } from 'drizzle-orm';

async function addTestRatings() {
  console.log('Adding test course ratings...');

  try {
    // Get all courses
    const allCourses = await db.select().from(courses);
    console.log(`Found ${allCourses.length} courses`);

    // Add ratings to the first 3 courses
    for (const course of allCourses.slice(0, 3)) {
      // Generate random ratings
      const ratings = [
        { rating: 5, comment: 'Excellent course! Very comprehensive.' },
        { rating: 4, comment: 'Great content, learned a lot.' },
        { rating: 5, comment: 'Best course I have taken!' },
        { rating: 4, comment: 'Good explanations and examples.' },
        { rating: 5, comment: 'Highly recommend this course.' },
      ];

      // Add reviews for this course
      for (let i = 0; i < ratings.length; i++) {
        await db.insert(courseReviews).values({
          courseId: course.id,
          userId: course.id, // Using course ID as placeholder user ID
          rating: ratings[i].rating,
          comment: ratings[i].comment,
          isVerified: true,
        });
      }

      // Calculate average rating
      const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

      // Update course with rating data
      await db
        .update(courses)
        .set({
          averageRating: avgRating.toString(),
          reviewCount: ratings.length,
        })
        .where(eq(courses.id, course.id));

      console.log(`✓ Added ${ratings.length} reviews to "${course.title}" (Average: ${avgRating.toFixed(1)})`);
    }

    console.log('\n✅ Test ratings added successfully!');
  } catch (error) {
    console.error('❌ Error adding test ratings:', error);
    throw error;
  }
}

addTestRatings()
  .then(() => {
    console.log('\nDone!');
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
