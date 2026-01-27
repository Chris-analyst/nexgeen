import { db } from './lib/db/drizzle';
import { users } from './lib/db/schema';
import { eq } from 'drizzle-orm';

async function cleanup() {
  await db.delete(users).where(eq(users.email, 'sql-injection-test-29@example.com'));
  console.log('✅ Test user cleaned up successfully');
}

cleanup();
