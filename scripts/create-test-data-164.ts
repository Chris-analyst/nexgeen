import { db } from './lib/db/drizzle';
import { cohorts, applications, users, programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function createTestData164() {
  console.log('=== Feature #164 Test Data Creation ===\n');

  // Get an instructor-led program
  const programsList = await db.select().from(programs);
  const instructorLedProgram = programsList.find(p => p.type === 'instructor_led' || p.type === 'both');

  if (!instructorLedProgram) {
    console.error('No instructor-led program found!');
    return;
  }

  console.log(`Using program: ${instructorLedProgram.title} (ID: ${instructorLedProgram.id})`);

  // Create a test cohort
  const cohortData = {
    programId: instructorLedProgram.id,
    name: 'TEST_COHORT_164 - Feature 164 Test Cohort',
    startDate: '2025-03-01', // date type, not timestamp
    endDate: '2025-06-01', // date type, not timestamp
    capacity: 30,
    currentEnrollment: 0,
    status: 'upcoming' as const,
  };

  const [newCohort] = await db.insert(cohorts).values(cohortData).returning();
  console.log(`\n✓ Created cohort: ${newCohort.name} (ID: ${newCohort.id})`);

  // Get some students to create applications
  const students = await db.select().from(users).limit(3);

  console.log(`\nCreating applications for ${students.length} students...`);

  // Create applications
  for (const student of students) {
    const applicationData = {
      userId: student.id,
      cohortId: newCohort.id,
      status: 'pending' as const,
    };

    const [application] = await db.insert(applications).values(applicationData).returning();
    console.log(`  ✓ Application created for ${student.email} (ID: ${application.id})`);
  }

  // Verify created data
  const cohortApplications = await db.select().from(applications).where(eq(applications.cohortId, newCohort.id));
  console.log(`\n✓ Total applications for cohort: ${cohortApplications.length}`);

  console.log('\n=== Test Data Created Successfully ===');
  console.log(`Cohort ID: ${newCohort.id}`);
  console.log('You can now delete this cohort to test cascade deletion.');
}

createTestData164().catch(console.error);
