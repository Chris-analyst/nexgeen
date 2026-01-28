import { db } from './lib/db/drizzle';
import { cohorts, applications, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testCascadeDelete() {
  console.log('\n=== TESTING FEATURE #164: Application cleanup on cohort deletion ===\n');

  const timestamp = Date.now();
  const testSuffix = `164_${timestamp}`;

  // Step 1: Get a program to work with
  const [program] = await db.select().from(programs).where(eq(programs.name, 'DevOps Engineering')).limit(1);
  if (!program) {
    console.error('❌ DevOps Engineering program not found!');
    process.exit(1);
  }
  console.log('✓ Step 1: Found program:', program.name);

  // Step 2: Create a test cohort
  const [cohort] = await db.insert(cohorts).values({
    programId: program.id,
    name: `Test Cohort ${testSuffix}`,
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    capacity: 30,
    status: 'upcoming',
  }).returning();

  console.log('✓ Step 2: Created test cohort:', cohort.name, 'ID:', cohort.id);

  // Step 3: Create applications for this cohort
  const applicationCount = 3;
  const createdApplications = [];

  for (let i = 0; i < applicationCount; i++) {
    const [app] = await db.insert(applications).values({
      cohortId: cohort.id,
      userId: '187600b2-aae6-4c87-9c33-d181d2f3770c', // Use our test admin user
      status: 'pending',
      coverLetter: `Test application ${i + 1} for cascade delete test`,
    }).returning();
    createdApplications.push(app);
  }

  console.log('✓ Step 3: Created', createdApplications.length, 'applications for cohort');
  createdApplications.forEach((app, i) => {
    console.log(`  - Application ${i + 1}: ${app.id}`);
  });

  // Step 4: Verify applications exist before deletion
  const appsBefore = await db.select().from(applications).where(eq(applications.cohortId, cohort.id));
  console.log('\n✓ Step 4: Verified applications exist BEFORE deletion:', appsBefore.length);

  // Step 5: Delete the cohort
  console.log('\n✓ Step 5: Deleting cohort:', cohort.name);
  await db.delete(cohorts).where(eq(cohorts.id, cohort.id));

  // Step 6: Verify applications are also deleted (cascade)
  const appsAfter = await db.select().from(applications).where(eq(applications.cohortId, cohort.id));
  const cohortAfter = await db.select().from(cohorts).where(eq(cohorts.id, cohort.id));

  console.log('✓ Step 6: Verifying cascade delete...');
  console.log('  - Cohort exists after deletion:', cohortAfter.length > 0 ? '❌ NO (should be deleted)' : '✅ YES (deleted)');
  console.log('  - Applications exist after deletion:', appsAfter.length, '(should be 0)');

  // Test result
  console.log('\n=== TEST RESULTS ===\n');

  if (cohortAfter.length === 0 && appsAfter.length === 0) {
    console.log('✅ SUCCESS: Cascade delete is working correctly!');
    console.log('   - Cohort was deleted');
    console.log('   - All', applicationCount, 'applications were automatically deleted');
    console.log('   - No broken references remain');
    console.log('\nFeature #164: PASSING ✓\n');
    process.exit(0);
  } else {
    console.log('❌ FAILURE: Cascade delete is NOT working correctly!');
    if (cohortAfter.length > 0) {
      console.log('   - Cohort still exists (should be deleted)');
    }
    if (appsAfter.length > 0) {
      console.log('   -', appsAfter.length, 'applications still exist (should be cascade deleted)');
      console.log('   - This creates orphaned application records!');
    }
    console.log('\nFeature #164: FAILING ✗\n');
    process.exit(1);
  }
}

testCascadeDelete().catch(console.error);
