/**
 * Cleanup test data for Feature #68
 */

import { db } from './lib/db/drizzle';
import { applications, cohorts, programs, users } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

const TEST_ID = 'TEST_1769490534458_F68'; // Unique identifier from our test
const STUDENT_EMAIL = 'test_student_TEST_1769490507713_F68@example.com';

async function cleanup() {
  try {
    console.log('=== Cleaning up Feature #68 test data ===');

    // Find test student
    const [student] = await db
      .select()
      .from(users)
      .where(eq(users.email, STUDENT_EMAIL))
      .limit(1);

    if (student) {
      // Find test cohort
      const [testCohort] = await db
        .select()
        .from(cohorts)
        .where(eq(cohorts.name, `TEST_COHORT_${TEST_ID}`))
        .limit(1);

      if (testCohort) {
        // Delete applications
        const deletedApps = await db
          .delete(applications)
          .where(
            and(
              eq(applications.cohortId, testCohort.id),
              eq(applications.userId, student.id)
            )
          )
          .returning();

        console.log(`✅ Deleted ${deletedApps.length} application(s)`);

        // Delete cohort
        await db
          .delete(cohorts)
          .where(eq(cohorts.id, testCohort.id));

        console.log('✅ Deleted test cohort');
      }

      // Find test program
      const [testProgram] = await db
        .select()
        .from(programs)
        .where(eq(programs.title, 'TEST_PROGRAM_BROWSER_F68'))
        .limit(1);

      if (testProgram) {
        await db
          .delete(programs)
          .where(eq(programs.id, testProgram.id));

        console.log('✅ Deleted test program');
      }

      // Delete student user
      await db
        .delete(users)
        .where(eq(users.id, student.id));

      console.log('✅ Deleted test student');
    }

    console.log('\n✅ Cleanup complete');
    process.exit(0);
  } catch (error) {
    console.error('❌ Cleanup error:', error);
    process.exit(1);
  }
}

cleanup();
