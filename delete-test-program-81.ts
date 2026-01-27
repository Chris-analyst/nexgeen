/**
 * Delete test program for Feature #81
 */

import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function deleteTestProgram() {
  const programTitle = 'TEST_81_PROGRAM_1737968400';

  console.log('Deleting test program from database...');
  console.log(`Title: ${programTitle}`);

  // First find the program
  const allPrograms = await db.select().from(programs);
  const testProgram = allPrograms.find(p => p.title === programTitle);

  if (!testProgram) {
    console.log('❌ Test program not found in database');
    return;
  }

  console.log(`Found program ID: ${testProgram.id}`);

  // Delete the program
  await db.delete(programs).where(eq(programs.id, testProgram.id));

  console.log('\n✅ Test program deleted successfully!');
  console.log(`  Deleted Title: ${programTitle}`);
  console.log(`  Deleted ID: ${testProgram.id}`);
}

deleteTestProgram();
