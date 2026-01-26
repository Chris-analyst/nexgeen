import { db } from './lib/db/drizzle';
import { cohorts, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData229() {
  console.log('=== Cleaning up Feature #229 Test Data ===\n');

  // Delete the test cohort
  const cohort = await db.query.cohorts.findFirst({
    where: eq(cohorts.name, 'Feature 229 Valid Dates Test'),
  });

  if (cohort) {
    await db.delete(cohorts).where(eq(cohorts.id, cohort.id));
    console.log('✅ Deleted test cohort:', cohort.name);
  } else {
    console.log('ℹ️ No test cohort found');
  }

  // Delete the test admin user
  const user = await db.query.users.findFirst({
    where: eq(users.email, 'feature-229-admin@nexgeen.test'),
  });

  if (user) {
    await db.delete(users).where(eq(users.id, user.id));
    console.log('✅ Deleted test admin user:', user.email);
  } else {
    console.log('ℹ️ No test admin user found');
  }

  console.log('\n=== Cleanup Complete ===');
}

cleanupTestData229()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error:', err);
    process.exit(1);
  });
