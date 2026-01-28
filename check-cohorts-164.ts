import { db } from './lib/db/drizzle';
import { cohorts, applications } from './lib/db/schema';
import { desc, eq, count } from 'drizzle-orm';

async function checkCohorts() {
  const recentCohorts = await db.select().from(cohorts)
    .orderBy(desc(cohorts.createdAt))
    .limit(5);

  console.log('Recent cohorts:');
  for (const cohort of recentCohorts) {
    const appCount = await db.select({ count: count() })
      .from(applications)
      .where(eq(applications.cohortId, cohort.id));

    console.log(`- ${cohort.name} (ID: ${cohort.id})`);
    console.log(`  Applications: ${appCount[0]?.count || 0}`);
  }

  process.exit(0);
}

checkCohorts().catch(console.error);
