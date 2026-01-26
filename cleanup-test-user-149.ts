import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestUser() {
  const testEmail = 'test-doubleclick-149-1769386370341@example.com';

  console.log(`Cleaning up test user: ${testEmail}`);

  const deleted = await db
    .delete(users)
    .where(eq(users.email, testEmail));

  console.log('✅ Test user deleted');
  process.exit(0);
}

cleanupTestUser().catch(console.error);
