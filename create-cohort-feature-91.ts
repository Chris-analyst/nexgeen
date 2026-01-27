import { db } from './lib/db/drizzle';
import { cohorts } from './lib/db/schema';

async function createCohort() {
  const programId = 'FEATURE_68_PROGRAM_ID'; // Will be replaced with actual ID

  // First, let's find the TEST_PROGRAM_FEATURE_68
  const programs = await db.query.programs.findMany({
    where: (programs, { eq }) => eq(programs.title, 'TEST_PROGRAM_FEATURE_68'),
  });

  if (!programs || programs.length === 0) {
    console.log('ERROR: Program TEST_PROGRAM_FEATURE_68 not found');
    process.exit(1);
  }

  const program = programs[0];
  console.log('Found program:', program.id, program.title);

  const [cohort] = await db.insert(cohorts).values({
    programId: program.id,
    name: 'FEATURE_91_TEST_Cohort_1769509667137',
    startDate: '2026-01-27',
    endDate: '2026-03-27',
    capacity: 10,
    currentEnrollment: 0,
    status: 'upcoming',
  }).returning();

  console.log('Created cohort:');
  console.log('  ID:', cohort.id);
  console.log('  Name:', cohort.name);
  console.log('  Program:', program.title);
  console.log('  Dates:', cohort.startDate, 'to', cohort.endDate);
  console.log('  Capacity:', cohort.capacity);

  process.exit(0);
}

createCohort().catch(console.error);
