import { db } from '../lib/db/drizzle';
import { programs } from '../lib/db/schema';

async function verifyProgramExists() {
  const allPrograms = await db.select().from(programs);
  const feature33Program = allPrograms.find((p) => p.title.includes('Feature 33 Test Program'));

  if (feature33Program) {
    console.log('✅ Feature 33 test program STILL EXISTS (as expected after cancel)');
    console.log('ID:', feature33Program.id);
    console.log('Title:', feature33Program.title);
    process.exit(0);
  } else {
    console.log('❌ Feature 33 test program was deleted (unexpected!)');
    process.exit(1);
  }
}

verifyProgramExists();
