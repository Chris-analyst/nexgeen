import { db } from './lib/db/drizzle';
import { cohorts } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function resetTestCohort() {
  const cohort = await db.query.cohorts.findFirst({
    where: eq(cohorts.name, 'TEST_244_Cohort_Capacity_1'),
  });

  if (cohort) {
    await db
      .update(cohorts)
      .set({ currentEnrollment: 0 })
      .where(eq(cohorts.id, cohort.id));

    console.log(`✅ Reset cohort "${cohort.name}" enrollment to 0`);
  } else {
    console.log('❌ Test cohort not found');
  }
}

resetTestCohort()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
