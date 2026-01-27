/**
 * Check if test program was created for Feature #81
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkProgram() {
  console.log('Searching for test program...');

  const allPrograms = await db.select().from(programs);

  const testPrograms = allPrograms.filter(p => p.name && p.name.includes('TEST_81_PROGRAM'));

  console.log(`Found ${testPrograms.length} programs matching "TEST_81_PROGRAM"`);

  if (testPrograms.length > 0) {
    testPrograms.forEach((program) => {
      console.log('\nProgram Details:');
      console.log(`  ID: ${program.id}`);
      console.log(`  Name: ${program.name}`);
      console.log(`  Description: ${program.description?.substring(0, 100)}...`);
      console.log(`  Published: ${program.published}`);
      console.log(`  Created At: ${program.createdAt}`);
    });
  } else {
    console.log('No test programs found.');
  }
}

checkProgram();
