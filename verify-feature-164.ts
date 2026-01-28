import { db } from './lib/db/drizzle';
import { cohorts, applications } from './lib/db/schema';
import { eq, count } from 'drizzle-orm';

async function verifyBeforeDeletion() {
  const cohortId = 'f626ef7f-bad6-4a1a-bfde-8b9144590401'; // Feature 118 Cohort

  // Get the cohort
  const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, cohortId));
  if (!cohort) {
    console.log('❌ Cohort not found!');
    process.exit(1);
  }

  // Get applications for this cohort
  const apps = await db.select().from(applications).where(eq(applications.cohortId, cohortId));

  console.log('=== BEFORE DELETION ===');
  console.log('Cohort:', cohort.name, 'ID:', cohort.id);
  console.log('Applications found:', apps.length);
  apps.forEach((app, i) => {
    console.log(`  Application ${i + 1}:`, app.id, 'Status:', app.status);
  });

  process.exit(0);
}

verifyBeforeDeletion().catch(console.error);
