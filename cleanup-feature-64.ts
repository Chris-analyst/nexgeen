import { db } from './lib/db/drizzle';
import { programs, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupFeature64() {
  const programTitle = 'TEST_PROGRAM_VERIFY';
  const adminEmail = 'feature64admin@test.com';

  console.log('\n=== Cleaning up Feature #64 test data ===\n');

  // Delete the test program
  console.log(`Deleting program: "${programTitle}"`);
  const deletedPrograms = await db.delete(programs)
    .where(eq(programs.title, programTitle));
  console.log('✅ Program deleted');

  // Delete the test admin user
  console.log(`\nDeleting admin user: "${adminEmail}"`);
  const deletedUsers = await db.delete(users)
    .where(eq(users.email, adminEmail));
  console.log('✅ Admin user deleted');

  console.log('\n=== Cleanup complete ===\n');
}

cleanupFeature64().catch(console.error);
