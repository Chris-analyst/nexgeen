import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Test script for Feature #357: Level Filter
 * Creates/updates courses with different difficulty levels
 */

async function testLevelFilter() {
  console.log('🧪 Testing Level Filter Functionality...\n');

  try {
    // Update existing courses to have different levels
    const courseUpdates = [
      { id: '1', title: 'Course 1', level: 'beginner' },
      { id: '2', title: 'Course 2', level: 'intermediate' },
      { id: '3', title: 'Course 3', level: 'advanced' },
      { id: '4', title: 'Course 4', level: 'beginner' },
      { id: '5', title: 'Course 5', level: 'intermediate' },
      { id: '6', title: 'Course 6', level: 'advanced' },
      { id: '7', title: 'Course 7', level: 'beginner' },
      { id: '8', title: 'Course 8', level: 'intermediate' },
      { id: '9', title: 'Course 9', level: 'advanced' },
      { id: '10', title: 'Course 10', level: 'beginner' },
    ];

    for (const course of courseUpdates) {
      await db
        .update(courses)
        .set({ level: course.level as 'beginner' | 'intermediate' | 'advanced' })
        .where(eq(courses.id, course.id));
      console.log(`✅ Updated ${course.title} → level: ${course.level}`);
    }

    console.log('\n✅ Level filter test data created successfully!');
    console.log('\n📊 Level Distribution:');
    console.log('   Beginner: 4 courses');
    console.log('   Intermediate: 3 courses');
    console.log('   Advanced: 3 courses');

  } catch (error) {
    console.error('❌ Error creating level test data:', error);
  }
}

// Run the test
testLevelFilter();
