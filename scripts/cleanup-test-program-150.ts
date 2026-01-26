import { db } from './lib/db/drizzle';
import { programs } from './lib/db/schema';
import { eq, like } from 'drizzle-orm';

async function cleanupTestProgram() {
  // Delete the test program for Feature 150
  const deleted = await db
    .delete(programs)
    .where(like(programs.title, '%Feature 150 Test Program%'))
    .returning();

  if (deleted.length > 0) {
    console.log('✅ Deleted test program:', deleted[0].title);
    console.log('   ID:', deleted[0].id);
  } else {
    console.log('ℹ️  No test program found to delete');
  }

  process.exit(0);
}

cleanupTestProgram();
