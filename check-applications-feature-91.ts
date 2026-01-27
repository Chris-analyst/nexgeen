import { db } from './lib/db/drizzle';
import { applications, users, cohorts, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkApplications() {
  // Check all applications
  const allApps = await db
    .select({
      id: applications.id,
      status: applications.status,
      appliedAt: applications.appliedAt,
      userName: users.name,
      userEmail: users.email,
      cohortName: cohorts.name,
      programTitle: programs.title,
    })
    .from(applications)
    .leftJoin(users, eq(applications.userId, users.id))
    .leftJoin(cohorts, eq(applications.cohortId, cohorts.id))
    .leftJoin(programs, eq(cohorts.programId, programs.id));

  console.log('Total applications in database:', allApps.length);
  console.log('\nApplications:');

  allApps.forEach((app) => {
    console.log(`  ${app.id}`);
    console.log(`    Status: ${app.status}`);
    console.log(`    User: ${app.userName} (${app.userEmail})`);
    console.log(`    Cohort: ${app.cohortName}`);
    console.log(`    Program: ${app.programTitle}`);
    console.log(`    Applied: ${app.appliedAt}`);
    console.log('');
  });

  // Check for our specific test applications
  const testApps = allApps.filter((app) =>
    app.userEmail?.includes('feature91')
  );

  console.log('\nFeature 91 Test Applications:', testApps.length);

  process.exit(0);
}

checkApplications().catch(console.error);
