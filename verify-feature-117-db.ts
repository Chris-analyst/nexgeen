/**
 * Verify Feature #117: Course reordering database state
 *
 * This script queries the database to verify course orderIndex values
 * after reordering operations
 */

import { db } from './lib/db/drizzle';
import { courses } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const PROGRAM_ID = process.argv[2];

if (!PROGRAM_ID) {
  console.error('❌ Usage: npx tsx verify-feature-117-db.ts <program_id>');
  process.exit(1);
}

async function verifyCourseOrder() {
  console.log('🔍 Verifying course order in database...\n');

  try {
    // Fetch all courses for the program, ordered by orderIndex
    const allCourses = await db
      .select()
      .from(courses)
      .where(eq(courses.programId, PROGRAM_ID))
      .orderBy(courses.orderIndex);

    console.log('='.repeat(70));
    console.log('📚 COURSE ORDER (from database):');
    console.log('='.repeat(70) + '\n');

    allCourses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.title}`);
      console.log(`   ID: ${course.id}`);
      console.log(`   orderIndex: ${course.orderIndex}`);
      console.log('');
    });

    console.log('='.repeat(70));
    console.log(`\n✅ Found ${allCourses.length} courses in program ${PROGRAM_ID}\n`);

    // Verify orderIndex values are sequential starting from 0
    const orderIndexes = allCourses.map((c) => c.orderIndex);
    const expectedIndexes = Array.from({ length: allCourses.length }, (_, i) => i);

    const isSequential =
      JSON.stringify(orderIndexes) === JSON.stringify(expectedIndexes);

    if (isSequential) {
      console.log('✅ Course orderIndex values are properly sequential (0, 1, 2, ...)\n');
    } else {
      console.log('⚠️  Course orderIndex values are NOT sequential!');
      console.log(`   Expected: ${expectedIndexes.join(', ')}`);
      console.log(`   Actual: ${orderIndexes.join(', ')}\n`);
    }

  } catch (error) {
    console.error('❌ Error verifying course order:', error);
    process.exit(1);
  }
}

verifyCourseOrder()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
