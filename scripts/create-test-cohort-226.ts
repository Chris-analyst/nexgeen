import { db } from './lib/db/drizzle';
import { cohorts, programs, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

/**
 * Create test cohort with specific date range for feature #226 testing
 */

async function createTestCohort226() {
  try {
    // Get the test program
    const [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'FEATURE_226_TIMEZONE_TEST'));

    if (!program) {
      console.error('❌ Test program not found');
      process.exit(1);
    }

    // Get admin user
    const [admin] = await db
      .select()
      .from(users)
      .where(eq(users.role, 'admin'))
      .limit(1);

    if (!admin) {
      console.error('❌ Admin user not found');
      process.exit(1);
    }

    // Delete existing test cohorts
    await db
      .delete(cohorts)
      .where(eq(cohorts.name, 'FEATURE_226_COHORT_TEST'));

    // Create test cohort with specific date range
    // Using dates: January 15, 2025 to March 15, 2025
    const startDate = '2025-01-15';
    const endDate = '2025-03-15';

    const [newCohort] = await db
      .insert(cohorts)
      .values({
        programId: program.id,
        name: 'FEATURE_226_COHORT_TEST',
        startDate: startDate,
        endDate: endDate,
        capacity: 30,
        currentEnrollment: 5,
        status: 'active',
      })
      .returning();

    console.log('✅ Created test cohort with specific date range');
    console.log('   Cohort ID:', newCohort.id);
    console.log('   Start Date:', startDate);
    console.log('   End Date:', endDate);
    console.log('');
    console.log('Expected display on admin cohorts page:');
    console.log('   "Jan 15, 2025 - Mar 15, 2025" (in user\'s local timezone)');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test cohort:', error);
    process.exit(1);
  }
}

createTestCohort226();
