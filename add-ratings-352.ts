import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';
import { sql } from 'drizzle-orm';

/**
 * Script to add test ratings to courses for Feature #352
 *
 * This script updates various courses with different average ratings
 * to test the star rating display on course cards.
 */

async function addTestRatings() {
  console.log('Adding test ratings to courses...\n');

  try {
    // Update multiple courses with different ratings
    const updates = [
      // First few courses - 5 star ratings
      { id: 1, rating: '5.00', reviews: 128 },
      { id: 2, rating: '4.80', reviews: 95 },
      { id: 3, rating: '4.90', reviews: 203 },

      // Middle courses - 4 star ratings
      { id: 4, rating: '4.50', reviews: 67 },
      { id: 5, rating: '4.20', reviews: 45 },
      { id: 6, rating: '4.70', reviews: 89 },

      // Later courses - 3-4 star ratings
      { id: 7, rating: '3.80', reviews: 34 },
      { id: 8, rating: '4.00', reviews: 56 },
      { id: 9, rating: '3.50', reviews: 23 },

      // Last courses - unrated (0.00, 0 reviews)
      { id: 10, rating: '0.00', reviews: 0 },
    ];

    for (const update of updates) {
      // Get a course to update (using the first one we find)
      const [course] = await db
        .select({ id: courses.id })
        .from(courses)
        .limit(1)
        .offset(update.id - 1);

      if (course) {
        await db
          .update(courses)
          .set({
            averageRating: update.rating,
            reviewCount: update.reviews,
          })
          .where(sql`${courses.id} = ${course.id}`);

        const status = update.reviews > 0 ? `${update.rating} (${update.reviews} reviews)` : 'Unrated';
        console.log(`✓ Updated course ${update.id}: ${status}`);
      }
    }

    console.log('\n✅ Test ratings added successfully!');
    console.log('\nRating distribution:');
    console.log('  - 5 courses with 4+ star ratings');
    console.log('  - 3 courses with 3-4 star ratings');
    console.log('  - 1 course unrated (0.00)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error adding test ratings:', error);
    process.exit(1);
  }
}

addTestRatings();
