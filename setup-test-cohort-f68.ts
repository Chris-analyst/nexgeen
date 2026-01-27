/**
 * Create a test cohort for Feature #68 testing
 */

import { db } from './lib/db/drizzle';
import { cohorts, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

const UNIQUE_ID = `TEST_${Date.now()}_F68`;

async function setupTestCohort() {
  try {
    // Find or create a test program
    let [program] = await db
      .select()
      .from(programs)
      .where(eq(programs.title, 'TEST_PROGRAM_BROWSER_F68'))
      .limit(1);

    if (!program) {
      [program] = await db
        .insert(programs)
        .values({
          title: 'TEST_PROGRAM_BROWSER_F68',
          description: 'Test program for feature #68 browser test',
          type: 'instructor_led',
          isPublished: true,
          selfPacedPrice: '100',
          instructorLedPrice: '200',
        })
        .returning();
      console.log('✅ Created test program:', program.id);
    }

    // Create a test cohort
    const [cohort] = await db
      .insert(cohorts)
      .values({
        programId: program.id,
        name: `TEST_COHORT_${UNIQUE_ID}`,
        startDate: '2025-03-01',
        endDate: '2025-06-01',
        capacity: 30,
        currentEnrollment: 0,
        status: 'upcoming',
      })
      .returning();

    console.log('✅ Created test cohort');
    console.log('   Cohort ID:', cohort.id);
    console.log('   Cohort Name:', cohort.name);
    console.log('   Program ID:', program.id);
    console.log('');
    console.log('Use this cohort ID to create an application:');
    console.log(`   ${cohort.id}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setupTestCohort();
