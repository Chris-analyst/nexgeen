/**
 * Delete test program for Feature #81 fix verification
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function deleteTestProgram() {
  console.log('Searching for test programs matching "TEST_81_FIX_"...\n');

  const allPrograms = await db.select().from(programs);

  const testPrograms = allPrograms.filter(p => p.title && p.title.includes('TEST_81_FIX_'));

  console.log(`Found ${testPrograms.length} programs matching "TEST_81_FIX_"\n`);

  if (testPrograms.length === 0) {
    console.log('No test programs found to delete.');
    return;
  }

  for (const program of testPrograms) {
    console.log(`Deleting program: ${program.name} (ID: ${program.id})`);

    await db.delete(programs).where(eq(programs.id, program.id));

    console.log(`✅ Deleted successfully\n`);
  }

  console.log('Verifying deletion...');
  const remainingPrograms = await db.select().from(programs);
  const remainingTestPrograms = remainingPrograms.filter(p => p.name && p.name.includes('TEST_81_FIX_'));

  if (remainingTestPrograms.length === 0) {
    console.log('✅ All test programs successfully deleted from database!');
  } else {
    console.log(`⚠️  Warning: ${remainingTestPrograms.length} test programs still remain`);
  }
}

deleteTestProgram();
