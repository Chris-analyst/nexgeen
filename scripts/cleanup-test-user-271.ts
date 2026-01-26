import { db } from '../lib/db/drizzle';
import { users } from '../lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  const [deleted] = await db.delete(users)
    .where(eq(users.email, 'test-271-regression@example.com'))
    .returning();

  if (deleted) {
    console.log('✅ Test user deleted:', deleted.email);
  } else {
    console.log('⚠️  Test user not found');
  }

  process.exit(0);
}

cleanup();
