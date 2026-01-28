import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Test script for Feature #400: Course modal with individual pricing
 *
 * This script sets up individual pricing for a course to test the new modal.
 */

async function setupCoursePrice() {
  console.log('[Feature #400] Setting up course individual pricing test...\n');

  try {
    // Get first course
    const [course] = await db
      .select({
        id: courses.id,
        title: courses.title,
        price: courses.price,
      })
      .from(courses)
      .limit(1);

    if (!course) {
      console.error('❌ No courses found in database');
      process.exit(1);
    }

    console.log('✅ Found course:');
    console.log(`   ID: ${course.id}`);
    console.log(`   Title: ${course.title}`);
    console.log(`   Current price: $${course.price}\n`);

    // Set individual course price to $49.99
    const newPrice = '49.99';
    await db
      .update(courses)
      .set({ price: newPrice })
      .where(eq(courses.id, course.id));

    console.log('✅ Updated course price to $49.99');
    console.log('\n========================================');
    console.log('TEST DATA READY FOR FEATURE #400');
    console.log('========================================');
    console.log(`Course ID: ${course.id}`);
    console.log(`Course Title: ${course.title}`);
    console.log(`Individual Price: $49.99`);
    console.log('\nTest Steps:');
    console.log('1. Open /courses page');
    console.log('2. Click on the course card');
    console.log('3. Verify modal shows two pricing options:');
    console.log('   - Buy This Course Only: $49.99');
    console.log('   - Get Full Program: [program price]');
    console.log('4. Verify savings calculation is displayed');
    console.log('5. Verify "You\'ll also get access to..." section shows related courses');
    console.log('6. Verify two action buttons in footer');
    console.log('\n========================================\n');

  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setupCoursePrice()
  .then(() => {
    console.log('✅ Setup complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  });
