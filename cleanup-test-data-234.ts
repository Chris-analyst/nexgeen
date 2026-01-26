import { db } from './lib/db/drizzle';
import { users, liveSessions, enrollments, cohorts, programs } from './lib/db/schema';
import { eq, and } from 'drizzle-orm';

async function cleanupTestData() {
  console.log('Cleaning up test data for Feature #234...');

  try {
    // Find test user
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, 'test-feature-234@example.com'))
      .limit(1);

    if (user.length === 0) {
      console.log('No test user found, nothing to clean up');
      process.exit(0);
    }

    const userId = user[0].id;

    // Delete live sessions (need to find cohort first)
    const cohort = await db
      .select()
      .from(cohorts)
      .where(eq(cohorts.name, 'Test Cohort 234'))
      .limit(1);

    if (cohort.length > 0) {
      await db
        .delete(liveSessions)
        .where(eq(liveSessions.cohortId, cohort[0].id));
      console.log('✓ Deleted live sessions');

      // Delete enrollment
      await db
        .delete(enrollments)
        .where(
          and(
            eq(enrollments.userId, userId),
            eq(enrollments.cohortId, cohort[0].id)
          )
        );
      console.log('✓ Deleted enrollment');

      // Delete cohort
      await db
        .delete(cohorts)
        .where(eq(cohorts.id, cohort[0].id));
      console.log('✓ Deleted cohort');
    }

    // Delete program
    const program = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'Test Program 234'))
      .limit(1);

    if (program.length > 0) {
      await db
        .delete(programs)
        .where(eq(programs.id, program[0].id));
      console.log('✓ Deleted program');
    }

    // Delete user
    await db
      .delete(users)
      .where(eq(users.id, userId));
    console.log('✓ Deleted test user');

    console.log('\n✅ All test data cleaned up successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error cleaning up test data:', error);
    process.exit(1);
  }
}

cleanupTestData();
