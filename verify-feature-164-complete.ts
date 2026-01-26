import { db } from './lib/db/drizzle';
import { cohorts, applications, enrollments, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyFeature164Complete() {
  console.log('=== Feature #164 Comprehensive Verification ===\n');
  console.log('Testing: Application cleanup on cohort deletion\n');

  // Get an instructor-led program
  const programsList = await db.select().from(programs);
  const instructorLedProgram = programsList.find(p => p.type === 'instructor_led' || p.type === 'both');

  if (!instructorLedProgram) {
    console.error('No instructor-led program found!');
    return;
  }

  console.log(`Using program: ${instructorLedProgram.title}\n`);

  // STEP 1: Create test cohort
  console.log('STEP 1: Creating test cohort...');
  const cohortData = {
    programId: instructorLedProgram.id,
    name: 'TEST_COHORT_164_VERIFY - Comprehensive Test',
    startDate: '2025-04-01',
    endDate: '2025-07-01',
    capacity: 25,
    currentEnrollment: 0,
    status: 'upcoming' as const,
  };

  const [testCohort] = await db.insert(cohorts).values(cohortData).returning();
  console.log(`✓ Created cohort: ${testCohort.name}`);
  console.log(`  ID: ${testCohort.id}\n`);

  // STEP 2: Get test users
  const testUsers = await db.select().from(users).limit(2);
  console.log(`STEP 2: Found ${testUsers.length} test users\n`);

  // STEP 3: Create applications
  console.log('STEP 3: Creating applications...');
  const createdApplications = [];
  for (const user of testUsers) {
    const [app] = await db.insert(applications).values({
      userId: user.id,
      cohortId: testCohort.id,
      status: 'pending',
    }).returning();
    createdApplications.push(app);
    console.log(`  ✓ Application: ${app.id} for user ${user.email}`);
  }
  console.log(`Total applications: ${createdApplications.length}\n`);

  // STEP 4: Create an enrollment linked to this cohort
  console.log('STEP 4: Creating enrollment with cohort reference...');
  const [enrollment] = await db.insert(enrollments).values({
    userId: testUsers[0].id,
    programId: instructorLedProgram.id,
    cohortId: testCohort.id, // Link to cohort
    status: 'active',
  }).returning();
  console.log(`  ✓ Enrollment: ${enrollment.id} linked to cohort\n`);

  // STEP 5: Verify state before deletion
  console.log('STEP 5: State BEFORE deletion:');
  const appsBefore = await db.select().from(applications).where(eq(applications.cohortId, testCohort.id));
  const enrollmentBefore = await db.select().from(enrollments).where(eq(enrollments.id, enrollment.id));
  console.log(`  Applications: ${appsBefore.length}`);
  console.log(`  Enrollment.cohortId: ${enrollmentBefore[0].cohortId}\n`);

  // STEP 6: Delete the cohort
  console.log('STEP 6: Deleting cohort...');
  await db.delete(cohorts).where(eq(cohorts.id, testCohort.id));
  console.log('✓ Cohort deleted\n');

  // STEP 7: Verify state after deletion
  console.log('STEP 7: State AFTER deletion:');
  const cohortAfter = await db.select().from(cohorts).where(eq(cohorts.id, testCohort.id));
  const appsAfter = await db.select().from(applications).where(eq(applications.cohortId, testCohort.id));
  const enrollmentAfter = await db.select().from(enrollments).where(eq(enrollments.id, enrollment.id));

  console.log(`  Cohort exists: ${cohortAfter.length > 0 ? 'YES ❌' : 'NO ✅'}`);
  console.log(`  Applications: ${appsAfter.length} (expected: 0)`);
  console.log(`  Enrollment exists: ${enrollmentAfter.length > 0 ? 'YES ✅' : 'NO ❌'}`);
  console.log(`  Enrollment.cohortId: ${enrollmentAfter[0]?.cohortId ?? 'NULL ✅'} (expected: NULL)\n`);

  // STEP 8: Final verdict
  console.log('=== FINAL VERIFICATION ===\n');

  const allTestsPassed =
    cohortAfter.length === 0 &&
    appsAfter.length === 0 &&
    enrollmentAfter.length === 1 &&
    enrollmentAfter[0].cohortId === null;

  if (allTestsPassed) {
    console.log('✅ FEATURE #164: PASSING\n');
    console.log('Cascade behaviors verified:');
    console.log('  1. Cohort deleted: YES ✅');
    console.log('  2. Applications cascade deleted: YES ✅');
    console.log('  3. Enrollments preserved with cohortId=NULL: YES ✅\n');

    console.log('Database constraints working correctly:');
    console.log('  • applications.cohortId → CASCADE (applications deleted)');
    console.log('  • enrollments.cohortId → SET NULL (enrollments orphaned)\n');

    console.log('This is the CORRECT behavior:');
    console.log('  - Applications are deleted because they make no sense without a cohort');
    console.log('  - Enrollments are preserved because they represent program progress');
    console.log('  - Setting cohortId to NULL allows enrollment to continue without cohort\n');

  } else {
    console.log('❌ FEATURE #164: FAILING\n');
    console.log('Test results:');
    console.log(`  Cohort deleted: ${cohortAfter.length === 0 ? 'YES ✅' : 'NO ❌'}`);
    console.log(`  Applications deleted: ${appsAfter.length === 0 ? 'YES ✅' : 'NO ❌'}`);
    console.log(`  Enrollment preserved: ${enrollmentAfter.length === 1 ? 'YES ✅' : 'NO ❌'}`);
    console.log(`  Enrollment.cohortId is NULL: ${enrollmentAfter[0]?.cohortId === null ? 'YES ✅' : 'NO ❌'}`);
  }

  console.log('=== Verification Complete ===');
}

verifyFeature164Complete().catch(console.error);
