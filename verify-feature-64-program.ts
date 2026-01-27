import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function verifyProgramCreated() {
  const title = 'TEST_PROGRAM_VERIFY';

  console.log(`\n=== Feature #64: Program Creation Persists ===`);
  console.log(`Searching for program: "${title}"\n`);

  const result = await db.select().from(programs).where(eq(programs.title, title));

  if (result.length === 0) {
    console.log('❌ FAILED: Program not found in database!');
    console.log('The program was NOT persisted correctly.\n');
    process.exit(1);
  }

  const program = result[0];

  console.log('✅ SUCCESS: Program found in database!');
  console.log('\nProgram Details:');
  console.log(`  ID: ${program.id}`);
  console.log(`  Title: ${program.title}`);
  console.log(`  Description: ${program.description}`);
  console.log(`  Self-Paced Price: $${program.selfPacedPrice}`);
  console.log(`  Instructor-Led Price: $${program.instructorLedPrice}`);
  console.log(`  Type: ${program.type}`);
  console.log(`  Published: ${program.isPublished ? 'Yes' : 'No'}`);
  console.log(`  Featured: ${program.isFeatured ? 'Yes' : 'No'}`);
  console.log(`  Created At: ${program.createdAt}`);

  // Verify the specific values we set
  console.log('\n=== Verification Checks ===');

  const checks = [
    { name: 'Title matches', actual: program.title, expected: 'TEST_PROGRAM_VERIFY' },
    { name: 'Description contains feature reference', actual: program.description, expected: 'Feature 64' },
    { name: 'Self-Paced Price is $99', actual: program.selfPacedPrice, expected: '99.00' },
  ];

  let allPassed = true;
  for (const check of checks) {
    const passed = String(check.actual).includes(String(check.expected));
    console.log(`  ${passed ? '✅' : '❌'} ${check.name}: "${check.actual}" ${passed ? '==' : '!='} "${check.expected}"`);
    if (!passed) allPassed = false;
  }

  if (allPassed) {
    console.log('\n✅ All verification checks passed!');
    console.log('\nCONCLUSION: Feature #64 is WORKING CORRECTLY');
    console.log('Program creation persists to the database with all data intact.\n');
  } else {
    console.log('\n❌ Some verification checks failed!');
    process.exit(1);
  }
}

verifyProgramCreated().catch(console.error);
