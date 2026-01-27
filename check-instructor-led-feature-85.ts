import { db } from './lib/db/drizzle';
import { programs, cohorts } from './lib/db/schema';
import { eq, or } from 'drizzle-orm';

async function checkData() {
  console.log('Checking for instructor-led programs and cohorts...\n');

  // Check for instructor-led or both type programs
  const instructorLedPrograms = await db.query.programs.findMany({
    where: or(
      eq(programs.type, 'instructor_led'),
      eq(programs.type, 'both')
    ),
    with: {
      cohorts: true,
    },
  });

  console.log(`Found ${instructorLedPrograms.length} instructor-led programs:\n`);

  for (const program of instructorLedPrograms) {
    console.log(`Program: ${program.title}`);
    console.log(`  ID: ${program.id}`);
    console.log(`  Type: ${program.type}`);
    console.log(`  Instructor-Led Price: $${program.instructorLedPrice}`);
    console.log(`  Published: ${program.isPublished}`);
    console.log(`  Cohorts: ${program.cohorts.length}`);

    for (const cohort of program.cohorts) {
      console.log(`    - Cohort: ${cohort.name}`);
      console.log(`      ID: ${cohort.id}`);
      console.log(`      Capacity: ${cohort.capacity}`);
      console.log(`      Current Enrollment: ${cohort.currentEnrollment}`);
      console.log(`      Status: ${cohort.status}`);
      console.log(`      Dates: ${cohort.startDate} to ${cohort.endDate}`);
    }
    console.log('');
  }

  if (instructorLedPrograms.length === 0) {
    console.log('No instructor-led programs found. You need to create one first.');
  }

  process.exit(0);
}

checkData().catch(console.error);
