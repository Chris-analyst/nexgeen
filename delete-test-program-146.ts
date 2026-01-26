import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function deleteTestProgram() {
  const programId = 'ef75c63b-a7f3-4a57-a58c-e0a6e843b16f';

  try {
    await db.delete(programs).where(eq(programs.id, programId));
    console.log('✅ Test program deleted:', programId);
    console.log('');
    console.log('Now test this URL: http://localhost:3000/programs/' + programId);
    console.log('Expected: 404 page or "Program not found" message');
  } catch (error) {
    console.error('❌ Error deleting test program:', error);
  } finally {
    process.exit(0);
  }
}

deleteTestProgram();
