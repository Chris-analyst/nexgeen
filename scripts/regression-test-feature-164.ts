import { db } from './lib/db/drizzle';
import { cohorts, applications, enrollments, users, programs } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function regressionTestFeature164() {
  console.log('=== Feature #164 Regression Test ===\n');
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
    name: 'REGRESSION_TEST_164 - Cohort Deletion Test',
    startDate: '2025-05-01',
    endDate: '2025-08-01',
    capacity: 25,
    currentEnrollment: 0,
    status: 'upcoming' as const,
  };

  const [testCohort] = await db.insert(cohorts).values(cohortData).returning();
  console.log(`✓ Created cohort: ${testCohort.name}`);
  console.log(`  ID: ${testCohort.id}\n`);

  // STEP 2: Get test users that don't have enrollments for this program
  const testUsers = await db.select().from(users).limit(5);
  console.log(`STEP 2: Found ${testUsers.length} test users\n`);

  // Find users without existing enrollments for this program
  const existingEnrollments = await db.select()
    .from(enrollments)
    .where(eq(enrollments.programId, instructorLedProgram.id));

  const enrolledUserIds = new Set(existingEnrollments.map(e => e.userId));
  const eligibleUsers = testUsers.filter(u => !enrolledUserIds.has(u.id));

  if (eligibleUsers.length < 2) {
    console.log('Warning: Not enough eligible users, using all users');
    eligibleUsers.length = 0;
    eligibleUsers.push(...testUsers.slice(0, 2));
  }

  // STEP 3: Create applications
  console.log('STEP 3: Creating applications...');
  const createdApplications = [];
  for (const user of eligibleUsers.slice(0, 2)) {
    const [app] = await db.insert(applications).values({
      userId: user.id,
      cohortId: testCohort.id,
      status: 'pending',
    }).returning();
    createdApplications.push(app);
    console.log(`  ✓ Application: ${app.id} for user ${user.email}`);
  }
  console.log(`Total applications: ${createdApplications.length}\n`);

  // STEP 4: Create an enrollment linked to this cohort (if possible)
  let enrollment = null;
  let testUserId = eligibleUsers[0]?.id;

  if (testUserId) {
    try {
      console.log('STEP 4: Creating enrollment with cohort reference...');
      [enrollment] = await db.insert(enrollments).values({
        userId: testUserId,
        programId: instructorLedProgram.id,
        cohortId: testCohort.id,
        status: 'active',
      }).returning();
      console.log(`  ✓ Enrollment: ${enrollment.id} linked to cohort\n`);
    } catch (error: any) {
      console.log(`  ⚠ Could not create enrollment (user already enrolled)\n`);
      console.log('  Continuing test without enrollment...\n');
    }
  }

  // STEP 5: Verify state before deletion
  console.log('STEP 5: State BEFORE deletion:');
  const appsBefore = await db.select().from(applications).where(eq(applications.cohortId, testCohort.id));
  console.log(`  Applications: ${appsBefore.length}`);

  if (enrollment) {
    const enrollmentBefore = await db.select().from(enrollments).where(eq(enrollments.id, enrollment.id));
    console.log(`  Enrollment.cohortId: ${enrollmentBefore[0].cohortId}\n`);
  } else {
    console.log(`  Enrollment: N/A (could not create)\n`);
  }

  // STEP 6: Delete the cohort
  console.log('STEP 6: Deleting cohort...');
  await db.delete(cohorts).where(eq(cohorts.id, testCohort.id));
  console.log('✓ Cohort deleted\n');

  // STEP 7: Verify state after deletion
  console.log('STEP 7: State AFTER deletion:');
  const cohortAfter = await db.select().from(cohorts).where(eq(cohorts.id, testCohort.id));
  const appsAfter = await db.select().from(applications).where(eq(applications.cohortId, testCohort.id));

  console.log(`  Cohort exists: ${cohortAfter.length > 0 ? 'YES ❌' : 'NO ✅'}`);
  console.log(`  Applications: ${appsAfter.length} (expected: 0)`);

  let enrollmentAfter = null;
  if (enrollment) {
    enrollmentAfter = await db.select().from(enrollments).where(eq(enrollments.id, enrollment.id));
    console.log(`  Enrollment exists: ${enrollmentAfter.length > 0 ? 'YES ✅' : 'NO ❌'}`);
    console.log(`  Enrollment.cohortId: ${enrollmentAfter[0]?.cohortId ?? 'NULL ✅'} (expected: NULL)`);
  }
  console.log();

  // STEP 8: Final verdict
  console.log('=== FINAL VERIFICATION ===\n');

  const testsPassed: string[] = [];
  const testsFailed: string[] = [];

  // Test 1: Cohort deleted
  if (cohortAfter.length === 0) {
    testsPassed.push('Cohort deleted successfully');
    console.log('✅ Test 1: Cohort deleted');
  } else {
    testsFailed.push('Cohort still exists');
    console.log('❌ Test 1: Cohort still exists');
  }

  // Test 2: Applications cascade deleted
  if (appsAfter.length === 0) {
    testsPassed.push('Applications cascade deleted');
    console.log('✅ Test 2: Applications cascade deleted');
  } else {
    testsFailed.push(`Applications still exist (${appsAfter.length} remaining)`);
    console.log(`❌ Test 2: ${appsAfter.length} applications still exist`);
  }

  // Test 3: Enrollments handled correctly (if created)
  if (enrollment) {
    if (enrollmentAfter.length === 1 && enrollmentAfter[0].cohortId === null) {
      testsPassed.push('Enrollment preserved with cohortId=NULL');
      console.log('✅ Test 3: Enrollment preserved with cohortId=NULL');
    } else {
      testsFailed.push('Enrollment not handled correctly');
      console.log('❌ Test 3: Enrollment not handled correctly');
    }
  }

  console.log();
  if (testsFailed.length === 0) {
    console.log('✅ FEATURE #164: NO REGRESSION - PASSING\n');
    console.log('All cascade behaviors verified:');
    testsPassed.forEach(test => console.log(`  • ${test}`));
    console.log();
    console.log('Database constraints working correctly:');
    console.log('  • applications.cohortId → CASCADE (applications deleted)');
    if (enrollment) {
      console.log('  • enrollments.cohortId → SET NULL (enrollments orphaned)');
    }
    console.log();

  } else {
    console.log('❌ FEATURE #164: REGRESSION DETECTED\n');
    console.log('Failed tests:');
    testsFailed.forEach(test => console.log(`  • ${test}`));
    console.log();
    console.log('Passed tests:');
    testsPassed.forEach(test => console.log(`  • ${test}`));
    console.log();
  }

  console.log('=== Regression Test Complete ===');
}

regressionTestFeature164().catch(console.error);
