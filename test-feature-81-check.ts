/**
 * Check if test program exists for Feature #81 fix
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';

async function checkProgram() {
  console.log('Searching for test programs matching "TEST_81_FIX_"...\n');

  const allPrograms = await db.select().from(programs);

  const testPrograms = allPrograms.filter(p => p.name && p.name.includes('TEST_81_FIX_'));

  console.log(`Found ${testPrograms.length} programs matching "TEST_81_FIX_"\n`);

  if (testPrograms.length > 0) {
    testPrograms.forEach((program) => {
      console.log('Program Details:');
      console.log(`  ID: ${program.id}`);
      console.log(`  Name: ${program.name}`);
      console.log(`  Title: ${program.title}`);
      console.log(`  Published: ${program.published}`);
      console.log(`  Created At: ${program.createdAt}`);
      console.log('');
    });
    return testPrograms[0];
  } else {
    console.log('No test programs found.');
    return null;
  }
}

checkProgram();
