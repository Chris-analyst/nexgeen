/**
 * Cleanup test data for Feature #244
 */

import { db } from './lib/db/drizzle';
import { applications, users, cohorts, programs } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #244...\n');

  try {
    // Delete test applications
    console.log('Step 1: Deleting test applications...');
    await db
      .delete(applications)
      .where(
        or(
          eq(applications.userId, '032fd499-35cd-4f60-8de1-d2bb337d1b6e'),
          eq(applications.userId, 'c4e2616a-f77c-4192-a102-138afdf5322f')
        )
      );
    console.log('  ✓ Test applications deleted');

    // Delete test cohort
    console.log('\nStep 2: Deleting test cohort...');
    await db
      .delete(cohorts)
      .where(eq(cohorts.name, 'TEST_244_Cohort_Capacity_1'));
    console.log('  ✓ Test cohort deleted');

    // Delete test program
    console.log('\nStep 3: Deleting test program...');
    await db
      .delete(programs)
      .where(eq(programs.title, 'TEST_244_Program'));
    console.log('  ✓ Test program deleted');

    // Delete test users
    console.log('\nStep 4: Deleting test users...');
    await db
      .delete(users)
      .where(
        or(
          eq(users.email, 'test_student_1_244@example.com'),
          eq(users.email, 'test_student_2_244@example.com')
        )
      );
    console.log('  ✓ Test users deleted');

    console.log('\n✅ All test data cleaned up successfully');

  } catch (error) {
    console.error('\n❌ Cleanup failed:', error);
    throw error;
  }
}

cleanupTestData()
  .then(() => {
    console.log('\n✅ Cleanup complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  });
