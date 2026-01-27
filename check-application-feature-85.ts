import { db } from './lib/db/drizzle';
import { applications, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function checkApplication() {
  console.log('Checking for application from Feature 85 test student...\n');

  // Find the test student user
  const [testUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, 'feature85test@example.com'))
    .limit(1);

  if (!testUser) {
    console.log('Test student not found!');
    process.exit(1);
  }

  console.log(`Found test student: ${testUser.name} (${testUser.email})`);
  console.log(`User ID: ${testUser.id}\n`);

  // Check for applications from this user
  const userApplications = await db
    .select()
    .from(applications)
    .where(eq(applications.userId, testUser.id));

  console.log(`Found ${userApplications.length} application(s):\n`);

  for (const app of userApplications) {
    console.log(`Application ID: ${app.id}`);
    console.log(`  Status: ${app.status}`);
    console.log(`  Cohort ID: ${app.cohortId}`);
    console.log(`  Applied At: ${app.appliedAt}`);
    console.log(`  Reviewed At: ${app.reviewedAt || 'Not reviewed yet'}`);
    console.log(`  Notes: ${app.notes || 'None'}`);
    console.log('');
  }

  if (userApplications.length === 0) {
    console.log('No applications found for this user.');
  } else {
    const latestApp = userApplications[userApplications.length - 1];
    console.log(`\n✅ Latest application status: ${latestApp.status}`);
    if (latestApp.status === 'pending') {
      console.log('✅ Application is correctly set to PENDING status');
    } else {
      console.log(`❌ Application status is ${latestApp.status}, expected 'pending'`);
    }
  }

  process.exit(0);
}

checkApplication().catch(console.error);
