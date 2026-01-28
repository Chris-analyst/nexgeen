import { db } from './lib/db/drizzle';
import { cohorts, applications } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyCascadeWorking() {
  const cohortId = 'f626ef7f-bad6-4a1a-bfde-8b9144590401'; // Feature 118 Cohort

  console.log('\n=== FEATURE #164: Verifying Cascade Delete ===\n');

  // Check current state
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, cohortId));
  const apps = await db.select().from(applications).where(eq(applications.cohortId, cohortId));

  console.log('BEFORE deletion:');
  console.log('  Cohort exists:', !!cohort, cohort?.name || 'N/A');
  console.log('  Applications count:', apps.length);

  if (!cohort) {
    console.log('\n❌ Cohort not found - may have been deleted already');
    process.exit(1);
  }

  if (apps.length === 0) {
    console.log('\n⚠️  No applications found for this cohort. Creating test data...');
    const [newApp] = await db.insert(applications).values({
      cohortId: cohortId,
      userId: '187600b2-aae6-4c87-9c33-d181d2f3770c',
      status: 'pending',
      coverLetter: 'Test application for cascade delete verification',
    }).returning();
    console.log('  Created test application:', newApp.id);
  }

  // Delete the cohort
  console.log('\n🔄 Deleting cohort:', cohort.name);
  await db.delete(cohorts).where(eq(cohorts.id, cohortId));

  // Verify cascade
  const [cohortAfter] = await db.select().from(cohorts).where(eq(cohorts.id, cohortId));
  const appsAfter = await db.select().from(applications).where(eq(applications.cohortId, cohortId));

  console.log('\nAFTER deletion:');
  console.log('  Cohort exists:', !!cohortAfter);
  console.log('  Applications count:', appsAfter.length);

  console.log('\n=== RESULT ===\n');

  if (!cohortAfter && appsAfter.length === 0) {
    console.log('✅ Feature #164 PASSING: Cascade delete works correctly!');
    console.log('   ✓ Cohort deleted');
    console.log('   ✓ Applications cascade deleted');
    console.log('   ✓ No orphaned records\n');
  } else {
    console.log('❌ Feature #164 FAILING: Cascade delete NOT working!');
    if (cohortAfter) {
      console.log('   ✗ Cohort still exists');
    }
    if (appsAfter.length > 0) {
      console.log('   ✗', appsAfter.length, 'orphaned applications remain');
    }
    console.log();
  }

  process.exit(0);
}

verifyCascadeWorking().catch(console.error);
