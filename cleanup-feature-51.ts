import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanupTestData() {
  const email = 'feature51-test@example.com';

  // Delete test user
  const [deleted] = await db
    .delete(users)
    .where(eq(users.email, email))
    .returning();

  if (deleted) {
    console.log('Deleted test user:', deleted.id);
  } else {
    console.log('No test user found to delete');
  }
}

cleanupTestData().catch(console.error);
