import { db } from './lib/db/drizzle';
import { programs, users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function deleteTestData() {
  console.log('Deleting test data for Feature #162...');

  const PROGRAM_ID = '880aa394-d693-4e2d-b075-bfebe6e694ca';
  const USER_ID = '9e5260fb-9167-46fd-a522-2b3a2b25ca88';

  // Delete test program
  await db.delete(programs).where(eq(programs.id, PROGRAM_ID));
  console.log('✅ Deleted test program:', PROGRAM_ID);

  // Delete test user
  await db.delete(users).where(eq(users.id, USER_ID));
  console.log('✅ Deleted test user:', USER_ID);

  console.log('\nTest data deleted successfully!');
  process.exit(0);
}

deleteTestData().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});
