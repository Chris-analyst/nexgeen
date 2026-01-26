import { db } from './lib/db/drizzle';
import { cohorts, applications } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function testFeature164Deletion() {
  const cohortId = 'ecb61a3e-ce57-4a74-9aef-8761da1672c7';

  console.log('=== Feature #164 Cascade Deletion Test ===\n');

  // Step 1: Check before deletion
  console.log('Step 1: Check state before deletion');
  const cohortBefore = await db.select().from(cohorts).where(eq(cohorts.id, cohortId));
  const applicationsBefore = await db.select().from(applications).where(eq(applications.cohortId, cohortId));

  console.log(`  Cohort exists: ${cohortBefore.length > 0 ? 'YES' : 'NO'}`);
  console.log(`  Applications count: ${applicationsBefore.length}`);
  if (applicationsBefore.length > 0) {
    applicationsBefore.forEach(app => {
      console.log(`    - ${app.id} (User: ${app.userId}, Status: ${app.status})`);
    });
  }

  if (cohortBefore.length === 0) {
    console.error('\n❌ Cohort not found! Cannot proceed with test.');
    return;
  }

  // Step 2: Delete the cohort
  console.log('\nStep 2: Deleting cohort...');
  await db.delete(cohorts).where(eq(cohorts.id, cohortId));
  console.log('  ✓ Cohort deleted');

  // Step 3: Check after deletion
  console.log('\nStep 3: Check state after deletion');
  const cohortAfter = await db.select().from(cohorts).where(eq(cohorts.id, cohortId));
  const applicationsAfter = await db.select().from(applications).where(eq(applications.cohortId, cohortId));

  console.log(`  Cohort exists: ${cohortAfter.length > 0 ? 'YES' : 'NO'}`);
  console.log(`  Applications count: ${applicationsAfter.length}`);

  // Step 4: Verify cascade deletion
  console.log('\n=== Verification Results ===');

  if (cohortAfter.length === 0 && applicationsAfter.length === 0) {
    console.log('✅ SUCCESS: Cascade deletion working correctly!');
    console.log(`   - Cohort deleted: YES`);
    console.log(`   - All applications cascade deleted: YES (${applicationsBefore.length} → ${applicationsAfter.length})`);
    console.log('\nFeature #164 Status: PASSING ✅');
  } else if (cohortAfter.length === 0 && applicationsAfter.length > 0) {
    console.log('❌ FAILURE: Cohort deleted but applications still exist!');
    console.log(`   - Cohort deleted: YES`);
    console.log(`   - Applications orphaned: ${applicationsAfter.length}`);
    console.log('\nFeature #164 Status: FAILING ❌');
    console.log('This indicates missing CASCADE constraint on applications.cohortId');
  } else {
    console.log('❌ FAILURE: Cohort still exists!');
    console.log('\nFeature #164 Status: FAILING ❌');
  }

  console.log('\n=== Test Complete ===');
}

testFeature164Deletion().catch(console.error);
