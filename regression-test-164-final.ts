import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './lib/db/schema';
import { eq } from 'drizzle-orm';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/nexgeen';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

const { cohorts, applications, enrollments, users, programs } = schema;

/**
 * Feature #164 Regression Test
 * Testing: Application cleanup on cohort deletion
 * Date: 2026-01-27
 */

async function runRegressionTest() {
  console.log('\n=== Feature #164 Regression Test ===\n');
  console.log('Testing: Application cleanup on cohort deletion\n');

  let testCohortId: string | null = null;
  let testApplicationIds: string[] = [];
  let testEnrollmentId: string | null = null;

  try {
    // STEP 1: Get test data (users and programs)
    console.log('STEP 1: Getting test users and programs...');
    const testUsers = await db.select({ id: users.id }).from(users).limit(5);
    console.log(`  Found ${testUsers.length} test users`);

    const testPrograms = await db.select({ id: programs.id }).from(programs).limit(1);
    if (testPrograms.length === 0) {
      throw new Error('No programs found in database');
    }
    console.log(`  Using program: ${testPrograms[0].id}\n`);

    // STEP 2: Create test cohort
    console.log('STEP 2: Creating test cohort...');
    const timestamp = Date.now();
    const [newCohort] = await db.insert(cohorts).values({
      programId: testPrograms[0].id,
      name: `REGRESSION_164_TEST_${timestamp}`,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      capacity: 30,
      instructorId: testUsers[0].id,
      status: 'upcoming',
    }).returning();

    testCohortId = newCohort.id;
    console.log(`  ✓ Created cohort: ${newCohort.name}`);
    console.log(`    ID: ${testCohortId}\n`);

    // STEP 3: Create applications
    console.log('STEP 3: Creating applications...');
    for (let i = 0; i < 2; i++) {
      const [application] = await db.insert(applications).values({
        userId: testUsers[i].id,
        cohortId: testCohortId,
        status: 'pending',
      }).returning();

      testApplicationIds.push(application.id);
      console.log(`  ✓ Application: ${application.id}`);
    }
    console.log(`  Total applications: ${testApplicationIds.length}\n`);

    // STEP 4: Create enrollment linked to cohort
    console.log('STEP 4: Creating enrollment with cohort reference...');
    const [enrollment] = await db.insert(enrollments).values({
      userId: testUsers[2].id,
      programId: testPrograms[0].id,
      cohortId: testCohortId,
      status: 'in_progress',
      progressPercentage: 0,
    }).returning();

    testEnrollmentId = enrollment.id;
    console.log(`  ✓ Enrollment: ${enrollment.id} linked to cohort\n`);

    // STEP 5: Verify state BEFORE deletion
    console.log('STEP 5: State BEFORE deletion:');
    const appsBefore = await db.select().from(applications).where(eq(applications.cohortId, testCohortId));
    console.log(`  Applications: ${appsBefore.length}`);

    const enrollmentBefore = await db.select().from(enrollments).where(eq(enrollments.id, testEnrollmentId!));
    console.log(`  Enrollment.cohortId: ${enrollmentBefore[0]?.cohortId}\n`);

    // STEP 6: Delete cohort
    console.log('STEP 6: Deleting cohort...');
    await db.delete(cohorts).where(eq(cohorts.id, testCohortId));
    console.log('✓ Cohort deleted\n');

    // STEP 7: Verify state AFTER deletion
    console.log('STEP 7: State AFTER deletion:');

    // Check cohort
    const cohortAfter = await db.select().from(cohorts).where(eq(cohorts.id, testCohortId!));
    console.log(`  Cohort exists: ${cohortAfter.length > 0 ? 'NO ❌' : 'NO ✅'}`);

    // Check applications
    const appsAfter = await db.select().from(applications).where(eq(applications.cohortId, testCohortId!));
    console.log(`  Applications: ${appsAfter.length} (expected: 0)`);

    // Check enrollment
    const enrollmentAfter = await db.select().from(enrollments).where(eq(enrollments.id, testEnrollmentId!));
    console.log(`  Enrollment exists: ${enrollmentAfter.length > 0 ? 'YES ✅' : 'NO ❌'}`);
    console.log(`  Enrollment.cohortId: ${enrollmentAfter[0]?.cohortId === null ? 'NULL ✅' : enrollmentAfter[0]?.cohortId + ' ❌'} (expected: NULL)\n`);

    // FINAL VERIFICATION
    console.log('=== FINAL VERIFICATION ===\n');

    const test1 = cohortAfter.length === 0;
    const test2 = appsAfter.length === 0;
    const test3 = enrollmentAfter.length > 0 && enrollmentAfter[0].cohortId === null;

    console.log(`${test1 ? '✅' : '❌'} Test 1: Cohort deleted`);
    console.log(`${test2 ? '✅' : '❌'} Test 2: Applications cascade deleted`);
    console.log(`${test3 ? '✅' : '❌'} Test 3: Enrollment preserved with cohortId=NULL\n`);

    if (test1 && test2 && test3) {
      console.log('✅ FEATURE #164: NO REGRESSION - PASSING\n');
      console.log('All cascade behaviors verified:');
      console.log('  • Cohort deleted successfully');
      console.log('  • Applications cascade deleted');
      console.log('  • Enrollment preserved with cohortId=NULL\n');
      console.log('Database constraints working correctly:');
      console.log('  • applications.cohortId → CASCADE (applications deleted)');
      console.log('  • enrollments.cohortId → SET NULL (enrollments orphaned)\n');
    } else {
      console.log('❌ FEATURE #164: REGRESSION DETECTED - FAILING\n');
      throw new Error('Regression detected - cascade behavior not working correctly');
    }

    console.log('=== Regression Test Complete ===\n');

  } catch (error) {
    console.error('ERROR during regression test:', error);

    // Cleanup on error
    if (testCohortId) {
      try {
        await db.delete(cohorts).where(eq(cohorts.id, testCohortId));
      } catch (cleanupError) {
        // Ignore cleanup errors
      }
    }

    throw error;
  }
}

// Run the test
runRegressionTest()
  .then(() => {
    console.log('Test completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Test failed:', error);
    process.exit(1);
  });
