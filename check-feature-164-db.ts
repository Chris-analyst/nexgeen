import { db } from './lib/db/drizzle';
import { cohorts, applications, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkFeature164() {
  console.log('=== Feature #164 Database Check ===\n');

  // Check existing cohorts
  const existingCohorts = await db.select().from(cohorts);
  console.log(`Existing cohorts: ${existingCohorts.length}`);

  if (existingCohorts.length > 0) {
    console.log('\nCohort details:');
    for (const cohort of existingCohorts.slice(0, 3)) {
      console.log(`  - ${cohort.name} (ID: ${cohort.id})`);
    }
  }

  // Check existing applications
  const existingApplications = await db.select().from(applications);
  console.log(`\nExisting applications: ${existingApplications.length}`);

  if (existingApplications.length > 0) {
    console.log('\nApplication details:');
    for (const app of existingApplications.slice(0, 3)) {
      console.log(`  - Application ID: ${app.id}, CohortID: ${app.cohortId}, Status: ${app.status}`);
    }
  }

  // Check users for potential applicants
  const usersList = await db.select().from(users);
  console.log(`\nTotal users: ${usersList.length}`);

  // Check programs for cohort creation
  const programsList = await db.select().from(programs);
  console.log(`Total programs: ${programsList.length}`);
  console.log(`Instructor-led programs: ${programsList.filter(p => p.type === 'instructor_led' || p.type === 'both').length}`);

  console.log('\n=== Check Complete ===');
}

checkFeature164().catch(console.error);
