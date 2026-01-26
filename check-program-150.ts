import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq, like } from 'drizzle-orm';

async function checkProgram() {
  // Check if the test program exists
  const testPrograms = await db
    .select()
    .from(programs)
    .where(like(programs.title, '%Feature 150 Test Program%'));

  console.log('Found', testPrograms.length, 'test program(s) for Feature 150');

  if (testPrograms.length > 0) {
    testPrograms.forEach(p => {
      console.log('- ID:', p.id, 'Title:', p.title);
    });
  }

  process.exit(0);
}

checkProgram();
